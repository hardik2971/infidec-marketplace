---
title: Illustrations
description: The 20 original pastel SVG illustrations that ship with Evento, where each one appears, and how to recolour, replace or add illustrations through EvArt and EvIllustration.
---

Evento ships with its own set of **20 original illustrations**: flat pastel shapes, soft gradients, rounded figures, confetti and sparkle accents and a thin ink outline. They are used for the intro carousel, empty states, success moments, the guest lock, errors, AI, matching, plans, verification and payouts. All of them are SVG files, so they stay sharp on every screen and add very little to the app size (2 to 6 KB each).

![Evento illustrations](/docs/evento/images/evento-illustrations.webp "The illustration set")

## Where they live

| Piece | Location |
|---|---|
| SVG files | `evento_app/assets/illustrations/*.svg` (240 × 240 viewBox) |
| Constants | `EvArt` in `lib/core/widgets/ev_illustration.dart` |
| Widget | `EvIllustration(asset, size: 180)`, renders with `flutter_svg` |
| Empty states | `EvEmptyState(illustration: EvArt.noEvents, title: …, message: …)` |

`EvIllustration` falls back to a soft lilac-to-peach blob if a file is missing or cannot be parsed, so a broken SVG never crashes a screen.

## The set

| Constant | File | Shows | Used for |
|---|---|---|---|
| `EvArt.welcome` | `welcome.svg` | People celebrating under confetti and lights | Code verification, the sign-in sheet, in-app pop-ups, event and preview placeholders |
| `EvArt.discover` | `discover.svg` | Map pins and a skyline with event cards | Intro slide **DISCOVER** |
| `EvArt.host` | `host.svg` | Person on stage with mic and spotlight | Intro slide **HOST**, hosting prompts |
| `EvArt.network` | `network.svg` | People connected by lines and chat bubbles | Intro slide **CONNECT**, networking prompts |
| `EvArt.noEvents` | `no_events.svg` | Empty calendar with a star | No upcoming, hosted or saved events |
| `EvArt.noTickets` | `no_tickets.svg` | Dashed ticket stub | My Tickets empty |
| `EvArt.noMessages` | `no_messages.svg` | Two quiet speech bubbles | Inbox empty |
| `EvArt.noConnections` | `no_connections.svg` | Two people waving | Network empty |
| `EvArt.noNotifications` | `no_notifications.svg` | Sleeping bell | Notifications empty |
| `EvArt.noResults` | `no_results.svg` | Magnifier over confetti | Search with no results, 404 page |
| `EvArt.noPosts` | `no_posts.svg` | Camera and photo card | Feed and profile posts empty |
| `EvArt.noOrders` | `no_orders.svg` | Receipt and sales chart | Sales and payment history empty |
| `EvArt.success` | `success.svg` | Ticket with a check and confetti | Booking, payment and publish success |
| `EvArt.locked` | `locked.svg` | Padlock with sparkles | Guest lock on Network, Messages and Profile |
| `EvArt.error` | `error.svg` | Unplugged cable / cloud with a bolt | Error views, invalid reset links, Delete Account |
| `EvArt.ai` | `ai.svg` | Magic wand over an event card | Create with AI, Ask AI, AI intros |
| `EvArt.matching` | `matching.svg` | Two swiping cards | Matching setup, swipe deck, matches |
| `EvArt.premium` | `premium.svg` | Crown / gem with rays | Paywalls, plans, credits |
| `EvArt.verify` | `verify.svg` | ID card with a shield | Profile verification |
| `EvArt.payouts` | `payouts.svg` | Wallet with coins | Host credit store (SMS and email credits) |

![Locked tab](/docs/evento/images/app-locked-tab.webp "EvArt.locked on a guest's Profile tab")
![Notifications](/docs/evento/images/app-notifications.webp "Notification centre")

## Recolour the set

The illustrations use fixed colours from the Dusk palette inside the SVG files. The most common ones are `#1E1A2E` (ink outline), `#9C82FF` and `#7B5CFA` (violets), `#C4B2FF` and `#D7C6FF` (lilacs), `#FFB59A` (peach), `#FFCB6B` (butter), `#6FCFA3` (mint) and `#F58FB3` (blush), plus white.

If you change the theme colours, replace these values across all files with a search and replace in your editor (search `assets/illustrations/` for `#9C82FF`, replace with your colour, and so on). Keep `#1E1A2E` for outlines if your `ink` stays the same. Open a few files in a browser to check the result.

## Replace or add an illustration

1. Draw a square SVG, ideally with a `0 0 240 240` viewBox, and keep the drawing inside it.
2. Save it in `assets/illustrations/`. To replace one, keep the original file name.
3. For a new one, add a constant to `EvArt` and to the `EvArt.all` list:

```dart title="lib/core/widgets/ev_illustration.dart"
static const celebrate = '${_p}celebrate.svg'; // your new illustration
```

4. Use it in a screen:

```dart title="Any screen"
EvEmptyState(
  illustration: EvArt.celebrate,
  title: 'Nothing here yet',
  message: 'Your saved events will show up here.',
)
```

The folder is already declared in `pubspec.yaml` (`- assets/illustrations/`), so new files are picked up after a hot restart.

:::warning Keep SVGs simple
`flutter_svg` supports common SVG features (paths, shapes, linear and radial gradients, groups, transforms). It does not support filters such as blur or drop shadows, CSS `<style>` blocks, embedded fonts or masks in every case. Export with "presentation attributes" (fills set on each shape) and flatten text to outlines. If an illustration shows as a pastel blob, the file contains something the renderer cannot draw.
:::

## Accessibility

Illustrations are decorative and hidden from screen readers by default. When an illustration carries meaning on its own, pass a label: `EvIllustration(EvArt.success, semanticLabel: 'Booking confirmed')`.

**Next:** [Demo Logins →](doc:app/demo-logins)
