---
title: Comment to DM
description: Answer comments on your Facebook Page and Instagram posts automatically: likes, public replies, one private message, chatbot or AI agent follow-ups, limits, activity and permissions.
---

**Comment to DM** answers comments on your Facebook Page posts and Instagram posts and reels by itself. A rule can like the comment, reply under it in public and send the person **one private message**. When they answer that message, the chat opens in the [Team Inbox](doc:admin/team-inbox) and can continue with a chatbot flow or an AI agent.

Comment to DM lives under **Automations → Comment to DM** (`/automations/comments`), with the rule editor at `/automations/comments/edit`. It opens for the **Owner**, **Administrator** and **Automation manager** roles. Creating and changing rules needs a plan that includes **Comment to DM** ([Billing, Plans & Limits](doc:admin/billing)); without it the page shows *Your plan doesn't include Comment to DM* and your existing rules are kept.

![Comment to DM](/docs/omniconnect/images/platform-comment-automations.webp "Comment to DM with the connected accounts, totals and rules")

## Before you start

- A Facebook Page or Instagram account is connected as a channel in **Settings → Channels**.
- The workspace is signed in to Facebook (the card at the top of the page), and the sign-in allowed the permissions comments need.
- The server's Meta app sends webhooks for the Page ([Meta App & WhatsApp Cloud API](doc:providers/meta-app)). Facebook comments come with the Page's `feed` field, which OmniConnect subscribes for you; Instagram comments come with the linked Page.

### Permissions

| Platform | Facebook permissions needed |
|---|---|
| Facebook Page | `pages_messaging`, `pages_manage_metadata`, `pages_read_engagement`, `pages_read_user_content`, `pages_manage_engagement` |
| Instagram | `pages_manage_metadata`, `pages_read_engagement`, `instagram_basic`, `instagram_manage_messages`, `instagram_manage_comments` |

## Connected accounts

The card under the sign-in lists every connected Page and Instagram account with its state:

| State | Meaning and what to do |
|---|---|
| **Answering comments** | Ready |
| **Needs permission** | The sign-in lacks a permission. An administrator signs in to Facebook again, allows the listed permissions, then clicks **Turn comments on**. |
| **Comments off** | The channel was connected before comments were turned on for it. Click **Turn comments on** once. |
| **Last reply failed** | The last answer failed; the error is shown. Click **Check again**. |

A channel that is switched off in Settings does not answer comments. With no channel connected, the card links to **Connect a channel**.

The four cards below count **Rules switched on**, **Comments seen**, **Comments answered** and **Private messages sent**.

## Create a rule

Click **New rule**. The editor has four parts.

:::steps
### Where
*Name the rule and choose which accounts and posts it watches.* Enter a **Rule name**, for example *Price questions on the launch reel*. Choose the channel: **Facebook and Instagram** (every connected Page and account), **Facebook** (comments on Page posts) or **Instagram** (comments on posts and reels).

For Facebook or Instagram, pick the **Account** (or **Every connected account**) and the **Posts**:

- **All posts**: every post, reel and video, old and new.
- **Chosen posts**: tick posts from the account's recent posts, or **Add a post by its ID** (for an older post, a reel or the post behind a boosted ad). OmniConnect checks that the post belongs to the account. Up to 50 posts.

### When
*Answer every comment, only comments with certain words, or let AI judge what the comment is about.*

| Trigger | How it matches |
|---|---|
| **Keywords** | **Comment contains a word** or **Comment is exactly a word**. Upper and lower case don't matter. Up to 50 keywords. |
| **Any comment** | Every new comment |
| **AI intent** | Describe in **Answer comments that…** what to look for, for example *ask about the price, or want to buy*. Add **Backup keywords** if you like. |

Each AI check uses one of your plan's monthly AI replies (unless the workspace uses its own AI key). When they run out, the backup keywords decide instead; without them the comment is not matched. AI intent needs an AI provider ([AI Providers](doc:providers/ai)).

### In public
- **Like the comment**: Facebook only; Instagram doesn't allow it.
- **Reply under the comment**: write up to 10 replies. *Several answers are used in turn so Meta doesn't see the same text again and again.*

### In private
- **Send a private message**: the **Message** (up to 1,000 characters) goes to the person who commented. `{name}` is replaced by their name. *Meta allows one message until they answer.* The message appears in the inbox, and their answer opens the chat.
- **When they answer**: **Use the usual automations** (your rules and chatbots), **Start a chatbot flow** (pick the flow) or **Hand over to an AI agent** (pick an agent, or **The default AI agent**).
:::

Under **Limits**, **Answer each person once per post** and **Wait before answering the same person again (minutes)** (0 means no wait, up to 10,080) keep a person who comments often from getting the same answer again and again. **Rule is switched on** activates the rule. Click **Create rule** (or **Save**).

You can save a rule before any channel is connected; it starts answering once one is.

### Which rule answers

Only one rule answers each comment. Rules for chosen posts are tried before rules for all posts; then keyword rules, then AI intent rules, then **Any comment** rules; the oldest rule first within each group. Your own replies are never answered.

## The rule list

The **Rules** tab lists each rule with its **Posts** (*All posts* or *n chosen*), **When** (keywords, *Any comment* or the AI intent), what it **Does** (like, public reply, private message, chatbot or AI agent), **Results** (messages sent, comments and failures) and the **On** switch. Search by name or keyword, and filter by channel and status (**On**, **Paused**). The row menu offers **Edit** and **Delete**; a deleted rule's activity stays in the list.

## Activity

The **Activity** tab shows each comment, the rule that matched and the result:

| Result | Meaning |
|---|---|
| **Answered** | Every action worked |
| **Partly answered** | Some actions failed (the failed one shows its error) |
| **Failed** | Every action failed |
| **No rule matched** | No rule fits the comment (a note tells why, for example AI is not set up) |
| **Skipped** | The person was already answered on this post, or a short while ago |

Each row lists the like, public reply and private message results and the follow-up state: *Follow-up starts when they answer*, *Follow-up started* or *Follow-up could not start*. **Open chat** opens the conversation in the inbox. Activity is kept for 90 days.

## Related

:::cards
- [AI Agents](doc:admin/ai-agents) The agents a rule can hand over to.
- [Chatbots & Chatbot Builder](doc:admin/chatbots) Flows that continue the chat.
- [Social Posts](doc:admin/social-posts) Publish the posts people comment on.
- [Team Inbox](doc:admin/team-inbox) Where the private chats land.
:::
