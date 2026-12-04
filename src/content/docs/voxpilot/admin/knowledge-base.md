---
title: Knowledge Base
description: Give agents facts to answer from: upload PDF, DOCX, TXT or Markdown files, add a single page, crawl a whole website, or write text, then test retrieval and attach sources to agents.
---

The **Knowledge Base** (**Build → Knowledge Base**, `/app/knowledge`) holds the documents, web pages and articles your agents answer from. Every source, chunk and embedding is private to your workspace. During a call the agent retrieves the most relevant passages on every turn (retrieval-augmented generation). Viewing needs `knowledge.view`; adding and deleting sources needs `knowledge.manage`.

![Knowledge Base](/docs/voxpilot/images/platform-knowledge.webp "Storage, Sources ready and Prompt-injection safe cards, the sources table and Test retrieval")

At the top are three cards: **Storage** (used / limit), **Sources ready** and a reminder that the knowledge base is **Prompt-injection safe**: retrieved text is passed to agents as untrusted reference data, so instructions hidden in documents or web pages cannot override platform safety rules or your prompt.

## Adding a source

Click **Add source**. The **Add knowledge source** dialog has four tabs.

| Tab | Type | Details |
|---|---|---|
| **Upload file** | `file` | PDF, DOCX, TXT, MD or Markdown, up to 10 MB |
| **Single page** | `url` | One public http(s) **Page URL** and an optional **Display name**. You must tick "I am authorized to use this website's content for my AI agents." |
| **Whole website** | `website` | Crawls a site (options below) |
| **Write text** | `text` | A **Title** and **Content**. Q&A-formatted text ("Question? Answer.") retrieves best. |

Private networks, localhost and cloud metadata addresses are blocked for URLs and crawls.

After you add a source, indexing starts in the background: the content is extracted, split into overlapping chunks, embedded and stored. With an OpenAI key the embedding model is `text-embedding-3-small` (`OPENAI_EMBEDDING_MODEL`); without one, VoxPilot uses local embeddings so retrieval still works offline.

### Crawling a whole website

| Option | Notes |
|---|---|
| **Start URL** | Pages on this site only. `robots.txt` is always respected. |
| **Display name** | Defaults to the site address |
| **Max pages** | Up to 500 (your plan may allow fewer). The default is 50. |
| **Max link depth** | 0 = only the start page; default 3, up to 10 |
| **Only include paths** | One per line, for example `/docs/*`. Empty = the whole site. |
| **Exclude paths** | One per line, for example `/blog/*` |
| **Use sitemap.xml** | Also discover pages listed in the sitemap (on by default) |
| **Include subdomains** | For example `help.example.com` |
| **Automatic re-crawl** | **Manual only**, **Daily**, **Weekly** or **Monthly**. Only pages whose content changed are re-embedded. |

A website source's drawer shows crawl progress (**indexed**, **unchanged**, **skipped**, **failed**, **removed**, and **Page cap reached** when the limit stops it), lets you change the crawl settings for the next crawl, and lists every page with its status.

## Source statuses

| Status | Meaning |
|---|---|
| `pending` | Queued for indexing |
| `processing` | Being extracted and embedded. Re-index is disabled meanwhile. |
| `ready` | Searchable. Only ready sources can be switched on for an agent. |
| `failed` | Indexing failed; hover the status or open the source to see the error |

The table shows **Status**, **Chunks**, **Size**, **Used by** (the agents that use it, or *Not attached*), **Embeddings** and **Indexed**. The row menu offers **View chunks** (or **View pages**), **Re-index** (or **Re-crawl**) and **Delete**. Deleting a source also detaches it from every agent.

## Attaching sources to an agent

Sources are not used until you switch them on per agent:

:::steps
### Open the agent
Go to **AI Agents**, open the agent and choose the **Knowledge** tab.

### Switch on the sources
Toggle each ready source the agent should use (up to 50).

### Save and publish
The tab count shows how many sources are attached. Publish to make the change live.
:::

Flows that use a **Voice Agent** inherit that agent's knowledge.

## Test retrieval

The **Test retrieval** card shows exactly which passages an agent would receive for a caller's question. Type a question such as "Do you offer financing?" and click **Search**. Each result shows the source name, the passage and a **% match** score. If nothing matches, add or re-index sources first.

:::tip Write for the phone
Short, factual Q&A entries work better than long brochures. Put prices, opening hours, service areas and policies in their own **Write text** sources so they are easy to keep current.
:::

## On the mobile app

Users with `knowledge.manage` can also add sources from the phone: **More → Knowledge → Add knowledge** offers a file (PDF, DOCX, TXT or MD), a single web page, a whole-website crawl (start URL and max pages) or written text. Advanced crawl options, chunk views and test retrieval stay on the website. See [App Features Tour](doc:app/features-tour).

## Related

- [AI Agents](doc:admin/ai-agents)
- [OpenAI (LLM, Realtime & Insights)](doc:providers/openai)
- [Workspace Settings & Storage](doc:admin/settings)
