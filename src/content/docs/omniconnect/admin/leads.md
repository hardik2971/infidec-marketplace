---
title: Leads
description: The Ad leads list: people who messaged you from a click-to-WhatsApp ad or post, and people who filled in a Meta Instant Form, with search, dates, export and the regular lead check.
---

**Ad leads** (`/contacts/leads`, sidebar **Engage → Contacts → Ad leads**) lists *people who messaged you after tapping a Facebook or Instagram ad or post with a WhatsApp button, or filled in the form of a lead ad.* It tells you which ad brought each person in, and links straight to their contact and their chat.

The page opens for the **Owner**, **Administrator**, **Contact manager** and **Operator** roles. It is also a tab of the Contacts page.

![Ad leads](/docs/omniconnect/images/platform-leads.webp "The Ad leads list with the ad, the source badge and the answers from an Instant Form")

## Where leads come from

| Source | Badge | How it arrives |
|---|---|---|
| Click-to-WhatsApp **ad** | **Ad** | A customer taps the WhatsApp button on your Facebook or Instagram ad and sends a message. Meta adds the ad's details to that first message. |
| Facebook or Instagram **post** | **Post** | The same, from a post with a WhatsApp button |
| Meta **Instant Form** | **Form** | Someone fills in the form of a lead ad. OmniConnect reads their answers from Meta. |

Ad and post leads come with the message, so they need nothing extra. They are recorded once per message, and the person is already a contact with a chat in the [Team Inbox](doc:admin/team-inbox).

## The leads list

| Column | Contents |
|---|---|
| **Contact** | The name (a link to the contact page when the lead is a contact), the phone number and, for forms, the e-mail |
| **Ad** | The ad headline (or the form name), a link to the ad when Meta sent one, the ad text and, for forms, the other answers (for example *city: Pune · company name: Example Ltd*) |
| **Source** | **Ad**, **Post** or **Form**, and the ad ID |
| **Date** | When the person tapped the ad or sent the form |
| Chat | Opens the conversation in the inbox, when there is one |

The newest leads are at the top.

### Search, dates and export

- **Search name, number or ad** looks in the contact's name and number, the ad headline, the ad ID and, for form leads, the name and e-mail the person gave.
- The date filter keeps leads between two dates, counted in the workspace timezone.
- **Export** downloads `ad-leads.csv` of the current search and dates, up to 10,000 rows, with the columns **Name**, **Phone**, **Ad**, **Source**, **Ad ID**, **Link** and **Date**.

When phone-number masking is on for the workspace, roles other than Owner and Administrator see masked numbers, and the e-mail and form answers are hidden from them. See [Team Inbox](doc:admin/team-inbox).

## Instant Form leads

An Instant Form is the form of a Meta lead ad: people see your questions with their details already filled in. OmniConnect collects leads from every form you use for a **Leads with a form** campaign made in OmniConnect.

:::steps
### Create the ad
In **Campaigns → Meta ads**, start a new campaign with the goal **Leads with a form** (*People leave their details in a form without leaving Facebook or Instagram.*) and choose your Facebook Page. See [Meta Ads](doc:admin/meta-ads).

### Choose or make a form
Under **Instant form**, pick one of the Page's forms (the number in brackets is its lead count), or click **New form**. *Leads people leave in it come into Contacts, Ad leads.*

### Publish
When the campaign is created, the form's leads start coming into **Ad leads**.
:::

### Make a new form

**New form** opens **New instant form**. *Made on your Facebook Page.*

| Field | Notes |
|---|---|
| **Form name** | Required. *Only you see this.* |
| **Questions** | Tick any of **Full name**, **Email**, **Phone number**, **City**, **Postcode**, **Company** and **Job title**. The first three are ticked by default. |
| **Privacy policy link** | Required, an `https://` link. *Meta shows it on every form.* |
| **Link text** | Optional text for the privacy link |
| **Website after sending** | Optional. *A button on the thank-you screen.* |

Click **Create form**. The form is created on your Page and chosen for the ad.

### How form leads arrive

- **At once**: when a form starts bringing leads in, OmniConnect asks the Page to send new leads straight away (the Page `leadgen` webhook).
- **Every 30 minutes**: the `ads:sync-leads` command checks every form in use for new leads, as a backstop. It runs from the scheduler, so the cron line must be running ([Queue, Scheduler & Realtime](doc:installation/queue-scheduler-realtime)).
- **Now**: in the ad builder, **Get leads now** next to the chosen form checks that form straight away and says how many new leads it found.

When the at-once route is not set up, the builder says *New leads are checked every 30 minutes. Allow lead access when you sign in to Facebook to get them at once.*

Each lead is stored once, however it arrives. A form used for the first time also brings in its older leads, without notifications.

### What happens to a form lead

- When the person gave a **phone number**, OmniConnect finds the contact with that number or creates one with the source `meta_lead_form`. A new contact has **campaigns turned off**, because filling in a form is not consent to marketing messages. An existing contact is not changed, except that their e-mail is added when they had none.
- Without a phone number, the lead is listed with the name and e-mail only.
- Owners, administrators, contact managers and operators get a notification: **New lead from** followed by the form name (or **n new leads from** the form name). Clicking it opens **Ad leads**. See [Notifications](doc:admin/notifications).

:::note Facebook permissions
Reading leads uses the Page's own access. A leads campaign needs the Facebook sign-in to allow `pages_manage_ads`, `leads_retrieval` and `pages_manage_metadata`. When something is missing, the ad builder shows *Sign in to Facebook again and allow: …* with a **Sign in again** button. Meta app setup is in [Meta App & WhatsApp Cloud API](doc:providers/meta-app).
:::

:::tip Reply quickly
A form lead with a phone number is a contact, but it is not a chat yet. To message them on WhatsApp first, use an approved template ([Message Templates](doc:admin/message-templates)). Add a deal for them in [Sales Pipelines & Deals](doc:admin/pipelines) to follow the sale.
:::

## Website lead forms

The **Contact sales** and **Book a demo** forms of the Marketing Website are different: they do not go into **Ad leads** or the platform. They are written to the website's log or sent to a webhook you choose. See [Lead Forms & Spam Protection](doc:web/lead-forms).

## Related

:::cards
- [Meta Ads](doc:admin/meta-ads) Create the ads that bring leads in.
- [Contacts](doc:admin/contacts) Where every lead with a number ends up.
- [Sales Pipelines & Deals](doc:admin/pipelines) Turn leads into deals.
- [Lead Forms & Spam Protection](doc:web/lead-forms) The website's own forms.
:::
