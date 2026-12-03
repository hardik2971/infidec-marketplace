---
title: Change App Name
description: Change the name shown under the launcher icon on Android, the task-switcher title and the Booqora text inside the Mobile App.
---

The app name appears in three kinds of places: the **launcher label** under the icon, the **window title** used by the task switcher, and **text inside the app** (splash, onboarding, sign-in, About dialog). The store listing name is separate and is set in Play Console.

Keep the launcher label short. Android launchers cut off names longer than about 12 characters under the icon.

## 1. Android launcher label

```xml title="mobile_app/android/app/src/main/AndroidManifest.xml"
<application
    android:label="YourBrand"
    android:name="${applicationName}"
    android:icon="@mipmap/ic_launcher">
```

## 2. iOS

iOS is not included in this package, so there is no `Info.plist` display name to change ([iOS (Not Included)](doc:app/ios)).

## 3. Flutter app title

```dart title="mobile_app/lib/main.dart"
MaterialApp.router(
  title: 'YourBrand',
  // …
)
```

Android uses this title in the recent-apps screen.

## 4. Text inside the app

Search `lib/` for `Booqora` to find every visible occurrence:

```bash title="Terminal"
cd mobile_app
grep -rn "Booqora" lib
```

The ones users see first:

| File | What |
|---|---|
| `lib/features/welcome/welcome_pages.dart` | Splash wordmark (`const word = 'Booqora'`), the tagline "Rental management, beautifully simple", the name on the onboarding header, "Welcome to Booqora" on the intro screen |
| `lib/features/auth/auth_pages.dart` | "New to Booqora?" on the sign-in screen |
| `lib/widgets/common.dart` | `AppLogo` with `light: true`: logo mark plus the word "Booqora" |
| `lib/features/home/home_page.dart` | "Welcome to Booqora, …" card for new workspaces |
| `lib/features/more/more_page.dart` | About dialog (`applicationName`) and "Booqora for mobile" under App version |
| `lib/features/home/help_page.dart`, `lib/features/apps/apps_page.dart` | Support e-mail `support@example.com`. Replace with your own inbox |
| `lib/features/documents/doc_pdf.dart` | PDF metadata `creator: 'Booqora'` |
| `lib/features/calendar/calendar_page.dart` | Fallback calendar name in the `.ics` export |
| `lib/data/payments.dart` | Fallback merchant name in the Razorpay checkout |
| `lib/features/home/help_articles.dart`, `setup_steps.dart` | Help and setup guide texts |

Several settings screens also mention Booqora in hints and help text. Change what fits your brand; none of them affect how the app works.

:::note Keep the data contract
Do not rename Dart identifiers, Firestore collection names or field names while you rebrand. `lib/data/` is shared with the Rental Platform; a renamed field breaks the link between web and mobile.
:::

## 5. Rebuild

```bash title="Terminal"
flutter clean
flutter run
```

Uninstall the old build first if the launcher still shows the previous name. Some launchers cache labels.

## Checklist

- [x] `android:label` in `AndroidManifest.xml`
- [x] `title` in `lib/main.dart`
- [x] Visible "Booqora" texts and the support e-mail in `lib/`
- [x] Store listing name in Play Console

**Next:** [Change Logo & App Icon →](doc:app/change-app-logo)
