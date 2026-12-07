---
title: Organizations
description: How Evento users create an organization page, add admins, follow organizations, list events under an organization or propose them for review, and post as the organization.
---

An organization is a brand page for a community, company or collective. It groups events under one name, has followers and admins, and can post to the feed. Anyone with an account can create one. The code is in `lib/features/orgs/` (`org_form_screen.dart`, `org_profile_screen.dart`, `org_admins_screen.dart`, `propose_event_screen.dart`, `widgets/`) and the server side is `createOrg`, `inviteOrgMember`, `removeOrgMember`, `followOrg`, `proposeOrgEvent` and `reviewOrgProposal` in `business.js`.

## Roles

| Role | Can do |
|---|---|
| **Owner** | Everything, including transferring ownership. Cannot be removed |
| **Admin** | Edit the organization, create and list events, post as the organization, review event requests, invite and remove admins |
| Follower | Gets the organization's updates; can message it and propose events |
| Visitor (or guest) | Reads the page; signing in is needed to follow, message or propose |

## Create an organization

Open **Create Organization** (`/org/new`) from Home → name → **Switch account** → **Create an Organization**, or from the account switcher on the Profile tab → **Create organization**.

| Field | Notes |
|---|---|
| Cover photo and **Organization logo** | Optional |
| **Organization Name** | Required, at least 2 characters (for example "Atlanta Tech Collective") |
| **Handle** | 3–30 characters: letters, numbers, "_" or "." |
| **Category**, **City** | |
| **About** | "What is your organization about?" |
| **Site & Social Accounts** | @username or URL per network |

**Save Changes** shows "Organization created". `createOrg` saves `orgs/<id>` with you as owner and admin. Organizations you admin then appear in **Switch account**.

## The organization page

![Organization](/docs/evento/images/app-org.webp "Organization page with stats, actions and the events views")

The page (`/org/<id>`, public) shows the logo, cover, name, handle, verified badge, and the stats **Followers**, **Events Hosted** and **Attendees**. Tabs: **Upcoming**, **Past**, **Posts**, **Access** (admins) and **About** (description, category, location, handle, "On Evento since" and links). Event lists can be shown as **Cards**, **List** or **Map**.

| Visitor buttons | Admin buttons |
|---|---|
| **Follow** / **Following** (`followOrg`) | **Edit Organization** |
| **Message** | **Admins & Access** |
| **Propose Event** | **Event Requests** ("N waiting for review") |
| **Share Profile** | **Create Event**, **List My Event Here**, **Post as Organization** |

Admins can also switch **Show "Owner of <org>" badge** on their personal profile.

## Add or remove admins

**Admins & Access** (`/org/<id>/admins`): "Admins can edit <org>, create and list events, post as the organization and review event requests. The owner can't be removed."

- **Search to invite**: pick an Evento user, or type an e-mail ("Invite <email> by email as Admin"), then **Invite**. A user is added straight away and notified ("<name> made you an admin of <org>"); an unknown e-mail is stored as a pending invite in `orgs/<id>/invites`.
- On a member: **Transfer ownership to <name>** ("Ownership of <org> will move to <name>. You will stay on as an admin." → **Make Owner**), **Remove from organization**, or **Leave organization** for yourself.

## List events under the organization

An event listed on an organization shows its name ("Hosted by <org>") and counts towards **Events Hosted** and **Attendees**. There are three ways in:

:::steps
### After publishing
The **Event Published!** sheet offers **List on an Organization** ("Bring more exposure to your event by listing it under an organization.").

### From the organization page
Admins tap **List My Event Here**; anyone else taps **Propose Event**.

### Propose Event flow
**STEP 1 OF 2 · Select Event**: choose one of **Your Upcoming Events** (only events you host). **STEP 2 OF 2 · Send a Message**: add a note. Admins see "You're an admin of <org>, so the event will be listed right away." and **List on Organization**; others tap **Send Event for Submission**.
:::

`proposeOrgEvent` lists the event immediately for admins (**Event Listed!**). For everyone else it creates a proposal in `orgs/<id>/proposals` and notifies every admin (**Event Sent!**: "<org> will let you know once they review your event.").

### Review event requests

Admins open **Event Requests** (or the notification) to see "<name> proposed an event: <title> to be listed under your organization." with **Accept** and **Decline**. `reviewOrgProposal` lists the event on **Accept** and tells the proposer "<org> listed your event" or "declined your event".

## Post as the organization

**Post as Organization** opens the post composer for the organization. Posts appear in the **Posts** tab ("Community Posts") and in the feed under the organization's name ([Community Feed & Posts](doc:guide/community-feed)).

## Verification and suspension

The verified badge is set by Evento staff in the admin panel. If moderators suspend an organization, it is hidden from search and its admins see "This organization is suspended … Contact Evento support to appeal." ([Organizations admin](doc:admin/organizations)).

## Tips

- Demo: "Bay Area AI Collective" (owner Ava Chen) has 13 followers, 4 events hosted, 54 attendees and one pending event request from Priya.
- Organizations are free on every plan. Paid tickets on an organization's events still depend on the host's own plan.

## Related

- [Create an Event](doc:guide/create-event)
- [Community Feed & Posts](doc:guide/community-feed)
- [Notifications](doc:guide/notifications)
