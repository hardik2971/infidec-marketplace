---
title: Google, Apple & Phone Sign-in
description: Set up Continue with Google, Sign in with Apple and mobile-number sign-in for Evento, with Firebase providers, SHA keys, iOS URL schemes, SMS regions and test numbers.
---

Besides e-mail and password, Evento offers three sign-in methods on the **Sign In** and **Sign Up** screens: **Continue with Google**, **Continue with Apple** and the **Mobile** method (a 6-digit SMS code). The buttons are **wired in the app**, but each provider must be **enabled and configured in your own Firebase project** before it works. This page walks through each one.

:::note Facebook sign-in was removed in v1.0.1
Version 1.0.1 removed **Continue with Facebook** from the app. Facebook Login needs a separate Meta app, business verification and an app review on top of the Firebase setup, so v1.0.1 concentrates on Google, Apple and phone. If you upgrade from v1.0.0, switch the Facebook provider off in **Authentication → Sign-in method**. Users who signed up with Facebook can use **Forgot Password?** if their account has an e-mail address, or you can link another sign-in method for them in the Firebase console.
:::

![Mobile sign-in](/docs/evento/images/app-signin-phone.webp "The Mobile method with the country code button and Continue with Google")
![Verify code](/docs/evento/images/app-verify-code.webp "Check your phone: six boxes, Paste code and the 30-second resend timer")

## How it is wired

All sign-in code is in `lib/data/repositories/auth_repository.dart` and uses only `firebase_auth`, with no provider-specific packages:

| Method | Web | Android | iOS and macOS |
|---|---|---|---|
| `signInWithGoogle()` | `signInWithPopup(GoogleAuthProvider())` | `signInWithProvider(GoogleAuthProvider())` | `signInWithProvider(GoogleAuthProvider())` |
| `signInWithApple()` | Pop-up, **only** with `APPLE_WEB=true` | Hidden unless `APPLE_WEB=true` | Native Apple sheet (`signInWithProvider`) |
| `sendPhoneCode()` and `verifyPhoneCode()` | `signInWithPhoneNumber` with an invisible reCAPTCHA | `verifyPhoneNumber` (can sign in instantly with SMS auto-retrieval) | `verifyPhoneNumber` |

Google always asks the user to choose an account (`prompt: select_account`). After any sign-in, `ensureUserDoc()` calls the `bootstrapUser` Cloud Function if `users/{uid}` does not exist yet. The router then sends new users to profile setup (`/setup`) and users who finished onboarding to Home.

The buttons are drawn by `SocialButtons` in `lib/features/auth/widgets/auth_common.dart`. **Continue with Google** is always shown. **Continue with Apple** is shown only when `AuthRepository.appleAvailable` is true.

### Build flags

| `--dart-define` | Default | Effect |
|---|---|---|
| `APPLE_WEB=true` | Off | Also shows **Continue with Apple** on the web and on Android. Turn it on only after the Services ID setup in [Apple](#apple) |
| `PHONE_TEST_MODE=true` | Off | **QA builds only.** Skips reCAPTCHA and app verification so automated tests can use Firebase's fictional test numbers. Real numbers do not work in this mode. Never ship it |
| `DEMO_LOGINS=false` | On | Hides the demo-account panel ([Demo Logins](doc:app/demo-logins)) |

```bash title="Terminal"
flutter build web --release --dart-define=DEMO_LOGINS=false --dart-define=APPLE_WEB=true
```

## Before you start

- [ ] Your own Firebase project is connected ([Connect the Code](doc:installation/connect-your-project)) and your final package name and bundle ID are set ([Change Package Name](doc:app/change-package-name)).
- [ ] Your web domains are listed in **Authentication → Settings → Authorized domains**. Google and Apple pop-ups and the phone reCAPTCHA only work there.
- [ ] You have a privacy policy URL and a support e-mail. Google and Apple both ask for them.
- [ ] For Android: your debug keystore, your upload keystore and access to the Play Console (for the App signing key).

## Google

:::steps
### Enable the provider
Firebase console → **Build → Authentication → Sign-in method → Add new provider → Google**. Turn on **Enable**, choose the **Project support email** and click **Save**.

### Publish the OAuth consent screen
Open the [Google Cloud console](https://console.cloud.google.com) for the same project → **APIs & Services → OAuth consent screen** (shown as **Google Auth Platform → Branding / Audience** in the newer layout). Enter the app name, support e-mail, logo, your app domains and the privacy policy link. Under **Audience**, keep **User type: External** and click **Publish app** so the status reads **In production**. While it says **Testing**, only the test users you list can sign in.

### Android: add the SHA-1 and SHA-256 fingerprints
Firebase checks the certificate that signed the Android app. Add **every** key that signs a build people run:

| Key | Where to find it |
|---|---|
| Debug | `cd evento_app/android && ./gradlew signingReport` (variant `debug`), or `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android` |
| Upload (release) | `keytool -list -v -keystore upload-keystore.jks -alias upload` (see [Android Release & Keystore](doc:app/deployment)) |
| Play App Signing | Play Console → your app → **Test and release → Setup → App integrity** → **App signing key certificate** |

In Firebase → **Project settings → General → Your apps** → your Android app → **Add fingerprint**, paste each SHA-1 and SHA-256 and save.

### Android: download google-services.json again
After adding fingerprints, download `google-services.json` from the same screen and replace `evento_app/android/app/google-services.json` (or rerun `flutterfire configure`). The new file contains the OAuth client for your package name. Rebuild the app; a hot reload is not enough.

### iOS: download GoogleService-Info.plist again and set the URL scheme
Download `GoogleService-Info.plist` from Firebase → your iOS app and replace `evento_app/ios/Runner/GoogleService-Info.plist`. It must contain `CLIENT_ID` and `REVERSED_CLIENT_ID`. Then open `ios/Runner/Info.plist`: under `CFBundleURLTypes`, the entry named `google-reversed-client-id` must hold **your** `REVERSED_CLIENT_ID` (it looks like `com.googleusercontent.apps.1234-abcd`). The shipped file contains the author's value, so replace it. Google returns to the app through this scheme.

### Web
Nothing else is needed once the domain is authorised. The app opens a Google pop-up. If the browser blocks it, the user sees "Your browser blocked the sign-in window. Allow pop-ups for this site and try again."
:::

:::tip Check a store build too
Test Google sign-in on a build from the Play Console internal testing track as well as on a debug build. If debug works and the Play build fails, the **App signing key** SHA is almost always missing.
:::

## Apple

Apple requires **Sign in with Apple** in iOS apps that offer another third-party login, so keep this button on iOS while **Continue with Google** is shown. Evento shows it on **iOS and macOS only** by default; on the web and on Android it appears only with `--dart-define=APPLE_WEB=true`.

:::steps
### Enable the capability on your App ID
Apple Developer → **Certificates, Identifiers & Profiles → Identifiers** → your App ID (for example `com.yourcompany.events`) → tick **Sign in with Apple** → **Save**. Then regenerate your provisioning profiles (**Profiles** → your profile → **Edit** → **Save**), or let Xcode's automatic signing refresh them.

### Check the entitlement
Evento ships `ios/Runner/Runner.entitlements` with `com.apple.developer.applesignin` set to `Default`, and the Runner target already points to it (`CODE_SIGN_ENTITLEMENTS`). In Xcode → **Runner → Signing & Capabilities** you should see **Sign in with Apple**. If it is missing, click **+ Capability → Sign in with Apple**.

### Enable the provider in Firebase
Firebase → **Authentication → Sign-in method → Add new provider → Apple** → **Enable** → **Save**. For iOS only, nothing else is needed.

### Web and Android only: Services ID, key and Team ID
To use `APPLE_WEB=true`, create these in Apple Developer:

1. **Identifiers → + → Services IDs**, for example `com.yourcompany.events.signin`. Tick **Sign in with Apple** → **Configure**: primary App ID = your App ID, domains = `your-firebase-project-id.firebaseapp.com` and your web domains, return URL = `https://your-firebase-project-id.firebaseapp.com/__/auth/handler`.
2. **Keys → +**, tick **Sign in with Apple**, download the `.p8` file and note the **Key ID**.
3. Note your **Team ID** (top right of the developer portal).

In Firebase → **Authentication → Sign-in method → Apple**, fill in **Services ID**, **Apple team ID**, **Key ID** and **Private key** (the contents of the `.p8` file), then **Save**.
:::

## Phone (mobile number)

The **Mobile** method sends a 6-digit code with Firebase Phone Authentication and opens `/verify-code`:

- A country code button opens **Choose country** with **United States** and **India** pinned under *Suggested* (plus the device's own country) and a **Search country or code** box. The default country comes from the device or browser locale and falls back to the United States.
- The number is checked for the selected country before anything is sent, for example "Enter a valid United States mobile number (10 digits)." or "Indian mobile numbers start with 6, 7, 8 or 9.", and converted to E.164 (`+16505553434`).
- The code screen has six boxes that accept SMS autofill and pasting, **Paste code**, a **30-second** "Resend in 0:30" countdown and then **Resend code**. On Android the resend token is reused.
- On the web a fresh invisible reCAPTCHA is created for every send and cleared afterwards, so a retry or resend always works.
- A new phone user sees **Phone Number Verified** → **Proceed and Create My Account** and then goes through profile setup.

:::steps
### Enable the provider
Firebase → **Authentication → Sign-in method → Add new provider → Phone** → **Enable** → **Save**.

### Allow your SMS regions
Firebase → **Authentication → Settings → SMS region policy**. Choose **Allow**, select every country you serve and click **Save**. The author's demo project allows **India (IN)** and **United States (US)**.

### Android
Add the SHA-1 and SHA-256 fingerprints (see [Google](#google)). Firebase uses Play Integrity to verify the app; without the fingerprints it falls back to a reCAPTCHA page or rejects the request. Enable the **Play Integrity API** in Google Cloud if Firebase asks for it.

### iOS
Upload your **APNs authentication key** in Firebase → **Project settings → Cloud Messaging → Apple app configuration**; Firebase uses a silent push to verify the device. `Info.plist` also has a `firebase-encoded-app-id` URL scheme used for the reCAPTCHA fallback: replace its value with your iOS app's **Encoded App ID** from **Project settings → Your apps**.

### Web
Nothing else. The invisible reCAPTCHA works on authorised domains only.

### Add test phone numbers
Firebase → **Authentication → Sign-in method → Phone → Phone numbers for testing** → add a number and a fixed 6-digit code, for example `+1 650-555-3434` with `123456`. Test numbers never send an SMS and do not use your SMS quota.
:::

:::warning An empty Allow list blocks every SMS
If **SMS region policy** is set to **Allow** with no regions selected, Firebase rejects every request and the app shows "SMS sign-in isn't available for this region yet. Please sign in with email." (error `operation-not-allowed`). Add the countries you serve.
:::

:::warning Use a real area code for test numbers
The region policy checks test numbers too. A number with a `555` **area code**, such as `+1 555-555-0100`, is rejected. Use a real area code, for example `+1 650-555-3434`, or an Indian number such as `+91 98765 43210`.
:::

:::danger PHONE_TEST_MODE is not for production
`--dart-define=PHONE_TEST_MODE=true` calls `setSettings(appVerificationDisabledForTesting: true)`. Only fictional test numbers work in that mode, so real users would never receive a code. Use it for automated QA builds only.
:::

Real SMS messages are billed per message after the free allowance, so set a budget alert. See [Third-Party Service Costs](doc:admin/third-party-costs).

## Error messages

| What the user sees | Cause | Fix |
|---|---|---|
| "SMS sign-in isn't available for this region yet. Please sign in with email." | `operation-not-allowed`: the country is not allowed, or Phone is disabled | Enable Phone and add the country to the SMS region policy |
| "That number doesn't look right. Check the country code and try again." | `invalid-phone-number` | Check the country and the number; test numbers need a real area code |
| "We couldn't confirm you're not a robot. Please try again." | reCAPTCHA or app verification failed | Domain not authorised (web), SHA missing (Android) or APNs key missing (iOS) |
| "Too many attempts from this device. Please wait a few minutes and try again." | `too-many-requests` | Firebase throttling; wait, or use a test number |
| "This code has expired. Tap "Resend code" to get a new one." | The verification session expired | Resend the code |
| "Sign-in isn't enabled for this web address yet." | `unauthorized-domain` | Add the domain to **Authorized domains** |
| "You already have an Evento account with this email…" | `account-exists-with-different-credential` | Sign in with the method used first |

Closing the Google or Apple window is not treated as an error.

## Hide a method

- **Apple** is already hidden outside iOS and macOS. To hide it everywhere, remove the Apple button from `SocialButtons` in `auth_common.dart`, but only if you also remove Google on iOS.
- **Google**: remove the Google button from `SocialButtons` and the `SocialProvider.google` case in `_social()` in `lib/features/auth/widgets/auth_panel.dart`.
- **Mobile**: remove the **Mobile** option from `AuthMethodSwitch` in `auth_common.dart` and disable the Phone provider in Firebase.

## Checklist

- [ ] Google, Apple and Phone enabled in **Authentication → Sign-in method**
- [ ] OAuth consent screen **In production**
- [ ] SHA-1 and SHA-256 for the debug, upload and Play App signing keys, then a fresh `google-services.json`
- [ ] Fresh `GoogleService-Info.plist`, and your `REVERSED_CLIENT_ID` and Encoded App ID in `Info.plist`
- [ ] Sign in with Apple on the App ID and profiles regenerated; Services ID and key only if you use `APPLE_WEB=true`
- [ ] SMS region policy lists your countries; a test number with a real area code
- [ ] Release builds made **without** `PHONE_TEST_MODE`
- [ ] Each method tested on Android, iOS and the web

Related: [Sign Up, Sign In & Onboarding](doc:guide/sign-up-onboarding), [Create the Firebase Project](doc:installation/firebase-project).

**Next:** [Push Notifications →](doc:app/push-notifications)
