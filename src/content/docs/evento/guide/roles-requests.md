---
title: Co-hosts, Roles & Requests
description: How Evento hosts add co-hosts, sponsors and speakers, how invitations are accepted, what co-hosts can do, and how hosts approve or decline RSVP requests for private and approval-only events.
---

An event can have a team: **co-hosts** who help run it, and **sponsors** and **speakers** who are shown on the event page. Private and approval-only events also have a request queue that the host works through. The code is in `lib/features/host_manage/roles_screen.dart` and `requests_screen.dart`; the server side is `inviteRole`, `setRole`, `respondRoleInvite` and `reviewRsvp` in `evento_backend/functions/src/events.js`.

## Roles and what they can do

| Role | Shown on the event page | Can manage the event |
|---|---|---|
| **Owner** (the creator) | Under **Host(s)** | Everything; cannot be removed |
| **Co-host** | Under **Host(s)** | After accepting: the host view, Manage menu, edit, guest list, check-in, sales, campaigns, approvals |
| **Sponsor** | Under **Sponsors** | No |
| **Speaker** | Under **Speaker(s)** and in session agendas | No |

Management rights come from the event's `hostIds` list, which holds the owner plus every co-host who accepted.

## Add people to the team

![Roles](/docs/evento/images/app-roles.webp "Manage Roles with the owner, co-hosts, sponsors and speakers")

Team members can be added in the wizard (**Event Settings → Team**) or afterwards in Manage → **Manage Roles** (`/manage/<id>/roles`). The screen lists everyone with a status chip: **Owner**, **Invited**, **Active** or **Added manually**.

:::steps
### Choose the role
**Add Co-Host**, **Add Sponsor** or **Add Speaker**.

### Choose how to add them
- **Add from Evento**: search people by name or username, pick one, then **Send Invite** ("Send Invite as Co-host to:"). People who already have a role show "Already has a role".
- **Send Invitation**: enter an **Email** and **Name** for someone not on Evento, then **Send Invite**. An invite record is stored in `invites`. No invitation e-mail is sent in this version (the SMTP templates cover welcome, bookings, receipts, refunds and campaigns only).
- **Add Without Invite**: enter a **Full name** only. "They won't get an invitation. Their name is shown on your event page." Tap **Save and Add**.

### Confirmation
"Invitation sent" or "<Role> added".
:::

**Behind the scenes** `inviteRole` adds the person to the event's `hosts`, `sponsors` or `speakers` list with status `invited` (or `added`) and sends Evento users the notification "<host> invited you to be a co-host" (or sponsor, speaker). People added in the wizard of a draft are invited when the event is first published.

To change or remove a role, tap the person and choose **Remove** ("They will no longer be listed as … for this event."). `setRole` updates the lists and the `hostIds`.

## Accept or decline an invitation

The invited person sees the invitation under **Notifications → Invitations** with the event card and **Accept** / **Decline**. `respondRoleInvite` then:

- **Accept**: marks the entry `accepted`; a co-host is added to `hostIds` and their profile's **hosted** count goes up (for published events).
- **Decline**: removes them from the event.

The owner gets "<name> accepted your invitation" or "declined". The notification is marked **Accepted** or **Declined** so it cannot be answered twice.

## RSVP requests

Events that are **Invite Only** or have **Require RSVP Approval?** turned on send every RSVP to the host first ([Event Details & RSVP](doc:guide/event-details-rsvp#4-request-to-join-a-private-event)). The host sees:

- A banner on the host view: "N RSVP requests waiting for your approval." with **Review**.
- A notification "<name> requested to join <event>" with **Accept** and **Decline**, under the **RSVP Requests** filter.

![Requests](/docs/evento/images/app-requests.webp "RSVP Approval with pending and processed requests")

Manage → **RSVP Approvals** (`/manage/<id>/requests`) opens **RSVP Approval** with two tabs, **Pending Actions (N)** and **Processed (N)**, plus **Search**, **Filter** (sort by **Newest** or **Oldest**, **Show Ticket Type**) and a CSV export.

Tap a request for **Guest Details**:

- Status (**Pending approval**, **Approved**, **Declined**), **Ticket Type**, **Registered** date and **Payment** ("$105.49 held").
- **Questionnaire Response** with the guest's answers and message.
- **RSVP Timeline**: RSVP Request Sent → Pending Approval → RSVP Approved / RSVP Declined.
- **Full profile**, **Accept** and **Decline**.

| Action | Result (`reviewRsvp`) |
|---|---|
| **Accept** | Held orders become paid, held tickets become valid (a free ticket is issued for free events), revenue, tickets sold and going go up, the guest earns 10 points and gets "You're in! … Your ticket is ready." |
| **Decline** ("Decline <name>? They will be notified. Any held payment is refunded in full automatically.") | Held orders are refunded, seats are released, and the guest gets "Request not approved — …" |

A request can only be handled once ("This request was already handled.").

:::note Held payments are simulated
Approval-required events do not use the payment gateways yet. The request screen shows the simulated Card / Apple Pay picker, and "held" is only a status on the order: no card is authorised or charged, and a decline refunds nothing at a gateway. When the server runs `PAYMENTS_MODE=live`, paid tickets on approval-required events cannot be requested at all. To support them, authorise the payment at request time (for example a Stripe manual-capture PaymentIntent) and capture or cancel it in `reviewRsvp` ([Booking & Payment Flow](doc:api/payment-flow)).
:::

## Tips

- Seats held by pending requests count against the tier's remaining stock, so a sold-out private event can still have pending requests.
- Demo: Ava's AI Product Leaders Dinner SF has one pending request (Sofia, $105.49 held) and eight processed.

## Related

- [Manage Your Event](doc:guide/manage-event)
- [Notifications](doc:guide/notifications)
- [Create an Event](doc:guide/create-event#step-3-event-settings)
