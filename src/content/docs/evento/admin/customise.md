---
title: Customise the Admin Panel
description: Rebrand the Evento admin console — name, logo, Dusk colours and fonts, project labels, the demo login panel — and add your own module through the module registry.
---

The admin console is a self-contained Flutter web app in `evento_admin/`. This page lists every file you touch to rebrand it, point it at your own Firebase project, switch off the demo logins and add a new module. Rebuild and deploy with `bash tools/deploy_admin.sh` afterwards ([Build & Deploy to Hosting](doc:installation/hosting)).

## Connect it to your project

| What | File | Change |
|---|---|---|
| Firebase web config | `evento_admin/lib/firebase_options.dart` | Replace the `DefaultFirebaseOptions.web` values (apiKey, appId, messagingSenderId, projectId, authDomain, storageBucket) with your own web app's config from Firebase Console → Project settings. You can reuse the web app registered for `evento_app` |
| Functions region | `evento_admin/lib/data/api.dart` | `AdminApi.region` (default `asia-south1`) must match the region of your deployed functions |
| Hosting target | `evento_backend/.firebaserc` and `firebase.json` | Map the `admin` target to your own hosting site; `firebase.json` serves it from `admin_dist` |
| Deploy script | `tools/deploy_admin.sh` | Replace `--project evento-infidec` with your project ID |

`main.dart` calls `Firebase.initializeApp(options: DefaultFirebaseOptions.web)`, so keep the `web` getter name if you regenerate the file with `flutterfire configure`.

## Name and labels

| Where it appears | File | Text to change |
|---|---|---|
| Browser tab | `lib/app/app.dart` | `title: 'Evento Admin'` |
| Page title, description, PWA | `web/index.html`, `web/manifest.json` | `<title>`, `<meta name="description">`, `name`, `short_name`, `description` |
| Sidebar brand | `lib/core/widgets/admin_scaffold.dart` | `'Evento'` and `'ADMIN CONSOLE'` |
| Top bar chips | `lib/core/widgets/admin_scaffold.dart` | `'Live · evento-infidec'` (put your project or environment name) and `'Test-mode payments'` (static; change or remove it when you switch to live keys and `PAYMENTS_MODE=live`, see [Payment Gateways](doc:admin/payment-gateways)) |
| Sign-in page | `lib/features/auth/sign_in_page.dart` | Brand panel: `'Evento'`, "Run the night, behind the scenes.", the tagline and the two glass cards; form: `'ADMIN CONSOLE'`, `'Welcome back'` and the intro sentence |
| Access denied | `lib/features/auth/access_denied_page.dart` | The message text |
| Settings → Environment | `lib/features/settings/settings_page.dart` | `kConsoleVersion`, `'asia-south1'`, `'evento-infidec-admin.web.app'`, `'Test mode'` (the Payments row) |
| Refund dialog | `lib/features/orders/order_detail_view.dart` | "(Test-mode payments: no card is charged or credited.)": gateway orders are refunded at the provider, so reword it when you go live |
| Payout banners | `lib/features/hosts/host_detail_page.dart` | "Payouts run in test mode (no Stripe Connect yet)…": keep it until you build Stripe Connect |

Search the folder for `Evento` to catch remaining strings, such as notification titles in `admin.js` ("…by Evento") that members see in the app.

## Logo and icons

| File | Used for |
|---|---|
| `assets/brand/evento_mark.svg` | Sidebar, splash, sign-in page and Access denied card |
| `assets/brand/evento_icon.svg`, `evento_icon_1024.png`, `evento_mark_512.png` | Source artwork (identical to the app's files) |
| `web/manifest.json` | `background_color #FAF9FD`, `theme_color #7B5CFA` |
| `web/favicon.png` | Browser tab icon |
| `web/icons/Icon-192.png`, `Icon-512.png`, `Icon-maskable-192.png`, `Icon-maskable-512.png` | Installed web app icons |

Since v1.0.1 the Admin Panel ships the **same brand files as the app**: the violet → magenta "E" mark and the icons generated from it ([Change Logo & App Icon](doc:app/change-app-logo)). The files are copies, so when you re-brand, update both apps.

:::steps
### Replace the mark
Copy your `evento_mark.svg` (and `evento_icon.svg` and the two PNGs) from `evento_app/assets/brand/` to `evento_admin/assets/brand/`. Keep the file names, or update the `SvgPicture.asset('assets/brand/evento_mark.svg')` calls in `admin_scaffold.dart`, `sign_in_page.dart`, `splash_page.dart` and `access_denied_page.dart`.

### Replace the web icons
After running `tools/gen_icons.js` for the app, copy `evento_app/web/favicon.png` and `evento_app/web/icons/*` to `evento_admin/web/`.

### Check the sidebar frame
The sidebar draws the mark in a 40 px rounded box with a thin warm border, and the "ADMIN CONSOLE" label under the name, both in `AppColors.markGold` (`#E3A23B`). The name is left over from the gold logo; change the colour to match your brand if you like.

### Rebuild
Run `flutter build web --release` in `evento_admin` and deploy ([Build & Deploy to Hosting](doc:installation/hosting)). Clear the browser cache to see the new favicon.
:::

The `assets/brand/` folder is already declared in `pubspec.yaml`.

## Colours and fonts

The console uses the same **Dusk** tokens as the mobile app. Change them in `lib/core/theme/app_colors.dart`:

```dart title="lib/core/theme/app_colors.dart"
static const primary = Color(0xFFC4B2FF);     // lilac — buttons, active sidebar pill
static const primaryDark = Color(0xFF7B5CFA); // vivid violet — charts, verified ticks
static const accent = Color(0xFF6246EA);      // readable violet — links, role label
static const ink = Color(0xFF1E1A2E);         // text and dark surfaces
static const markGold = Color(0xFFE3A23B);    // logo box border, "ADMIN CONSOLE" label (name from the old gold logo)
static const sidebarGradient = LinearGradient(
  colors: [Color(0xFF231E37), Color(0xFF1E1A2E), Color(0xFF1A1628)], ...);
```

Also in this file: the six pastels and their `…Ink` partners (lilac, peach, mint, butter, sky, blush) used by KPI tiles, tags and avatars; `duskGradient` (peach → lilac → violet) for the sign-in panel and primary button; `heroWash` for detail headers; `sidebar`, `sidebarHover`, `sidebarText`, `sidebarMuted`; status colours; and `series` for chart lines.

Fonts are set in `lib/core/theme/app_theme.dart` with `google_fonts`: **Plus Jakarta Sans** for text, **Bricolage Grotesque** for headings and **JetBrains Mono** for IDs. Radii (`radius`, `radiusLg`, `radiusXl`) and animation durations live in the same file.

Screens reference token names, never hex values, so changing a token restyles the whole console. Keep the admin and app palettes in sync ([Theme, Colours & Fonts](doc:app/change-theme)).

## Demo login panel

The **Try a demo account** card on the sign-in page comes from `lib/features/auth/demo_logins.dart`:

```dart title="lib/features/auth/demo_logins.dart"
const kDemoLogins = bool.fromEnvironment('DEMO_LOGINS', defaultValue: true);
const kDemoPassword = 'Evento@2026';
const demoAccounts = [ DemoAccount('super_admin', 'Super admin', 'Ops Team', 'admin.ops@example.com', ...), ... ];
```

To switch it off for production, build with the flag. Edit the build line in `tools/deploy_admin.sh`:

```bash title="tools/deploy_admin.sh"
cd "$root/evento_admin" && flutter pub get && flutter build web --release --dart-define=DEMO_LOGINS=false
```

Hiding the panel does not remove the accounts. On a live project also revoke their console access (`node tools/set_admin.js demo.moderator@example.com --revoke`) or delete them in Firebase Console → Authentication, and never keep `Evento@2026` on a real staff account. To show different demo accounts (for a sales demo), edit `demoAccounts`; each tile only fills the form, it never signs in. See also [Demo Logins](doc:app/demo-logins) for the mobile app.

## Add a module

Every sidebar entry, route, page transition and role gate is derived from one list, `adminModules` in `lib/app/module_registry.dart`. "Add new modules here only."

:::steps
### Build the backend callable
Add your functions to `evento_backend/functions/src/admin.js` with the `adminCall(minRole, handler)` wrapper, which checks the `admin` claim and role. Validate input and call `audit(actor, 'yourarea.action', target, { before, after, reason })` after every change. `functions/index.js` already loads every export of `src/admin.js`, so just export them and deploy ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy)).

### Add repository methods
Add a method per callable in `lib/data/repositories/admin_repository.dart`, for example `_api.call('adminListVendors', {...})`. The console never writes Firestore directly.

### Create the page
Create `lib/features/vendors/vendors_page.dart`. Reuse `ListPage`, `PageHeader`, `FilterBar`, `AdminTable`, `showDetailDrawer`, `showConfirmDialog` and `runAdminAction` from `lib/core/widgets` and `features/common/common.dart`. Hide buttons with `ref.watch(sessionProvider).can(AdminRole.moderator)` and friends.

### Register the module
Add an entry to `adminModules` in the section where it belongs.
:::

```dart title="lib/app/module_registry.dart"
AdminModule(
  id: 'vendors',
  label: 'Vendors',
  icon: Icons.store_mall_directory_rounded,
  section: _growth,                     // 'Business'
  path: '/vendors',
  minRole: AdminRole.support,           // who can open it at all
  builder: (c, s) => VendorsPage(key: ValueKey(s.uri.query), tab: s.uri.queryParameters['tab']),
  children: [ModuleRoute(':vendorId', (c, s) => VendorDetailPage(vendorId: s.pathParameters['vendorId']!))],
),
```

- `minRole` hides the sidebar entry and sends lower roles to the "No access" page. Actions inside still need their own checks in the UI and, above all, in the callable.
- `children` become detail routes with a horizontal slide transition.
- Read query parameters in `builder` to support deep links such as `?tab=` or `?open=`, and key the page on `s.uri.query` so it rebuilds when they change.
- Leave `builder` out (null) to show a disabled **Soon** entry with a tooltip from `note` ("Coming in phase 2" by default).

Finally, add your new action codes to `_actions` and `_domains` in `lib/features/audit/audit_page.dart` and a human label in `AuditTrail.actionLabel` (`lib/core/widgets/ops_widgets.dart`), so they appear in the Audit Log filters, and update the role list in Settings if you introduce new capabilities.

## Test before you deploy

```bash
cd evento_admin && flutter analyze && flutter run -d chrome
node tools/admin_smoke.js    # end-to-end test of every admin callable and the role denials
```

If you added a web plugin, run `flutter clean` once before `deploy_admin.sh`; a stale plugin registrant makes the release build fail at start-up with a bare "Error". See [Test & Maintenance Tools](doc:api/tools).
