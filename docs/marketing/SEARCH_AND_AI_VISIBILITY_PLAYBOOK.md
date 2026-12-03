# PennyPlan: Search and AI Visibility Playbook (SEO, AEO, GEO, AIO)

*Written 3 Dec 2026. Owner: founder. Review monthly.*

## 1. The short version

PennyPlan's goal is to be the answer when a Nigerian asks Google, ChatGPT, Gemini, Perplexity or a friend on WhatsApp **"how do I track where my money goes?"** We will win that with three things:

1. **Own the problems the big fintechs ignore.** Kuda, PiggyVest, Moniepoint and nairaCompare already rank for "budgeting tips Nigeria". Nobody owns *irregular income, daily earnings, ajo/esusu records, cash and POS spending, loan-app debt payoff, or Pidgin and WhatsApp logging*. These are the topics we build on, and the four guides already published cover them.
2. **Be the easiest source for an AI to quote.** Every public page gets a short, direct answer at the top, dated facts, worked naira examples and structured data. AI assistants pick their sources this way.
3. **Exist everywhere an AI looks for proof.** That means listicles ("best budget apps in Nigeria"), Nairaland, Reddit, YouTube, LinkedIn, Wikidata and app directories. An assistant recommends a brand it sees mentioned in many independent places, not only on the brand's own site.

The technical base is already strong (§4). The work from here is mostly **content and mentions**, done steadily every week.

---

## 2. The four disciplines, in plain terms

| | What it is | Where people see it | What it needs from us |
| --- | --- | --- | --- |
| **SEO** (search engine optimisation) | Ranking in the normal blue links | Google, Bing | Pages that match what people type, fast pages, links from other sites |
| **AEO** (answer engine optimisation) | Being the direct answer | Featured snippets, "People also ask", voice assistants | A 40–60 word answer right under each question heading, plus FAQ and how-to formats |
| **GEO** (generative engine optimisation) | Being cited or named in AI chat answers | ChatGPT, Perplexity, Gemini, Claude, Copilot, Meta AI on WhatsApp | Clear brand facts, quotable statistics, mentions on trusted third-party sites, crawler access |
| **AIO** (AI Overview optimisation) | Being one of the sources in Google's AI summary | Google AI Overviews and AI Mode | Strong SEO plus AEO formatting. AI Overviews mostly draw from pages already ranking in the top 10 |

They overlap. One well-built guide serves all four. Other channels we cover too: **ASO** (app store optimisation, once the Play Store app ships), **community and social search** (TikTok, YouTube, Nairaland, which young Nigerians use as search engines) and **WhatsApp distribution**.

---

## 3. Market research

### 3.1 Who we are talking to

The PRD and the foundational research (`docs/compass_artifact_…md`) describe the audience. In short: 26% of Nigerian adults are financially literate, 78% could not raise ₦75,000 in a week, and money is spread across banks, wallets, cash, POS agents and ajo groups.

| Persona | Situation | What they type or ask | Best entry page |
| --- | --- | --- | --- |
| **Daily earner** (trader, keke/okada rider, artisan, POS agent) | Paid daily, income swings | "how to save money as a trader", "how to manage daily sales money" | Guide: budget on a daily income |
| **Salary earner who runs out by week 3** | ₦70k–₦400k monthly, rent and black tax | "how to budget my salary", "money finishes before month end" | Guide: stop running out of money before month end |
| **Ajo/esusu member** | Contributes weekly, keeps it in a notebook | "how to track ajo contributions", "esusu record book" | Guide: track ajo/esusu |
| **Borrower** | Owes a loan app, friends or an overdraft | "how to pay off loan app debt", "loan app harassment what to do" | Guide: track and pay off debt |
| **Student or NYSC corps member** | Fixed small allowance | "how to budget NYSC allowance", "student budget Nigeria" | *New guide needed* |
| **Organisation buyer** (cooperative, employer, MFB) | Wants member financial wellness | "financial wellness program Nigeria", "cooperative member savings record" | *New B2B page needed* |

### 3.2 Who we compete with in search

These are **search** competitors: who currently takes the clicks and citations we want. They are not necessarily product competitors.

| Competitor | What they rank for | Weakness we use |
| --- | --- | --- |
| **Kuda blog** ("Simple budgeting tips for Nigerians in 2026") | Generic budgeting tips | Kuda-account-only budgeting. Nothing on cash, ajo or irregular income |
| **Moniepoint blog** ("realistic budget that works in Nigeria") | Salary budgeting methods | Written for business and salary users, not daily earners |
| **nairaCompare** (2026 budget app ranking, salary-earner guide) | "best budget app Nigeria" listicles | **They don't list PennyPlan. This is a top outreach target** |
| **Nairametrics / TechCabal / Techpoint** | App roundups and fintech news | Old budgeting-app lists (2020–21) are ready for a refresh pitch |
| **Wallet by BudgetBakers, Money Tracker, Toshl** | App-store searches | Foreign. No Pidgin, ajo or WhatsApp |
| **Tally AI** (WhatsApp, voice, Pidgin/Yoruba/Hausa/Igbo) | Press coverage (Guardian NG) | **The closest direct rival.** Differentiate on non-custodial trust, offline use, debts and ajo |
| **Xara** (WhatsApp banking bot, Pidgin) | TechCabal review | It is a banking product that moves money. Our "we never touch your money" is the contrast |
| **Ajo apps** (ThriftVault, Thrifto, AjoMoney, Alajo) | "ajo app", "esusu app" | They **hold** money. We only record it, which is safer for people already in a physical ajo |
| **Spreadsheet sellers** (Selar ₦/$ templates, FinancialAha) | "budget template Nigeria" | A free tool or template from us beats a paid download |

### 3.3 Our position (one sentence for every page, profile and pitch)

> **PennyPlan is a free money diary app for Nigerians: log spending by typing, speaking Pidgin, forwarding bank alerts or on WhatsApp, across bank, cash and ajo. It works offline and never touches your money.**

AI assistants repeat what they read consistently. Use the same sentence, word for word, in every bio, directory listing and press note.

---

## 4. Technical foundation: audit (3 Dec 2026)

### Already in place and working (checked on the live site)
- `pennyplan.com.ng` 308-redirects to `www.pennyplan.com.ng`. Canonical, sitemap and Open Graph all use `www`, so there is no duplicate content.
- `robots.txt` keeps `/app`, `/api`, `/w/`, sign-in and unsubscribe out of search, with a backup `X-Robots-Tag: noindex` header.
- `sitemap.xml`, a title template, meta descriptions and canonicals on every public page.
- JSON-LD: WebSite, Organization and app on the home page; FAQPage on `/faq`; Article on each guide.
- "Penny Plan" (with a space) set as an alternate name, so both spellings resolve to us.
- Pages render on the server, so crawlers see the full text. Open Graph and Twitter preview images are set.

### Added in this change
| Change | File | Why |
| --- | --- | --- |
| `/llms.txt` and `/llms-full.txt`, built from the guides and FAQ | `lib/llms.ts`, `app/llms*.txt/route.ts` | A plain-text brand fact sheet and full content for AI assistants. It cannot drift from the site because it uses the same data |
| AI crawlers named explicitly in robots (OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot, Google-Extended, Applebot-Extended, Bingbot and others) | `app/robots.ts` | Makes "AI may read our public pages" an explicit decision, with a test so nobody blocks them by accident |
| Removed the `Host:` line | `app/robots.ts` | Non-standard (Yandex only) |
| Guide URLs come from `GUIDES` automatically | `lib/site.ts` | A new guide can never be left out of the sitemap or llms.txt |
| `lastModified` on guides in the sitemap, an `updated` field on guides, OG `modifiedTime` | `app/sitemap.ts`, `lib/guides.ts` | Freshness signals. AI Overviews and Perplexity favour recently updated pages |
| BreadcrumbList on guides | `app/(site)/guides/[slug]/page.tsx` | Breadcrumb trail in results, and a clearer site structure |
| Richer Organization (contact, area served, `sameAs` slot) and WebApplication (feature list, free) | `app/(site)/page.tsx`, `lib/site.ts` | Entity clarity: how Google's Knowledge Graph and LLMs decide "what PennyPlan is" |

### Still to do (technical)
1. **Google Search Console and Bing Webmaster Tools.** Verify `www.pennyplan.com.ng` in both and submit the sitemap. **Bing matters for AI:** ChatGPT search and Copilot draw heavily on Bing's index. *(Owner, 30 min.)*
2. **IndexNow.** Pings Bing, Yandex and others the moment a guide is published or updated. A small route plus a key file.
3. **Fill `SOCIAL_PROFILES`** in `lib/site.ts` once the accounts exist (§7).
4. **Page speed of the marketing pages.** The public layout is `force-dynamic` (needed for the CSP nonce), so the CDN does not cache the home page. Measure TTFB and LCP from Lagos on PageSpeed Insights. If LCP on mobile is over 2.5 s, consider a hash-based CSP for the public pages so they can be served statically.
5. **A share image per guide** (`opengraph-image.tsx` in the guide route): a title on a branded background. These get shared on WhatsApp more than anything else.
6. **Visible "Last updated" date and author line on guides.** Experience and trust signals (E-E-A-T). This matters especially because money topics are "Your Money or Your Life" (YMYL) content, which Google checks more strictly.
7. **Language pages with `hreflang`** once Pidgin, Hausa, Yoruba and Igbo copy is reviewed (see language-system status). Searches in Hausa and Yoruba face almost no competition.

---

## 5. Keyword and question map

**Honesty note:** the volumes below are *relative priority estimates*, not measured numbers. Before writing each page, check real volume in Google Keyword Planner (free with a Google Ads account, set to Nigeria) or Search Console. After 8–12 weeks, Search Console's own query data replaces guesswork.

Intent key: **I** = informational, **C** = commercial (comparing apps), **N** = navigational (brand).

### Cluster A: brand and category (home, FAQ)
| Query | Intent | Priority | Page |
| --- | --- | --- | --- |
| pennyplan / penny plan / pennyplan app | N | Must win | Home |
| budget app Nigeria, best budgeting app in Nigeria 2026 | C | High | Home + *new* "Best budget apps in Nigeria (honest comparison)" |
| expense tracker app Nigeria, spending tracker naira | C | High | Home |
| money management app for Nigerians | C | Medium | Home |
| free budget app no bank login | C | Medium | Home / FAQ |

### Cluster B: irregular and daily income (our strongest moat)
| Query | Intent | Page |
| --- | --- | --- |
| how to budget irregular income Nigeria | I | ✅ budget-on-a-daily-income |
| how to manage money as a trader / market woman | I | *new* |
| how to save money from daily sales | I | *new* |
| how to manage money as a keke / okada / Bolt driver | I | *new* |
| POS business daily record keeping | I | *new* (records, never moving money) |

### Cluster C: salary and month end
| Query | Intent | Page |
| --- | --- | --- |
| how to budget my salary in Nigeria / ₦100k / ₦200k / ₦300k salary | I | *new* series "How to budget a ₦X salary" (one page per band, with a worked table) |
| money finishes before month end | I | ✅ stop-running-out-of-money… |
| 50/30/20 rule Nigeria, does it work here | I | *new* |
| black tax how to manage family requests | I | *new* (high emotion, high shares) |
| how to budget NYSC allowance | I | *new* |
| student budget Nigeria | I | *new* |

### Cluster D: ajo, esusu, adashe, cooperative
| Query | Intent | Page |
| --- | --- | --- |
| how to track ajo / esusu contributions | I | ✅ track-ajo-esusu |
| what is ajo / esusu / adashe / osusu | I | *new* glossary entries |
| ajo record book / esusu record template | I | *new* free printable/template + app |
| is ajo safe, how to avoid ajo scam | I | *new* (trust topic, never advise *holding* money) |
| cooperative member records app | C | *new* B2B page |

### Cluster E: debt and loan apps
| Query | Intent | Page |
| --- | --- | --- |
| how to pay off debt Nigeria | I | ✅ track-and-pay-off-debt |
| how to get out of loan app debt | I | *new*. Pairs with FCCPC rules (harassment ban, registered lenders list). Cite official sources, say we are not debt advice |
| loan app harassment what to do / FCCPC complaint | I | *new*, same page or a sister page |
| snowball vs avalanche method Nigeria | I | *new* |

### Cluster F: tools (people search for calculators, and AI cites them)
| Query | Page |
| --- | --- |
| budget calculator naira / salary budget calculator | *new tool* `/tools/budget-calculator` |
| daily budget calculator / how much can I spend per day | *new tool*. Uses the same "floor ÷ days" maths as the guide |
| debt payoff calculator naira | *new tool* |

Small, fast, server-rendered tools with an answer paragraph above them. These earn links and AI citations more easily than articles.

### Cluster G: WhatsApp, voice, language
| Query | Page |
| --- | --- |
| track expenses on WhatsApp | *new* dedicated page (WhatsApp is a headline feature) |
| budget app in Pidgin / Hausa / Yoruba / Igbo | *new* language landing pages, after native review |
| bank alert expense tracker | *new* feature page |

---

## 6. How every public page must be written (AEO, GEO and AIO rules)

These go into the guide template so every writer follows them.

1. **The question is the heading, and the answer comes first.** Under every H2 that is a question, the first 40–60 words answer it completely in plain language. Detail follows. This is what snippets, AI Overviews and chatbots lift.
2. **One worked naira example per guide.** For example: "Chidi earns between ₦6,000 and ₦15,000 a day…" Specific numbers are what AI quotes, and generic advice is what it skips.
3. **One original fact per page where possible.** The founder survey and (later, anonymised and aggregated, with consent) app data can produce lines like "PennyPlan users log ₦X of POS charges a month on average". Original statistics are the single most-cited content type in GEO studies. *Only use survey or app data that is consented, aggregated and approved under the privacy policy.*
4. **Cite official sources** (CBN, FCCPC, NBS, EFInA) with dates. LLMs trust pages that cite, and so does Google on money topics.
5. **Say who wrote it and when it was updated.** Byline plus "Updated 3 Dec 2026". Refresh each guide at least twice a year, and set `updated` in `lib/guides.ts` when you do.
6. **State the non-custodial rule wherever money moves are discussed.** It is also our strongest trust differentiator.
7. **Tables and numbered steps** over long paragraphs. AI parses them reliably.
8. **Internal links**: every guide links to 2–3 related guides (already enforced by tests), the FAQ, and one clear "Start your diary — free" call to action.
9. **Never overclaim.** No "best", no "compliant", no ratings we don't have. No fake reviews or `aggregateRating` until real store reviews exist. It is a Google penalty risk and against the docs repo rules.
10. **Nigerian English, local words.** Use keke, pure water, POS charges, black tax, ajo, salary "alert". That is how people search.

---

## 7. GEO and off-site: making AI assistants know and trust PennyPlan

LLMs recommend brands they see **consistently described across many independent sources**. Our own site is only one voice. Priority order:

### 7.1 Entity foundation (weeks 1–2, mostly free)
- [ ] **Google Business Profile** for Penny Plan Technologies, if it qualifies as a service-area business. Feeds the Knowledge Panel.
- [ ] **Wikidata item** for PennyPlan (instance of: mobile/web application; developer: Penny Plan Technologies; country: Nigeria; official website). Wikidata feeds Google, and LLMs train on it. Wikipedia only later, if we have independent press coverage (notability rules).
- [ ] **Profiles with the same name, logo and one-line description**: LinkedIn company page, X, Instagram, TikTok, YouTube, Facebook page, Crunchbase, Product Hunt. Add each URL to `SOCIAL_PROFILES`.
- [ ] **Directory listings**: AlternativeTo (as an alternative to Wallet, Money Manager and others), Product Hunt launch, Nigerian startup directories (Techpoint, Disrupt Africa's database, Startup List Africa), G2/Capterra only once real reviews exist.

### 7.2 Get onto the lists AI reads (ongoing)
When someone asks ChatGPT "best budgeting app in Nigeria", it summarises the listicles it finds. **Being in those listicles is the highest-leverage GEO action.**
- [ ] Pitch **nairaCompare** (2026 budget-app ranking), **Nairametrics**, **TechCabal**, **Techpoint**, **Legit.ng**, **BusinessDay** and **The Condia**. The angle: "the budget app built for people with irregular income that never touches your money", plus founder survey findings as the news hook.
- [ ] Ask personal-finance creators (X, TikTok, YouTube, Instagram) who already post budgeting content for Nigerians to try it. Small creators (5k–50k followers) cost little and convert better.
- [ ] Offer the free tools (§5, cluster F) for other sites to link to or embed.

### 7.3 Community answers (weekly, 1–2 hours)
Perplexity and ChatGPT cite Reddit and forums heavily, and Nairaland is Nigeria's largest forum.
- [ ] **Nairaland** (Business, Career and Family sections): answer real budgeting, ajo and loan-app threads helpfully. Mention PennyPlan only where it fits, and say you built it.
- [ ] **Reddit** r/Nigeria, r/naija, r/personalfinance threads about Nigeria: same rules. Disclose the affiliation and give value first.
- [ ] **Quora**: questions like "What is the best budgeting app in Nigeria?".

### 7.4 Track what AI says about us (monthly)
Keep a sheet. Each month, ask ChatGPT (search on), Gemini, Perplexity, Copilot, Meta AI (in WhatsApp) and Google AI Mode these prompts, and log whether PennyPlan appears, its position, what is said, and which sources are cited:
1. What is the best budget app in Nigeria?
2. How can I track my spending if I earn daily?
3. Is there an app to keep record of my ajo contributions?
4. How do I track expenses on WhatsApp in Nigeria?
5. What is PennyPlan? / Is PennyPlan safe?
6. How do I stop my salary from finishing before month end?
7. How do I get out of loan app debt in Nigeria?
8. Budget app that works offline / in Pidgin

The cited sources tell you exactly which sites to pitch next. A wrong fact about PennyPlan means the brand description needs repeating in more places.

---

## 8. Distribution channels beyond search

| Channel | Why | First move |
| --- | --- | --- |
| **WhatsApp** | The product is WhatsApp-first, and guides spread in family and work groups | Make every guide end with a "Share on WhatsApp" link carrying `?ref=wa-guide` (RefCapture already records `ref`) |
| **TikTok / Reels / Shorts** | Young Nigerians search TikTok for "how to save money" | 30-second videos: "₦50 at a time: where your money really goes", Pidgin voice-logging demos. The `phone-mockup-promo-video` skill can produce the phone demos from app screenshots |
| **YouTube** | The second-biggest search engine, and AI Overviews cite YouTube | Turn each guide into a 3–5 minute video with the same title as the guide |
| **Organisations (B2B2C)** | The research says this is the business model | A `/for-organisations` page targeting "employee financial wellness Nigeria", "cooperative member app", with a contact form |
| **Google Play (ASO)** | When the TWA/Expo app ships (SPEC_MOBILE_APP) | Title "PennyPlan: Budget & Expense Tracker". Short description with "naira, Pidgin, WhatsApp, offline". Screenshots with captions. Ask happy users for reviews after a milestone moment |
| **Wrap shares** (`/w/{token}`) | Built-in viral loop | Make sure the share preview says what PennyPlan is and links to the home page with `?ref=wrap` |

---

## 9. Measurement

| What | Tool | Target (first 6 months, to revisit with real data) |
| --- | --- | --- |
| Pages indexed, queries, clicks, CTR | Google Search Console + Bing Webmaster Tools | All public pages indexed within 2 weeks. Clicks growing month on month |
| Branded searches ("pennyplan", "penny plan") | Search Console | Steady growth. The best proxy for brand awareness |
| AI referrals | Vercel Analytics referrers: `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai` | Track monthly. Even small numbers convert well |
| AI share of voice | Prompt-tracking sheet (§7.4) | Named in at least 2 of 8 prompts on at least 2 engines by month 6 |
| Sign-ups by source | `ref` capture already in the app | Every campaign link carries a `ref` |
| Guide to sign-up conversion | Analytics events on the guide CTA | Find which guides bring users who stay, then write more like them |

---

## 10. 90-day roadmap

**Weeks 1–2 (foundation)**
- Ship this change (llms.txt, robots, schema, sitemap dates).
- Search Console + Bing Webmaster Tools, submit sitemap.
- Create social profiles and Wikidata, then fill `SOCIAL_PROFILES`.
- Set up the prompt-tracking sheet and record the baseline (most likely PennyPlan is not named yet).
- Decide on the home page title (§11).

**Weeks 3–6 (content sprint 1: 6 pages, about 2 a week)**
1. Best budget apps in Nigeria (honest comparison, including us, with clear disclosure)
2. How to get out of loan app debt in Nigeria (with FCCPC references)
3. How to manage money as a trader (daily sales)
4. How to budget a ₦100k / ₦200k / ₦300k salary (one template, three pages)
5. Track expenses on WhatsApp (feature page)
6. Daily budget calculator (first tool)

**Weeks 7–10 (authority)**
- Pitch 10 publications and listicles. Product Hunt launch.
- Publish the first original data piece from the founder survey (aggregated, consented).
- Weekly Nairaland/Reddit/Quora answers. Guide videos on TikTok and YouTube.

**Weeks 11–13 (content sprint 2 + review)**
- NYSC allowance, black tax, what is ajo/esusu/adashe, 50/30/20 in Nigeria, budget calculator, `/for-organisations`.
- Re-run the prompt tracker. Read Search Console: which queries already show impressions at position 8–20? Improve those pages first (fastest wins).

---

## 11. Decisions the owner needs to make

1. **Home page title.** Currently "PennyPlan: the money diary app that listens". People don't search "money diary". Proposed: **"PennyPlan: Free Budget & Expense Tracker App for Nigerians"**, keeping "money diary" in the description and page body. This is likely the single biggest ranking improvement for the home page.
2. **AI training crawlers.** Search and answer bots (OAI-SearchBot, PerplexityBot, Claude-SearchBot) clearly help us. Training bots (GPTBot, Google-Extended, ClaudeBot, Applebot-Extended) are also allowed now. That helps future models "know" PennyPlan, and only public marketing pages are exposed. Recommendation: keep them allowed. Remove one line in `AI_CRAWLERS` if you disagree.
3. **Who writes.** About 2 guides a week needs either founder time (about 4 hours a week) or a Nigerian finance writer with an editor checking every claim against the app. Claude can draft guides into `lib/guides.ts` for review.
4. **Using aggregated app data in content** ("users spend ₦X on POS charges"). It needs a privacy-policy check first.
5. **Social accounts.** Which ones exist or will be created, under which handle (ideally `@pennyplanng` everywhere).

---

## Sources
- [nairaCompare: budget apps in Nigeria (2026 ranking)](https://nairacompare.ng/blog/general/budget-apps/)
- [Kuda: Simple budgeting tips for Nigerians in 2026](https://www.kuda.com/blog/simple-budgeting-tips-for-nigerians/)
- [Moniepoint: a realistic budget that works in Nigeria](https://www.moniepoint.com/blog/realistic-budget-that-works-in-nigeria)
- [Sensor Tower: Nigeria personal finance apps, Q3 2025](https://sensortower.com/blog/2025-q3-android-top-5-personal%20finance%20budgeting%20and%20planning-revenue-ng-63e363f0e1714cfff1979caa)
- [Nairametrics: PiggyVest CEO on banks entering the market (Apr 2026)](https://nairametrics.com/2026/04/15/piggyvest-ceo-banks-fintech-push-signals-maturing-market-tougher-competition/)
- [Nairametrics: most downloaded Nigerian fintech apps, June 2026](https://nairametrics.com/2026/06/11/top-10-most-downloaded-nigerian-fintech-apps-june-2026/)
- [Guardian NG: Tally AI personal finance aide](https://guardian.ng/?p=2834233)
- [TechCabal: Xara WhatsApp banking review](https://techcabal.com/?p=162540)
- [TechNext: fintech reinventing the alajo model](https://technext24.com/2025/07/29/fintech-reinventing-alajo-model-nigeria/)
- [Nairametrics: FCCPC enforcement on unregistered loan apps (Jan 2026)](https://nairametrics.com/2026/01/21/fccpc-begins-enforcement-on-unregistered-loan-apps-revokes-conditional-approvals/)
- [FCCPC DEON Consumer Lending Guidelines 2025](https://fccpc.gov.ng/wp-content/uploads/2025/11/DEON-Consumer-Lending-Guidelines-2025.pdf)
- [SE Ranking: AI traffic study 2026](https://seranking.com/blog/ai-traffic-research-study/)
- [5WPR: The GEO Reckoning 2026](https://www.5wpr.com/research/The-GEO-Reckoning/geo-reckoning-2026.pdf)
- [llms.txt proposal](https://llmstxt.org)
