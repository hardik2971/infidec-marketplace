---
title: Sign Up, Sign In & Onboarding
description: The Evento intro slides, the Sign In and Sign Up card with email, mobile code, Google and Apple, password reset, profile setup and the preference screens.
---

This page follows a new user from the first launch to the Home tab. It applies to everyone: attendees and hosts use the same account. The screens are in `lib/features/auth/` (`intro_screen.dart`, `sign_in_screen.dart`, `widgets/auth_panel.dart`, `verify_code_screen.dart`, `forgot_password_screen.dart`, `profile_setup_screen.dart`, `preferences_screen.dart`).

## 1. Splash and intro

The app opens on the splash screen with the tagline "Get out, Get Evento." and then the three-slide intro (`/intro`):

| Slide | Title |
|---|---|
| 1 | Host and Share Channels, Groups, and Events. |
| 2 | Find Events and Get Tickets with Ease. |
| 3 | Grow Your Connections and Networks in Your Area! |

**Next** moves through the slides, **Skip** jumps to the end, **Get Started** opens sign-in and **Browse as guest** goes straight to Home without an account (see [Guests and locked features](doc:guide/overview#guests-and-locked-features)).

## 2. Sign in or create an account

The sign-in page (`/sign-in`) and the sign-up page (`/sign-up`) share one panel (`AuthPanel`). On a phone it fills the screen; on a tablet or desktop browser it is a centred card, 460 px wide. From top to bottom:

- The Evento mark and the headline "Get out, Get **Evento.**" in the brand gradient.
- A **Sign In** | **Sign Up** switch. Switching keeps you on the same card and clears any errors.
- "Sign in to continue." ("Pick up right where you left off.") or "Create an account to continue." ("Join in a few seconds, it only takes an email or phone.").
- An **Email** | **Mobile** method switch.
- The form, then the gradient primary button: **Sign In** or **Create My Account**.
- "or continue with", then **Continue with Google**, and **Continue with Apple** on iPhone, iPad and Mac.
- The switch link "Don't have an account? **Create one here**" or "Already have an account? **Sign in here**", and the legal line "By continuing, I agree to the terms of service and privacy policy."
- In sign-in mode only, the **Try a demo account** panel below the card.

![Sign in with demo accounts](/docs/evento/images/app-signin-demo.webp "Sign In with the form filled from the Host demo tile, and the demo panel below the card")
![Sign up](/docs/evento/images/app-signup.webp "Sign Up with the Email method: Email, Password and Confirm Password")

Guests who tap a locked feature see the **Get Started** sheet; its **Create Account** and **Sign In** buttons open these pages.

### Email: create an account

:::steps
### Open Sign Up
Tap **Get Started** on the intro and choose **Sign Up** on the switch, or tap **Create one here** on the sign-in card.

### Fill in the form
Keep **Email** selected. Enter **Email**, **Password** and **Confirm Password**. While you type the password, a checklist turns green: "At least 8 characters", "One uppercase letter", "One lowercase letter", "One number".

### Create the account
Tap **Create My Account**. The app opens `/verify-code?mode=email`, shows "Creating your account..." and then **Account Created** ("We've sent a verification link to …"). Tap **Proceed and Set Up My Profile**. The verification e-mail can be opened any time later; the profile shows an "Unverified" pill until then.
:::

When the profile is first created (`bootstrapUser`) Evento also sends a **Welcome to Evento 🎉** email ("Welcome to Evento, <first name>!" with **Explore events**) over SMTP, unless the **General** email switch is off or the address is at `example.com`. The verification and password-reset emails come from Firebase Authentication, not from Evento's SMTP account ([Email (SMTP) & Templates](doc:admin/email-smtp)).

![Welcome email](/docs/evento/images/email-welcome.webp "The welcome email sent after sign-up")

Errors: "This field is required.", "Please enter a valid email address.", "Password does not meet the requirements below.", "Passwords don't match." and "An account already exists with this email."

### Email: sign in

:::steps
### Enter your details
On **Sign In** with **Email** selected, enter **Email** and **Password**. **Forgot Password?** is under the password.

### Sign in
Tap **Sign In** ("Signing you in..."). Onboarded users land on Home; anyone who has not finished setup goes to profile setup.
:::

Errors: "No account found with this email." (with a **Create one** link) and the red banner "Incorrect email and password combination."

### Mobile number and code

![Mobile sign-in](/docs/evento/images/app-signin-phone.webp "The Mobile method: country code button and number field")
![Choose country](/docs/evento/images/app-country-picker.webp "Choose country with United States and India suggested")
![Verify code](/docs/evento/images/app-verify-code.webp "Check your phone with Paste code and the resend countdown")

:::steps
### Choose Mobile
On **Sign In** or **Sign Up**, tap **Mobile**. The field is labelled **Mobile number** and shows the format for the selected country (for example `555 555 0100` for the United States or `98765 43210` for India).

### Pick the country
Tap the flag and dial code to open **Choose country**. **United States** and **India** are pinned under *Suggested* together with your device's country; search by name or code under *All countries*. The default comes from the phone or browser language settings.

### Enter the number and send the code
Type the number without the country code; it is grouped as you type. Tap **Sign In** (or **Create My Account**). The app checks the length for that country ("Enter a valid United States mobile number (10 digits).") and shows "Sending your code...". "We'll text you a 6-digit code … Standard SMS rates may apply."

### Enter the code
"Check your phone" (sign-in) or "Verify your number" (sign-up) shows the masked number, for example `+1 •••••• 3434`, with **Change** to go back. Type the 6 digits, let the keyboard autofill them from the SMS, or tap **Paste code**. On Android the code is often read automatically and you are signed in straight away.

### Resend if needed
**Resend code** unlocks after 30 seconds ("Resend in 0:30").

### Finish
Tap **Sign In** or **Verify**. A new number on Sign Up shows **Phone Number Verified** → **Proceed and Create My Account**. New phone users always go through profile setup next; returning users land on Home.
:::

Phone errors are written for people, not developers: "That number doesn't look right. Check the country code and try again.", "That code isn't right. Check the SMS and try again.", "This code has expired. Tap "Resend code" to get a new one." and "SMS sign-in isn't available for this region yet. Please sign in with email." (the country is not allowed in your Firebase SMS region policy).

### Continue with Google

:::steps
### Tap Continue with Google
On the web a Google pop-up opens; on Android and iOS the Google account sheet opens. Choose an account.

### Finish
"Signing you in..." appears. A new account goes to profile setup with the name and photo from Google; an existing one goes to Home. Closing the window simply returns to the card.
:::

### Continue with Apple

**Continue with Apple** appears on iPhone, iPad and Mac. Tap it, confirm with Face ID or Touch ID, and choose whether to share or hide your e-mail. The rest works like Google. It is not shown on Android or the web unless the app was built with `APPLE_WEB=true`.

:::note Phone, Google and Apple need setup
These methods only work once you enable them in **Firebase Console → Authentication → Sign-in method** for your own project, add the Android SHA-1 and SHA-256 keys and the iOS URL scheme, and allow your countries under **Authentication → Settings → SMS region policy**. For testing, add a test number with a real area code (for example `+1 650-555-3434` with code `123456`). See [Google, Apple & Phone Sign-in](doc:app/social-login).
:::

### Demo accounts

Below the card, **Try a demo account** lists **Ava Chen** (Host) and **Leo Martinez** (Attendee). Tapping one switches to **Email**, fills in the e-mail and password and shows "Demo account filled in. Tap Sign In." It does not sign in by itself. The panel says "Password for all demo accounts: Evento@2026". It is only shown in sign-in mode. Build with `--dart-define=DEMO_LOGINS=false` to hide it in production ([Demo Logins](doc:app/demo-logins)).

### Forgot password

**Forgot Password?** opens "Forgot your password?". Enter the **Email** and tap **Reset Password**. The app shows **Check your inbox** with **Open Email App**, **Resend link** (after a cooldown) and **Back to Sign In**. Firebase sends the reset e-mail; the link opens "Set a new password" and ends with **Password Saved** and **Continue to Login**. An expired link shows **Link expired** and **Request a new link**.

## 3. What happens behind the scenes

After any sign-in the app calls the `bootstrapUser` Cloud Function, which creates or updates the `users/<uid>` profile. The router then checks the profile's `onboarded` flag:

| Profile | Where the user lands |
|---|---|
| `onboarded: false` (new account) | Profile setup at `/setup` (the router keeps sending them there until it is finished) |
| `onboarded: true` | Home (`/home`) |

## 4. Set up your profile (4 steps)

![Onboarding](/docs/evento/images/app-onboarding.webp "Setup Your Profile, step 1 of 4")

"Setup Your Profile" shows **STEP N OF 4**, **Next** (or **Finish**) and **Skip**.

| Step | Title | Fields |
|---|---|---|
| 1 | **Personal Details** | Title (Mr., Ms., Mrs., Mx., Dr.), **First Name** and **Last Name** (required), Email (with an "Unverified" pill until verified), Birthday, Gender, **Account Type** (Individual or Organization), **City/Location**, **Incognito Mode** ("When enabled, your networks can't see your location."), Phone Number and **Username** |
| 2 | **More About You** | College/University, Company, Job Title, About me, Site & Social Accounts |
| 3 | **Upload Photo** | **Choose from Library** or **Take Photo**, then **Confirm Profile Picture**; **Skip for now** to do it later |
| 4 | **Network Suggestion** | People near you with an **Add** button (sends a connection request; the button changes to "Requested") |

The username is checked live: 3–20 lowercase letters, numbers, dots or underscores, with "@name is available" or "@name is already taken". Step 1 and step 2 are saved when the user taps **Next**.

## 5. Preferences (3 screens)

After step 4 the app opens `/setup/preferences` ("PREFERENCES · 1 OF 3"). Each screen allows up to 3 picks ("You can pick up to 3. Deselect one to choose another."):

| Screen | Question | Examples |
|---|---|---|
| 1 | What's your vibe? | Explorer, Creative, Techie, Connector, Entrepreneur, Music Fan |
| 2 | Who do you want to network with? | Professionals, Business owners, Startups & innovators, Recruiters, Content creators |
| 3 | What gets you fired up? | Reading, Fitness & yoga, Video games, Music & concerts, Festivals & culture |

**Finish** saves `vibes`, `peopleTypes` and `hobbies`, sets `onboarded: true` and opens Home. **Skip** moves on without picking. The choices feed the people suggestions and AI matching and can be changed later in **Edit Profile → Preferences** ([Your Profile](doc:guide/profile)).

## 6. First visit to Home

Home may then show one-time pop-ups such as **Stay in the Loop!** (**Enable Notifications** or **Maybe Later**) and **Complete Your Profile** with a completion percentage. They are only shown to onboarded users. See [Notifications](doc:guide/notifications).

:::tip Signing out and switching
Evento keeps one signed-in account at a time. To use another account, sign out from **Settings** (**Sign Out**, then confirm) or from the Profile menu, and sign in again.
:::

## Related

- [Home & Discover Events](doc:guide/home-discover)
- [Settings, Payments & Privacy](doc:guide/settings) (change e-mail, phone, username and password, delete the account)
- [Splash & Onboarding customisation](doc:app/splash-onboarding)
