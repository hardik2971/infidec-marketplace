---
title: iOS Build & App Store
description: Build the Evento app for iPhone on a Mac, add the missing privacy strings, set your bundle ID and signing team, and upload the IPA to App Store Connect and TestFlight.
---

The Flutter project includes an iOS target (`evento_app/ios/`) with the same features as Android. iOS apps can only be built and signed **on a Mac with Xcode**.

:::warning Add the privacy strings before the first iPhone build
`ios/Runner/Info.plist` has **no** camera or photo library usage descriptions yet, but the app uses the camera (QR check-in and business-card scanning with `mobile_scanner`, photos with `image_picker`) and the photo library (profile photos, event flyers, posts). iOS **terminates the app** the moment it asks for these permissions without the keys, and App Store review rejects the build. Add them as shown in step 1.
:::

## What is already configured

| Item | Value | Where |
|---|---|---|
| Bundle ID | `com.evento.app` (tests: `com.evento.app.RunnerTests`) | `ios/Runner.xcodeproj/project.pbxproj` (`PRODUCT_BUNDLE_IDENTIFIER`) |
| Minimum iOS | 13.0 | `IPHONEOS_DEPLOYMENT_TARGET` in the same file |
| Display name | Evento | `CFBundleDisplayName` and `CFBundleName` in `Info.plist` |
| Version | From `pubspec.yaml`, currently `1.0.0+1` | `CFBundleShortVersionString` and `CFBundleVersion` |
| Firebase | `ios/Runner/GoogleService-Info.plist` and the `ios` entry in `firebase_options.dart` (demo project, replace it) | [Firebase Setup](doc:app/firebase-setup) |
| Orientations | Portrait and landscape on iPhone; all four on iPad | `UISupportedInterfaceOrientations` |
| Launch screen | Default white `LaunchScreen.storyboard` | [Splash & Onboarding](doc:app/splash-onboarding) |
| App icon | Generated `AppIcon.appiconset` with the Evento icon | [Change Logo & App Icon](doc:app/change-app-logo) |
| Signing team | Not set | Step 4 |
| Podfile | Not included; Flutter generates it | Step 3 |

## 1. Add the privacy strings

```xml title="ios/Runner/Info.plist"
<key>NSCameraUsageDescription</key>
<string>YourBrand uses the camera to scan ticket and contact QR codes and to take photos for your profile, events and posts.</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>YourBrand lets you choose photos for your profile, events and posts.</string>
```

Write the texts in your app's language and say why the access is needed; Apple rejects vague texts. Add `NSLocationWhenInUseUsageDescription` only if you add device location ([Maps & Location](doc:app/maps-location)).

:::tip Lock to portrait if you prefer
The screens are designed for portrait phones. To stop rotation on iPhone, remove the two `UIInterfaceOrientationLandscape…` entries from `UISupportedInterfaceOrientations`, or untick them in Xcode under **Runner → General → Deployment Info**. The web manifest already uses `portrait-primary`.
:::

## 2. Prepare the Mac

```bash title="Terminal (Mac)"
xcode-select --install          # command-line tools
sudo gem install cocoapods      # or: brew install cocoapods
flutter doctor                  # Xcode and CocoaPods should be green
```

Copy the `evento_app` folder to the Mac (or clone your repository). Make sure the folder path contains no spaces or `&`.

## 3. Install the pods

```bash title="Terminal (Mac)"
cd evento_app
flutter pub get
cd ios
pod install --repo-update
cd ..
```

The first `pod install` (or `flutter build ios`) creates `ios/Podfile`. Current Firebase iOS SDKs and some plugins need a newer minimum than the project's 13.0. If CocoaPods reports that a pod requires a higher iOS version, set it in both places:

```ruby title="ios/Podfile"
platform :ios, '15.0'
```

and **Runner → Build Settings → iOS Deployment Target** = 15.0 in Xcode (`IPHONEOS_DEPLOYMENT_TARGET`). Then run `pod install` again.

## 4. Bundle ID and signing

1. Open `ios/Runner.xcworkspace` (the workspace, not the `.xcodeproj`).
2. Select the **Runner** target → **Signing & Capabilities**.
3. Tick **Automatically manage signing** and choose your **Team** (an Apple Developer Program membership is needed for App Store builds).
4. Set **Bundle Identifier** to your own ID, for example `com.yourbrand.events` ([Change Package Name](doc:app/change-package-name)).
5. Check that **Sign in with Apple** is listed (it comes from `Runner.entitlements`, see step 5) and, if you add push, add **Push Notifications** and **Background Modes → Remote notifications** ([Push Notifications](doc:app/push-notifications)).

Register the same bundle ID as an iOS app in Firebase and rerun `flutterfire configure`, so `GoogleService-Info.plist` and `iosBundleId` match.

## 5. Sign in with Apple, Google and phone on iOS

Evento shows **Continue with Apple** on iPhone and iPad by default, and Apple requires it because **Continue with Google** is also offered.

:::steps
### Sign in with Apple capability
The project already contains `ios/Runner/Runner.entitlements` with `com.apple.developer.applesignin` = `Default`, and the Runner target's `CODE_SIGN_ENTITLEMENTS` points to it. In **Runner → Signing & Capabilities** you should see **Sign in with Apple**; if not, click **+ Capability → Sign in with Apple**.

### Enable it on your App ID
Apple Developer → **Certificates, Identifiers & Profiles → Identifiers** → your App ID → tick **Sign in with Apple** → **Save**. Regenerate the provisioning profiles (or let automatic signing refresh them); an old profile without the entitlement makes the build fail to sign.

### Enable Apple in Firebase
Firebase → **Authentication → Sign-in method → Apple** → **Enable** ([Google, Apple & Phone Sign-in](doc:app/social-login#apple)).

### Google URL scheme
Download `GoogleService-Info.plist` again after enabling Google (it must contain `CLIENT_ID` and `REVERSED_CLIENT_ID`). In `Info.plist` → `CFBundleURLTypes`, set the `google-reversed-client-id` entry to **your** `REVERSED_CLIENT_ID` (Xcode: **Runner → Info → URL Types**). The shipped value belongs to the author's project.

### Phone sign-in
Upload an **APNs authentication key** in Firebase → **Project settings → Cloud Messaging → Apple app configuration**. Firebase verifies the device with a silent push; without it, it falls back to a reCAPTCHA page, which returns through the `firebase-encoded-app-id` URL scheme. Set that entry in `Info.plist` to your iOS app's **Encoded App ID** (Firebase → **Project settings → Your apps**).
:::

## 6. Run on an iPhone

Connect the iPhone, trust the Mac, enable **Developer Mode** on the phone (Settings → Privacy & Security) and run:

```bash title="Terminal (Mac)"
flutter run --release
```

Test sign-up, the 6-digit phone code, a booking, the ticket QR, a check-in scan, a photo upload from the camera and from Photos, chat and the maps.

## 7. Build the IPA

```bash title="Terminal (Mac)"
flutter build ipa --release --dart-define=DEMO_LOGINS=false
# → build/ios/ipa/*.ipa
# → build/ios/archive/Runner.xcarchive
```

Raise `version` in `pubspec.yaml` for every upload, just like on Android. App Store Connect refuses a build number it has already seen.

## 8. Upload to App Store Connect

1. In [App Store Connect](https://appstoreconnect.apple.com) → **Apps → +** → New App: platform iOS, your name, primary language, the **bundle ID** from step 4 and an SKU.
2. Upload the build with the **Transporter** app (drag in the `.ipa`), or open `build/ios/archive/Runner.xcarchive` in Xcode → **Distribute App → App Store Connect**.
3. Wait for processing, then test it with **TestFlight**.
4. Fill in the listing: description, keywords, support URL, privacy policy URL, screenshots for the required iPhone sizes, and the **App Privacy** questionnaire (use the same answers as the Play [Data safety form](doc:app/play-console#4-data-safety)).
5. In **App Review Information**, enter a reviewer account with realistic data and explain that payments run in test mode if they do (for Stripe test keys, give the card `4242 4242 4242 4242`, any future date, any CVC). Enter the password only in that field.
6. Select the build and **Submit for Review**.

:::warning Points Apple checks for an app like Evento
- **Account deletion**: users can delete their account in the app (**Settings → Account Settings → Delete Account**). Keep it.
- **Sign in with Apple**: required because Google sign-in is offered. Evento shows it on iOS by default; do not remove it while **Continue with Google** is on.
- **User-generated content**: Evento has chats, posts and comments, so Apple expects a way to report content and block users, and a published contact for complaints. The app has post reporting and user blocking; make sure your moderators act on reports in the Admin Panel ([Reports & Moderation](doc:admin/reports)).
- **Digital goods**: Evento plans, host subscriptions and credit packs are digital features and generally must use In-App Purchase on iOS; event tickets and donations for real-world causes do not. The package sells all of them through Stripe, PayPal or Razorpay pages opened in Safari, so review this before you submit ([Payments](doc:app/payments)).
- **Test-mode payments**: say so in the review notes, or switch to live keys before submitting.
:::

## Common problems

| Problem | Fix |
|---|---|
| App closes when scanning a QR code or picking a photo | `NSCameraUsageDescription` or `NSPhotoLibraryUsageDescription` missing (step 1) |
| `No profiles for '…' were found` | Choose your Team and let Xcode manage signing, or create the App ID in the Apple Developer portal |
| CocoaPods says a pod requires a higher deployment target | Raise the minimum to 15.0 in the `Podfile` and in Xcode (step 3) |
| Upload rejected for an icon with transparency | Regenerate icons with `remove_alpha_ios: true` ([Change Logo & App Icon](doc:app/change-app-logo)) |
| Phone code never arrives or reCAPTCHA fails | APNs key not uploaded, `firebase-encoded-app-id` URL scheme wrong, or the country is not allowed in **SMS region policy** (step 5) |
| Google sign-in opens and then fails to return to the app | `google-reversed-client-id` URL scheme is still the author's value (step 5) |
| Signing fails with an entitlement error for Sign in with Apple | Enable **Sign in with Apple** on the App ID and regenerate the profiles (step 5) |

For anything not covered here, see [Support](doc:support).
