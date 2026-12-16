---
title: Security Rules
description: How Booqora's Firestore and Storage security rules isolate each workspace, let the Online Store read the catalogue, keep order creation on the server and protect uploads.
---

Because the Rental Platform, the Online Store and the Mobile App read and write Firestore directly, the security rules **are** the access control. They live in `platform/firestore.rules` and `storage.rules` and are deployed with:

```bash title="Terminal"
firebase deploy --only firestore:rules,storage --project your-firebase-project-id
```

## Firestore: the membership model

Every tenant document is under `workspaces/{wid}/…`. Access depends on one document: `workspaces/{wid}/members/{uid}`.

| Helper | Meaning |
|---|---|
| `signedIn()` | `request.auth != null` (an anonymous Online Store session counts) |
| `isMember(wid)` | Signed in and the membership document **exists** |
| `canWrite(wid)` | Like `isMember`, but checked with `existsAfter`, so it is also true inside the batch that creates the workspace and its first member |
| `isAdmin(wid)` | Member with `role` `owner` or `admin` |
| `hasVerifiedEmail()` | Signed in with an e-mail address that is **verified** (`request.auth.token.email_verified == true`). Every rule that matches an invite by e-mail uses it |

Anonymous Online Store visitors and signed-in store customers ([Customer Accounts](doc:store/customer-accounts)) are never members, so they get only the public access described below. Store customers see their own data only through the `storeAccount` Cloud Function.

## Top-level collections

| Path | Read | Write |
|---|---|---|
| `users/{uid}` | Only that user | Create and update by that user; **never deleted** from the client |
| `publicStores/{slug}` | **Everyone** (the Online Store looks up stores by slug) | Create by a member, or by the owner in the workspace-creation batch; update by a member without changing `workspaceId`; delete by an admin |
| `invites/{email}` | Get by the invitee (matching, **verified** e-mail) or a member; list by members | Create by an admin of the invite's workspace; update only by an admin of the workspace that owns the pending invite, and `workspaceId` cannot change; role must be `admin` or `member`; delete by the invitee (verified e-mail) or an admin |
| `paymentAccounts/{wid}` | **Nobody** (`allow read, write: if false`) | **Nobody** from a client. Only the `paymentAccount` and payment Cloud Functions (Admin SDK) read and write each workspace's own provider keys |

## The workspace document

| Operation | Rule |
|---|---|
| Create | Signed in and `ownerId` equals the caller |
| Read | Members |
| Update | Members, and `ownerId` cannot change |
| Delete | Only the owner |

### Members

- **Read:** members of the workspace, or the user reading their own membership.
- **Create:** only for yourself (`uid == memberId`), and only as either the **owner** in the same batch that creates the workspace, or with the **role from a matching invite** (`invites/{your e-mail}` pointing to this workspace, and your e-mail address is verified).
- **Update:** admins, or the member changing only their own `name` and `updatedAt`.
- **Delete:** admins, but never the owner.

So nobody can add themselves to a workspace without an invite, and nobody can promote themselves. Registering someone else's invited address is not enough either: without opening the verification link sent to that mailbox, the account can neither see nor accept the invite.

### Catalogue (products, collections, bundles)

```text
allow read:  if isMember(wid) || resource.data.showInStore == true;
allow write: if canWrite(wid);
```

Items marked **show in store** are readable by anyone; everything else is private to the workspace.

### Orders

```text
match /orders/{id} {
  allow read, create, update, delete: if isMember(wid);
}
```

Orders are **staff only**. Browsers can no longer create orders directly: Online Store bookings are created by the `onlineOrder` Cloud Function, which prices, taxes, stock-checks and numbers them on the server with Admin SDK rights (which bypass the rules). See [Cloud Functions Reference](doc:api/cloud-functions).

Visitors and store customers cannot read, create, update or delete orders, not even their own. A signed-in store customer sees their orders through `storeAccount`. The booking arrives in the platform as a **draft** for staff to review and reserve, and online payments are recorded on it by `verifyPayment`.

:::warning Deploy rules and functions together
If you update from an earlier version, deploy the functions and the rules in the same step. Old store code that writes orders from the browser fails with the new rules, and the new store code needs `onlineOrder`.
:::

### Everything else

```text
match /{sub}/{id} {
  allow read:  if isMember(wid);
  allow write: if canWrite(wid) && !(sub in ['members']);
}
```

Customers, stock items, documents, payments, coupons, settings collections, logs and so on are readable and writable by members only. `paymentSessions` and `emailLog` are written by Cloud Functions, which bypass the rules, as are the customers, notes and activity entries that `onlineOrder` and `storeAccount` create and the stock changes made by `onOrderStatus`.

## Storage rules

| Path | Read | Write |
|---|---|---|
| `workspaces/{wid}/**` | **Public**, so the Online Store and e-mails can show product images and logos | Create/update: signed-in, **non-anonymous** user; file under **10 MB**; content type `image/*` or `application/pdf`; custom metadata `uploadedBy` equals the uploader's uid; cannot overwrite a file uploaded by someone else. Delete: only the uploader |
| `users/{uid}/**` | Public | Only that user; images under **5 MB** |
| Anything else | Denied | Denied |

The platform's `Db.upload()` sets `uploadedBy` automatically and stores files as `workspaces/{wid}/{folder}/{timestamp}_{name}`.

"Non-anonymous" means any e-mail/password account in your project, which includes Online Store customer accounts. The uploader rules stop anyone from replacing or deleting files they did not upload; tighten the rule with a membership check (see the note below) if you need uploads limited to staff.

:::note Why Storage does not check membership
Storage rules can read Firestore with `firestore.exists()`, but that needs the Storage service agent to be granted Firestore access in your project. Booqora uses the **uploader-uid** model instead so it works with no IAM changes. If you grant that access, you can tighten `workspaces/{wid}/**` writes to `firestore.exists(/databases/(default)/documents/workspaces/$(wid)/members/$(request.auth.uid))`.
:::

## Testing changes

Use the **Rules Playground** in the Firebase console (Firestore → Rules → *Rules Playground*) to simulate a read or write as a given uid, or run the emulator:

```bash title="Terminal"
firebase emulators:start --only firestore,storage
```

Always test both a member and a non-member (or an anonymous user) before deploying a rules change.

**Next:** [Changelog →](doc:changelog)
