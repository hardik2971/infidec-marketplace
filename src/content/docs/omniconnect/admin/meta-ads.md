---
title: Meta Ads
description: Create and run Facebook and Instagram ads from OmniConnect: ad accounts, the five-step builder, goals, budgets, targeting, Instant Forms, results and what Meta charges.
---

**Meta ads** lets you create and watch Facebook and Instagram ads without leaving OmniConnect. The most common goal is an ad with a button that opens a WhatsApp chat with you, but you can also aim for Messenger or Instagram chats, website visits, sales, leads with a form, or reach. Campaigns you make in Meta Ads Manager show up here too.

Meta ads live under **Campaigns → Meta ads** (`/campaigns/ads`), with the builder at `/campaigns/ads/new` and a campaign page at `/campaigns/ads/details?id=…`.

![Meta ads](/docs/omniconnect/images/platform-ads.webp "The Meta ads page with campaigns, figures and the on/off switches")

## Who can do what

Ads cost money, so the roles are split:

| Role | Can do |
|---|---|
| **Owner**, **Administrator** | Everything: sign in to Facebook, add ad accounts, create campaigns, switch campaigns, ad sets and ads on and off, delete campaigns, create Instant Forms |
| **Broadcast manager** | Look only: the lists, figures and results. *Ads cost money, so other roles can only look at them.* |

Creating campaigns and adding ad accounts also need a plan that includes **Meta ads** ([Billing, Plans & Limits](doc:admin/billing)).

## Before you start

- The server has a Meta app with Facebook Login set up ([Meta App & WhatsApp Cloud API](doc:providers/meta-app)). Without it the sign-in card says *Facebook isn't set up on this server yet. Ask your administrator to add the Meta app.*
- You have a Facebook Page, and a Meta ad account with a payment method in Meta Business settings.
- The person who signs in with Facebook has access to that ad account and Page.

### Sign in with Facebook

One Facebook sign-in per workspace is shared by Messenger, Instagram, Meta ads, social posts and Comment to DM. On the Meta ads page the card appears until the sign-in works (it is always available in **Settings → Channels**). Click **Sign in with Facebook**, allow the Pages and permissions Facebook asks for, and you come back signed in.

The card then shows *Signed in to Facebook as name* and when to **Sign in again**. **Disconnect** stops ads and social posts in OmniConnect; connected Messenger and Instagram chats keep working.

:::note Permissions per goal
Every goal needs the ad permissions Facebook asks for at sign-in. Leads with a form also need lead access. When one is missing, the builder says *Sign in to Facebook again and allow: … Without it Meta refuses this kind of campaign.*
:::

### Add an ad account

:::steps
### Open the list
Click **Add an ad account** (first time) or **Ad accounts** in the toolbar. *Choose the accounts to show in this workspace. Nothing changes at Meta.*

### Add the account
Every ad account the signed-in person can open is listed with its business name, currency and ID. Click **Add** next to each one you want.

### Choose the first one
With several accounts, click **Show first** on the one to open by default. **Remove** takes an account out of this workspace only; *the ads go on at Meta.*
:::

If the list is empty, the person who signed in can't open any ad account. Give them access in Meta Business settings, then sign in again.

## The Meta ads page

The toolbar has the **Ad account** picker (when you have more than one), the period (**Last 7 days**, **Last 30 days**, **Last 90 days**), a refresh button and **Ad accounts**. Figures come from Meta and are up to 5 minutes old; the refresh button gets the newest ones.

Four tabs:

| Tab | Shows |
|---|---|
| **Campaigns** | Every campaign of the account: **Campaign** (with its number of ad sets), **Status**, **Objective**, **Budget**, the figures and the **On** switch. Your saved **Drafts** are listed above. Click a row to open the campaign. |
| **Ad sets** | Every ad set across campaigns, with its campaign, status, budget (or *Set on the campaign*), figures and **On** switch |
| **Ads** | Every ad with its picture, campaign and ad set, status, figures and **On** switch |
| **Results** | Totals, charts and the path from ad to order, see [Results](#results) |

Each tab has a search box and a status filter. The figure columns are **Spent**, **Chats**, **Per chat** (cost per chat started), **Clicks** and **CTR**.

### Statuses

| Status | Meaning |
|---|---|
| Running | Meta is showing it |
| Off | Switched off (paused) |
| Campaign is off / Ad set is off | The level above is switched off |
| Being prepared | Meta is processing it |
| In review | Meta is reviewing the ad |
| Approved | Approved by Meta |
| Not approved | Meta rejected the ad |
| Has a problem | Meta reports an issue |
| Payment details needed | The ad account needs a payment method |
| Archived | Archived at Meta |

### Switch on and off

Owners and administrators see an **On** switch on every campaign, ad set and ad. Switching on asks first, because *Meta starts showing it and charges your ad account*, with the budget when there is one. Switching off pauses it at Meta.

## Create an ad campaign

Click **New ad campaign**. *A campaign on Facebook and Instagram. Everything starts switched off.* The builder has five steps (**Goal**, **Budget**, **Ad sets**, **Ads**, **Review**) and a live preview of the ad. **Save as draft** keeps your work in OmniConnect only (*Draft saved. Nothing was sent to Meta.*); continue a draft later with **Go on** in the **Drafts** list.

:::steps
### Goal
*What Meta should get you. It decides who sees the ads and what the button does.* Fill in **Campaign name** (*Only you see this.*), the **Ad account** and the **Facebook Page** (*The ads run in its name.*), then pick a goal (see [Goals](#goals)).

Answer **Is this campaign about one of these?**: **None of these**, **Housing**, **Jobs**, **Loans, credit, insurance or other financial products** or **Politics, elections or social issues**. *Meta has strict rules for these topics and can close accounts that hide them.*

For **Sales on your website** choose a **Pixel** and what to **Count as a result**. For **Leads with a form** choose an **Instant form** (see [Instant Forms](#instant-forms-for-lead-ads)).

### Budget
*Meta charges your ad account directly. Nothing is spent while the campaign is off.*

- **One budget for the campaign**: *Meta moves money to the ad sets that do best.*
- **A budget for each ad set**: *Each ad set spends what you give it.* You set the amount on each ad set in the next step.

**Spend**: **Per day**, or **In total, until the end date** (a total budget needs an end date). The minimum amount is 0.5 in the ad account's currency.

**Bidding**: **Lowest cost**, or **Cost cap** with the cost per result to aim for.

**Start on** (optional; *without a date it starts when you switch it on*) and **Stop on**.

### Ad sets
*Who sees the ads of this set.* Each ad set has a name, **Countries**, **Age** (18 to 65+), **Gender** and, when the budget is per ad set, its own amount. More targeting is described in [Targeting](#targeting). **Add an ad set** adds another (up to 10); the copy button duplicates one.

**Estimated daily results** asks Meta how many people the ad set can reach: **Audience size**, **People reached a day** and **Results a day**. *An estimate from Meta, not a promise.*

### Ads
Each ad set holds up to 10 ads. *Meta shows the ones that work best more often.* For each ad:

| Field | Notes |
|---|---|
| **Ad name** | Optional. Only you see this. |
| **Picture or video** | JPG or PNG up to 8 MB, or MP4 or MOV up to 100 MB |
| **Cover picture** | Videos only, optional. Without one, Meta's own still from the video is used. |
| **Text** | The main text, up to 2,000 characters |
| **Headline** | Up to 100 characters |
| **Description** | Optional, up to 255 characters |
| **Button** | The buttons allowed by the goal |
| **Web address** | Required for website visits and sales, optional for reach, not used by chat and lead goals |
| **Tracking tags** | Optional, added to the web address for your analytics, for example `utm_source=facebook`. No spaces or `#`. |

### Review
*This is what is made in your ad account, switched off.* Check the campaign, goal, Page, ad account, budget, bidding and run dates, then click **Create campaign**. *Campaign created. It is switched off until you turn it on.*
:::

:::warning Nothing runs until you switch it on
After you create it, look it over in the list and switch it on yourself. Meta reviews every ad first, usually within a day.
:::

### Goals

| Goal | What it does | Buttons |
|---|---|---|
| **Chats on WhatsApp** | *A button that opens a WhatsApp chat with you.* | Send WhatsApp message |
| **Chats on Messenger** | Opens a Messenger chat with your Page | Send message |
| **Instagram messages** | Opens an Instagram chat with your account. The Page needs a linked Instagram professional account. | Send Instagram message |
| **Website visits** | *People who tap go to your website or shop.* | Learn more, Shop now, Sign up, Book now, Contact us, Get offer, Order now, Subscribe, Download |
| **Leads with a form** | *People leave their details in a form without leaving Facebook or Instagram.* | Sign up, Apply now, Get quote, Learn more, Subscribe, Download |
| **Sales on your website** | *Meta shows the ad to people likely to buy, measured by your pixel.* Count as a result: Purchase, Add to cart, Start checkout, Lead, Sign-up or Page view | Shop now, Buy now, Order now, Get offer, Learn more, Sign up, Book now |
| **Reach** | *Shown to as many people as possible in the audience.* | Learn more, Shop now, Contact us, Sign up, Book now |

Chats started from an ad arrive in the [Team Inbox](doc:admin/team-inbox) like any other chat.

### Targeting

| Option | How it works |
|---|---|
| **Countries** | Up to 25 countries |
| **Cities and regions** | Search a city or region; a city can have a distance around it (17 to 80 km). *A country that has a chosen city or region in it is left out, so the ads stay in that place.* |
| **Interests** | *People interested in any of these. Leave empty to reach everyone in the places above.* Up to 50. |
| **Saved audience** | *One you saved in Meta Ads Manager. It decides places, ages, gender and interests.* |
| **Custom audiences** | Add audiences from the ad account to include, or to leave out (up to 20 each) |
| **Placements** | **Automatic** (*Meta shows the ads where they do best (Advantage+ placements). Recommended.*) or **Choose placements** |

The placements you can choose by hand are Facebook feed, Facebook Stories, Facebook Reels, Instagram feed, Instagram Stories, Instagram Reels and WhatsApp Status. Some rules apply:

- **Instagram messages** can only use the Instagram placements, and **Chats on Messenger** cannot use WhatsApp Status.
- WhatsApp Status runs only together with Instagram Stories, and is not offered for a campaign with a special topic (housing, jobs, finance or politics).
- Facebook Stories need Facebook feed or Instagram Stories as well.

### Instant Forms for lead ads

For **Leads with a form**, pick an existing form of the Page, or create one with **New instant form**: *Made on your Facebook Page. People see your questions with their details already filled in.*

| Field | Notes |
|---|---|
| **Form name** | Only you see it |
| **Questions** | Up to 7 of: Full name, Email, Phone number, City, Company, Job title, Postcode |
| **Privacy policy link** | Required, *Meta shows it on every form* |
| **Link text** | Optional text for the privacy link |
| **Website after sending** | Optional. A button on the thank-you screen. |

Leads people leave in the form come into **Contacts → Ad leads**. New leads are checked every 30 minutes by the `ads:sync-leads` command; **Get leads now** fetches them at once. See [Leads](doc:admin/leads).

## Campaign details

Click a campaign to open its page. The header shows the ad account, budget and creation date, the status and, for owners and administrators, the **On** switch and **Delete**. Pick the period on the right.

Each ad set is a card with its budget, countries and ages, status, **On** switch and figures (**Spent**, **Chats**, **Per chat**, **Clicks**, **People reached**), followed by its ads with picture, text, status, switch and figures.

**Delete** removes the campaign at Meta too, with its ad sets and ads. This can't be undone.

## Results

The **Results** tab sums up the ad account for the chosen period:

- Cards for **Spent**, **Chats started** (with the cost of each), **Clicks** (with the share of views) and **People reached**.
- Charts by day: **Spending**, **Clicks and reach** or **Cost per chat**, and **Chats by day**.
- **From ad to order**: **Clicked an ad**, **Started a chat**, **Different people** and **Placed an order**. *Clicks come from Meta. The other steps are counted from your own chats and orders, so they can differ from Meta's figures.*

## What it costs

Meta charges your ad account directly, with the payment method you set up in Meta. OmniConnect adds no fee and never holds your ad money. Nothing is spent while a campaign is off. See [Third-Party Service Costs](doc:admin/third-party-costs).

For developers: the Marketing API version is set with `META_ADS_VERSION` in `.env` (default `v27.0`).

## Related

:::cards
- [Leads](doc:admin/leads) Leads from Instant Forms and ads.
- [Social Posts](doc:admin/social-posts) Post on your Pages and Instagram accounts.
- [Comment to DM](doc:admin/comment-automations) Answer comments on your posts.
- [Meta App & WhatsApp Cloud API](doc:providers/meta-app) The app behind the Facebook sign-in.
:::
