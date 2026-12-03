---
title: iOS (Not Included)
description: The Booqora Mobile App is provided for Android only. iOS is not included or supported in this package.
---

:::danger iOS is not included in this package
The Booqora Mobile App is provided for **Android only**. iOS is **not included and not supported**. There is no iOS app registered in Firebase, no `GoogleService-Info.plist`, no iOS entry in `firebase_options.dart`, no signing team and no App Store listing.
:::

## What this means

- The package contains no `mobile_app/ios/` folder. The app is not configured, built or tested for iOS.
- Item support does not cover building, signing or publishing an iOS app.
- iPhone and iPad users can still use the **Rental Platform** and the **Online Store** in Safari, like any website.

## If you want an iOS app

Flutter itself can target iOS, but configuring it is **entirely at your own effort and cost**. In outline you would need to:

1. Use a Mac with Xcode and CocoaPods, and join the Apple Developer Program (paid yearly).
2. Register an iOS app in **your** Firebase project and run `flutterfire configure` with the `ios` platform, so `GoogleService-Info.plist` and the `ios` options are generated.
3. Set your own bundle identifier and signing team in Xcode, and add the camera and photo-library usage texts to `Info.plist`.
4. Test every feature on a real iPhone (sign-in, orders, the barcode scanner, Razorpay checkout, payment links, PDF share and print) and fix anything that behaves differently from Android.
5. Prepare an App Store Connect listing and submit the build for review.

Follow Flutter's official iOS deployment guide for the details. None of this is part of the package or of item support.

**Next:** [Website Overview →](doc:web/overview)
