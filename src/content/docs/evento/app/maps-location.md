---
title: Maps & Location
description: How Evento shows events and people on OpenStreetMap with flutter_map, why new events need coordinates to appear on maps, and how to add geocoding, device location or Google Maps.
---

Evento draws its maps with **`flutter_map`** and **OpenStreetMap** tiles. There is no API key, no billing account and nothing to configure, so maps work on Android, iOS and the web out of the box. Directions open in **Google Maps** through a normal link.

![Near Me](/docs/evento/images/app-near-me.webp "Browse Events Near Me: Map View")
![Event page](/docs/evento/images/app-event-detail.webp "Location card on the event page")
![Network map](/docs/evento/images/app-network.webp "Network tab")

## Where maps appear

| Screen | File | What it shows |
|---|---|---|
| Event page → **Getting there / Location** | `lib/features/events/screens/event_detail_screen.dart` (`_EventMap`) | A non-interactive map at zoom 14 with a violet pin and the venue name. Tapping it, or the location row, opens **Directions** |
| **Browse Events Near Me** → **Map View** | `lib/features/home/screens/near_me_screen.dart` | Upcoming events in the selected city as photo pins, grouped when they share a spot, with *© OpenStreetMap contributors* |
| **Network** → **Map View** | `lib/features/network/network_tab.dart` | Your connections and you (**Me**) as photo pins; tap a pin to **Message** |
| Organization page → events | `lib/features/orgs/widgets/org_events_section.dart` | The organization's events on a map |

**Directions** use `mapsUri()` in `lib/features/events/event_providers.dart`, which opens `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>` (or the address when there are no coordinates) in the Google Maps app or the browser. No key is needed for this link.

## Coordinates: what is wired and what is not

Maps can only show places that have coordinates. Events store them in `location: { name, address, city, lat, lng }` and users in `lat` / `lng`.

:::warning New events have no coordinates yet
The **Create an Event** wizard saves the venue **name**, **address** and **city**, but the app and the backend do not geocode the address. Events created in the app therefore have no `lat`/`lng`: they are listed normally but do **not** appear on Near Me, the Network or organization maps, and the event page shows no map card (Directions still work from the address). The demo events have coordinates because `tools/seed_demo.js` writes them. The same applies to people: the app never writes a user's `lat`/`lng`, so only seeded profiles appear on the Network map.
:::

To make maps work for real events, add geocoding:

:::steps
### Pick a geocoding service
Google **Geocoding API** or **Places API** (best quality, billed per request, needs a key), Mapbox, or OpenStreetMap **Nominatim** (free, but limited to about one request per second and not for heavy production use without your own server).

### Geocode on the server
Geocode where the event is saved, so the key stays secret and every client benefits: in `publishEvent` (`evento_backend/functions/src/events.js`), when `location.address` or `city` changed and `lat`/`lng` are missing, call the geocoding API and write `location.lat` and `location.lng`. Store the key as a secret ([Secrets & Environment](doc:installation/environment-configuration)).

### Optional: address autocomplete
For a better host experience, replace the **Address** field in `lib/features/host_create/details_step.dart` (`Key('venue_address')`) with a Places autocomplete. Use a key restricted to your app's package name and SHA-1 (Android), bundle ID (iOS) and domain (web).
:::

## Device location

The app does not read the device's GPS today. `AndroidManifest.xml` declares `ACCESS_FINE_LOCATION`, but no location plugin is included, so the system never asks for it. **Settings → Permissions → Location** only saves a preference (`permissionPrefs`). **Near Me** filters by the city chosen in the city picker, and sorts by distance only when the user's profile has coordinates. The **Incognito Mode** switch in profile setup hides the user's location from their network.

To sort by real distance:

1. Add `geolocator` (or `location`) to `pubspec.yaml`.
2. Add `NSLocationWhenInUseUsageDescription` to `ios/Runner/Info.plist`, for example "Evento uses your location to show events near you." Keep `ACCESS_FINE_LOCATION` (or switch to `ACCESS_COARSE_LOCATION` if city-level accuracy is enough) in the Android manifest.
3. Ask for permission when the user opens Near Me, and pass the position to the map as `myPos` instead of (or in addition to) the profile's `lat`/`lng`.
4. If you store the position on the profile, respect Incognito Mode and remember that `users/{uid}` documents are publicly readable.

If you do **not** add location, remove `ACCESS_FINE_LOCATION` from the manifest. Google Play asks about every declared location permission in the Data safety form.

## OpenStreetMap tile policy

The public tile server `tile.openstreetmap.org` is run by volunteers. Its usage policy requires a valid identifying user agent (`userAgentPackageName`, set it to your package name in all four map files, see [Change Package Name](doc:app/change-package-name)), visible attribution, and **no heavy use**. For a production app with real traffic, switch to a tile provider such as MapTiler, Stadia Maps, Thunderforest or Mapbox, or host your own tiles. Change only the `urlTemplate`:

```dart title="near_me_screen.dart (and the three other map files)"
TileLayer(
  urlTemplate: 'https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=<your-key>',
  userAgentPackageName: 'com.yourbrand.events',
),
```

Keep an attribution line on every map. Near Me already shows *© OpenStreetMap contributors*; add your provider's required credit.

## Optional: Google Maps

If you prefer Google's map tiles, replace `FlutterMap` with `google_maps_flutter` in the four files. It needs a Maps SDK key for Android (in `AndroidManifest.xml`), iOS (in `AppDelegate.swift`) and the Maps JavaScript API for the web (in `web/index.html`), and a billing account. The markers, grouping and pin widgets would have to be rebuilt with Google's marker API, so most buyers keep `flutter_map` and only change the tile URL.

Related: [Home & Discover Events](doc:guide/home-discover), [Network & Connections](doc:guide/network-connections), [Third-Party Service Costs](doc:admin/third-party-costs).

**Next:** [Web Build →](doc:app/web-build)
