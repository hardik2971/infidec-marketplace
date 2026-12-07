---
title: Network & Connections
description: How Evento users build their network with connection requests, suggestions, QR business-card scanning and the network map, and the Explorer plan's monthly request limit.
---

The **Network** tab is where users keep the people they meet. A connection is mutual: one person sends a request, the other accepts. The tab is locked for guests ("Build your network, see people nearby and swap digital business cards."). The code is in `lib/features/network/` (`network_tab.dart`, `add_network_screen.dart`, `scan_qr_screen.dart`) and the server side is in `evento_backend/functions/src/users.js`.

## 1. The Network tab

![Network](/docs/evento/images/app-network.webp "Your people: search, distance filter, list and map")

The screen is titled **Network** ("Your people") and contains:

- **Find network**: search your connections by name.
- **Filter by distance**: "Show networks that are within:" a radius in miles around your profile city. The active filter shows as a "Network within N miles" chip.
- **Add to network**: opens [Add Network](#2-add-network).
- A banner for incoming requests, "1 connection request" / "N connection requests", with **Review**.
- **List View** and **Map View**.
- Your stats: **Networks**, **Events** and **Attended**.

Each connection row has **Message** and **View profile**. The list ends with "Grow your circle: Find people you might know or scan a code at your next event."

**Map View** shows connections who share a location on an OpenStreetMap map, with **Center on me**. People in **Incognito Mode** are not shown. Messages you may see: "Add your city in Edit Profile to see networks near you." or "None of your connections are sharing their location right now."

## 2. Add Network

![Add network](/docs/evento/images/app-add-network.webp "Add Network: search, QR scan, requests and suggestions")

**Add Network** (`/network/add`) has four parts:

| Section | What it does |
|---|---|
| **Search here** | Find anyone on Evento by name or username, with **Add** |
| **MET SOMEONE?** | "Swap cards in a second", with **Scan QR Code** |
| **Added You** | Incoming requests with **Accept** and decline; "View N more" when there are more than 3 |
| **People you might know** | "Based on your city, events and interests", with **Add +** |

Buttons change with the connection state: **Add** → **Request sent** / **Pending** → **Connected**, or **Accept** for an incoming request.

## 3. Send and answer a request

:::steps
### Send
Tap **Add** on a person, a profile, a search result, a guest list or a suggestion. The app calls `sendConnectionRequest`. The server refuses if the person blocked you ("You can't connect with this person."), and if they had already sent you a request, it simply connects you.

### The other person is notified
They get "<name> wants to connect: Accept to add them to your network." in their notifications, with **Accept** and **Decline** buttons, and the request appears under **Added You**.

### Accept or decline
**Accept** calls `respondConnection` with `accept: true`: both sides become `connected`, each person's **Networks** count goes up by one, both earn 5 networking points and the sender gets "<name> accepted your request". **Decline** ("Decline request? … won't be notified.") deletes the request on both sides.
:::

Connections are stored in `users/<uid>/connections/<otherUid>` with `status` = `outgoing`, `incoming` or `connected`.

### Withdraw or remove

- On a profile with a pending request, **Pending** → "Cancel request?" → **Cancel request** withdraws it.
- **Remove network** on a profile ("Remove Network? … The user won't be notified.") calls `removeConnection`: the counts go down and the 5 points are taken back on both sides.
- **Block** removes the connection and stops messages and requests.

## 4. Scan a business card

![My QR](/docs/evento/images/app-my-qr.webp "The business card QR another user scans")

**Scan QR Code** opens the camera ("Scan the QR code to quickly add network."). When it reads another user's Evento card, it shows their profile with **Add to Network**, which calls `connectByCard` and connects you **immediately**, without a request.

| Scan result | Message |
|---|---|
| Not an Evento code | "This QR code isn't an Evento code." |
| Your own card | "That's your own business card." |
| Unknown user | "We couldn't find this Evento user." |
| No camera / blocked | "Camera not available" or "Camera access is blocked", with **Show my QR code** |

Your own card is under Profile → **My business card** ([Your Profile, QR & Insights](doc:guide/profile#3-your-business-card-and-qr)).

## 5. Plan limits

| Plan | Connection requests |
|---|---|
| **Explorer** (free) | 5 per calendar month |
| **Evento Member**, **Founder Pass** | Unlimited |

The limit is enforced by the server. The sixth request in a month fails with "You've used your 5 free connection requests this month. Upgrade to Evento Member for unlimited requests." Accepting requests and QR card exchanges do not count. See [Evento Plans & Credits](doc:guide/plans-credits).

## Tips

- Complete **City/Location** and preferences so "People you might know" and AI matching have something to work with.
- The demo attendee Leo Martinez has 8 connections, one incoming request (Olivia) and one outgoing request.

## Related

- [AI Matching & Meetups](doc:guide/matching)
- [Messages & Group Chats](doc:guide/messages)
- [Networking admin](doc:admin/networking)
