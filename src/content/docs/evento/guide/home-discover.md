---
title: Home & Discover Events
description: The redesigned Evento Home tab section by section, from your next event and featured events to categories, this week, cities, Near Me, search with Ask AI and filters.
---

Home is the first tab and the main way people find events. Guests can use almost all of it; signed-in users also see their own plans, people suggestions and a host card. The code is in `lib/features/home/`: `home_tab.dart` (header and the Events | My Feed switch), `events_view.dart` (the Events view), `widgets/home_hero.dart` (ticket hero, featured carousel, host card, this week, trending), `widgets/home_kit.dart` (segmented controls, skeletons, countdown, category chips), `widgets/event_filters.dart`, and the screens in `screens/` (search, Near Me, city, upcoming).

![Home](/docs/evento/images/app-home.webp "Signed in: greeting, Events | My Feed, location chip, search and the Your Next Event ticket")
![Home for guests](/docs/evento/images/app-home-guest.webp "Guest: logo, Sign in pill and the Featured carousel")
![Home sections](/docs/evento/images/app-home-sections.webp "Further down: Browse Events | My Upcoming Events, Explore by category and Happening this week")

## 1. The header

| Who | What they see |
|---|---|
| Signed-in user | Their avatar in a gradient ring, the greeting ("GOOD MORNING ✦", "GOOD AFTERNOON", "GOOD EVENING" or "GOOD NIGHT", by local time) and their name with a ⌄ arrow, and the **Notifications** bell with an unread badge (up to "99+") |
| Guest | The Evento logo, the greeting with "Evento", and a dark **Sign in** pill |

Tapping the name opens **Switch account**: your **Personal account**, every **Organization** you admin, and **Add account**. **Add account** explains that Evento keeps one signed-in account at a time and offers **Create an Organization** and **Go to Settings**. The bell opens [Notifications](doc:guide/notifications).

Below the header, a dark **Events** | **My Feed** segmented control switches between the events view (this page) and the community feed (see [section 12](#12-my-feed)).

## 2. Location, date and search

- **Location chip** (📍 *city* ⌄): the city Home is showing. It starts with the **City/Location** on your profile, or **All cities** for guests. Tap it to open **Browse events by city** with **Search location**, **All cities** and every city that has events.
- **Today's date** on the right, for example "SUN, DEC 6".
- **Search bar** "Search events, people, places" with a sparkle button on the right. Tapping anywhere on the bar opens Search; the sparkle is a reminder that Search has **Ask AI mode** (see [section 10](#10-search-and-ask-ai)).

## 3. The hero: your next event or featured events

The large card under the search bar depends on whether you have plans:

| You have… | Hero |
|---|---|
| An upcoming event you are going to (RSVP or ticket) | **Your Next Event** ticket card |
| No upcoming events, or you are a guest | **Featured** carousel |

**Your Next Event** is drawn like a ticket stub: the label "Your Next Event" (or "You have plans *tomorrow* 😄" when it starts within 48 hours), a live countdown ("Starts in 4d 10h", "Happening now"), the flyer with a date badge, the title, the time range, the venue and city, and who else is going ("Emily Carter and 13 others will be there."). **View Ticket** opens your ticket (or **View Event** for a free RSVP without a ticket) and **Event Details** opens the event page.

The **Featured** carousel shows up to **5 of the most-viewed upcoming public events**, each with a **Featured** pill, the date badge, category, title, date and city, and an arrow button. Swipe between cards; the dots below show the position. Tap a card to open the event.

:::note Featured means most viewed
The carousel picks events by their view count (`stats.views`), not by the admin **Feature** flag. The **Featured** marker in the Admin Panel still only drives the console's own filter ([Events](doc:admin/events)). To show admin picks instead, change the `featured` list in `events_view.dart` to filter on `featured == true`.
:::

## 4. Host Your First Event

Signed-in users who have never hosted (their `hosted` count is 0) see a **BECOME A HOST** card: "Host Your First Event!", "Sell tickets, fill the room and grow your crowd." and **Start now**, which opens [Create an Event](doc:guide/create-event). The card disappears after the first event is published.

## 5. Browse Events | My Upcoming Events

A light segmented control:

- **Browse Events** (default) shows the sections below.
- **My Upcoming Events** ("YOUR PLANS") adds up to three ticket cards for events you are going to, with **See all** to open the full list (`/upcoming`). With no plans: "No Upcoming Events", "You haven't registered for any events." and **Browse Events**. Guests are asked to sign in: "Sign in to see the events you've registered for."

## 6. Explore by category

"FIND YOUR VIBE · Explore by category" is a row of pastel pills: **All**, **Music**, **Business**, **Networking**, **Comedy**, **Food & Drink**, **Arts**, **Tech**, **Sports**, **Wellness** and **Nightlife**.

:::steps
### Tap a category
The pill turns dark and the **Events in** *city* list at the bottom is filtered to that category.

### Jump to the list
The page scrolls down to the list automatically.

### Clear it
The active category is shown as a chip with an **×** above the list. Tap it (or **All** in the row) to remove the filter.
:::

## 7. Happening this week

"NEXT 7 DAYS · Happening this week" is a row of up to 10 cards for events starting in the next seven days, from your city and from all public events. Each card shows a day label (**Today**, **Tomorrow** or the weekday), the photo, title, start time and price (**Free** or the lowest price). Tap a card to open the event.

## 8. Events for you, locations and people

| Section | What it shows |
|---|---|
| **Events for you** ("IN *CITY*" or "PICKED FOR YOU") | A carousel of upcoming events in the selected city, with **See all** to open the city page. It is **hidden** when that city has no upcoming events; the list at the bottom then falls back to **All cities** with the note "No upcoming events in *city* yet" |
| **Browse events by locations** ("NEAR YOU") | A **Near Me** card ("Discover events near me", opens the map) and city tiles with an "N Events" pill. **See all** opens the city picker |
| **People you might know** ("GROW YOUR CIRCLE") | Signed-in users only: suggested people with **Add**, which changes to **Pending** |

## 9. Public events and the city list

**Public events** ("TRENDING EVERYWHERE") appears when a city is selected. It lists the most-viewed public events everywhere, with the date, city and a view count ("128 views"). **See all** switches Home to **All cities**.

The last section is **Events in** *city* ⌄, the full list:

- Tap the city name to change it.
- **Filter** (the tune icon) opens the filter sheet; a badge shows how many filters are on.
- The list loads in pages: **Load more** at the bottom and "You're all caught up" at the end.
- No results: "No Events Found" (or "No events found in *city*"), with **Reset Filters** or **Browse all cities**.

Only published events whose visibility is public or subscribers-only are listed. Invite-only (private) events are never listed and are reached by their link.

While data loads, Home shows soft shimmering placeholders (skeletons) in the shape of each section, and pull-to-refresh reloads everything.

### Event cards

Each card shows the flyer, date and time ("Today · 7:30 PM", "Tomorrow · …"), title, venue or "Virtual", price, and **Share** and **Like** buttons. **Like** saves the event to your account (`users/<uid>/saved`), so saved events follow you to every device. Tapping the card opens the event page ([Event Details & RSVP](doc:guide/event-details-rsvp)).

### The filter sheet

| Field | Options |
|---|---|
| **Location** | **All cities**, your city "(Current Location)", or any city with events |
| **Event Date** | Any date, **Today**, **This week**, **This weekend**, or **Choose dates** (a date range), then **Confirm** |
| "Show events that are within:" | **Any distance** or a radius in miles |
| **Category** | **All** or one of the Home categories (Music, Business, Networking, Comedy, Food & Drink, Arts, Tech, Sports, Wellness, Nightlife) |
| **Price** | **Any**, **Free**, **Paid** |

**Apply** filters the list. **Reset** clears every filter.

## 10. Search and Ask AI

![Search](/docs/evento/images/app-search.webp "Search results for AI: People, Events and Posts")

Tapping the search bar opens `/search` ("Search Evento: Find events, people, places and posts. Start typing to try Ask AI mode and describe what you're looking for.").

- **Keyword search** returns tabs: **All results**, **People**, **Events**, **Places**, **Posts** and **Organizations**. People have **Add**, **Pending**, **Respond** or **Message** buttons. **Recent Searches** are kept with **Clear all**.
- **Ask AI mode** (the switch under the box) treats the text as a request, for example "free AI meetups this weekend". The app calls the `askAiEvents` Cloud Function, which scores upcoming public events by keywords, category, "free" and date words (tonight, today, this weekend, this week) and returns up to 10 matches with a short answer. While it runs: "Finding the best matches… Our AI is reading through upcoming events."

:::note AI in test mode
Without `GEMINI_API_KEY` the answer sentence comes from a template ("I found N events that match …"). The matching works the same. Set the key to get a written recommendation from Gemini ([AI Features](doc:app/ai-features)).
:::

## 11. Near Me and city pages

![Near me](/docs/evento/images/app-near-me.webp "Browse Events Near Me in Map View with clustered pins")

**Near Me** (`/near-me`) is titled "Browse Events Near Me" and has **List View** and **Map View**. The list shows the distance in miles from the location on your profile. The map uses **OpenStreetMap** tiles; pins that would overlap merge into a "+N" cluster that splits as you zoom in, and **Re-center map** brings you back. Virtual events and events without coordinates are not on the map.

A city tile or **See all** on **Events for you** opens the city page (`/city?name=<city>`) with a **Search events** box, **Filter** and **Recent Searches**.

:::note Maps need no key
OpenStreetMap tiles need no API key. For heavy production traffic, follow the OpenStreetMap tile usage policy or switch to another tile provider ([Maps & Location](doc:app/maps-location)).
:::

## 12. My Feed

![My Feed](/docs/evento/images/app-feed.webp "My Feed: Public | Network, the composer card and Latest from the community")

**My Feed** has a **Public** | **Network** switch, a composer card ("Start a new post..." with **Photo**, **Event** and **Place** shortcuts) and the posts under "LATEST FROM THE COMMUNITY" (or "FROM YOUR NETWORK"). Guests can read the public feed; **Network** and posting ask them to sign in. See [Community Feed & Posts](doc:guide/community-feed).

## Tips

- Set **City/Location** in Edit Profile: it is Home's starting city and drives "Events for you", Near Me distances and people suggestions.
- The quick categories are the `homeCategories` list in `lib/features/home/home_providers.dart`; their icons are in `homeCategoryIcon()` in `widgets/home_kit.dart`.

:::warning Align the Home categories with the host categories
The category filter matches an event's `category` field exactly. The demo events use the short Home names (Tech, Networking, Business, …), but events created in the app use the 19 longer host categories from `lib/features/host_create/create_constants.dart` (for example "Artist & Music" or "Gaming & Technology"). Before launch, make the two lists use the same names, or map each Home pill to the host categories it should include.
:::
- Colours and type come from the Dusk theme ([Theme, Colours & Fonts](doc:app/change-theme)).

## Related

- [Event Details & RSVP](doc:guide/event-details-rsvp)
- [Tickets, Checkout & Refunds](doc:guide/tickets-checkout)
- [Network & Connections](doc:guide/network-connections)
- [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding)
