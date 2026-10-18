# PennyPlan Relaunch: Foundational Research for a Nigeria-First, Low-Friction Expense Tracker

PennyPlan is worth rebuilding, but only as a "zero-typing" money diary for Nigerians who earn little and irregularly. Generic budgeting is already offered free by the big fintechs, and manual logging is the main reason users quit trackers. Low earners will not pay much directly, so the business has to be funded through employers, cooperatives and lenders that pay for the outcomes, not mainly through consumer subscriptions.

**Assumption:** This report assumes a Nigeria-first launch, then expansion to Ghana, Kenya and other emerging markets that rely on SMS and mobile money. Where figures are global or come from low-quality market-research vendors, I say so.

## TL;DR
- **The problem is real, but the gap is narrowing.** Only 26% of Nigerian adults scored as financially literate in the S&P Global FinLit Survey. 78% of adults would struggle to raise ₦75,000 within 7 days in an emergency (EFInA A2F 2023), and people move money across banks, wallets, cash, agents and ajo/esusu groups. But Kuda's App Store release notes from December 2025 announce an "all-new Budgeting feature" with weekly or monthly limits by category, and PiggyVest announced one for 2025. PennyPlan's edge has to be capture, not budgeting: one view that pulls together WhatsApp, voice in Pidgin/Yoruba/Igbo/Hausa, receipt photos and bank-alert parsing across all of a user's accounts, including cash and contributions.
- **Fund it B2B2C, and do not rely on open banking for now.** Consumer subscription revenue from low earners will be small. Cooperatives, employers, microfinance banks and lenders will pay for financial-wellness tools and for consented cash-flow data. Nigeria's open banking go-live slipped from August 2025, and Okra (an open-banking API startup) shut down in May 2025. Treat bank-data import as a phase-2 feature delivered through a licensed partner.
- **Next 90 days:** incorporate with CAC, write an NDPA-compliant privacy and data protection plan, rebuild the PWA as offline-first with a queue-based NestJS backend, ship WhatsApp and voice logging, and run a 300–1,000-user pilot with one or two cooperatives or employers. Aim for D30 retention above about 10% (the finance-app benchmark) before raising pre-seed from investors such as Microtraction ($100k for 7%) or Ventures Platform, or applying to YC.

## Key Findings

### 1. Problem validation

**How low- and middle-income Nigerians manage money (EFInA A2F 2023)**

EFInA's A2F 2023 survey interviewed 26,930 people across 36 states and the FCT, in English, Hausa, Yoruba, Igbo and Pidgin.\[1\] Its headline findings:
- **Inclusion:** Of 111 million adults, 64% are formally financially included, 52% are banked and 26% are excluded.\[1\]
- **Mobile phones:** 93% have access to a mobile phone.\[1\]
- **Digital finance:** 45% used digital financial services in the past year (up from 34% in 2020). Among adults with a transaction account, 83% use digital finance and 75% make digital payments for goods.\[1\]
- **Agents and informal channels:** Use of financial service agents (POS) rose to 54%. Informal financial services grew too, to 46%, mostly through savings groups, thrift (ajo/esusu) and village associations.\[1\]
- **Many channels at once:** The share of adults using a mix of bank, non-bank and informal channels doubled to 20%.\[1\]
- **What this means for PennyPlan:** A low earner's spending is split across a bank app, OPay/PalmPay, POS cash-outs, physical cash and an ajo. No bank's built-in budgeting tool sees all of that. PennyPlan's wedge is a single view across all of them.

**Stress and capability are rising**
- 49% cite "little or irregular income" as a barrier to inclusion, up from 31% in 2020.\[1\]\[2\]
- 78% of adults would find it difficult to raise ₦75,000 in 7 days.\[1\]
- Over a third report low financial capability.\[3\]
- The share who are financially healthy fell by 12 percentage points.\[1\]
- EFInA's chart shows severe liquidity distress rising from 61% to 74% of adults with liquidity needs.\[1\]
- EFInA reports an average monthly income of ₦35,000 for the entrepreneurs who drove inclusion growth.\[4\]
- Irregular income is a core design requirement. Monthly-salary budgeting templates (the YNAB-style model) do not fit. Daily or weekly "money in vs money out" views do.

**Financial literacy**
- Nigeria scored 26% in the S&P Global FinLit Survey. The data is from 2014 but is still the standard cross-country figure.\[5\]\[6\]
- Insights must be in plain language and use local examples, not finance jargon.

**Cash vs transfer vs mobile money**
- Digital transfers dominate where people are banked. According to NIBSS data reported by Nairametrics, NIBSS Instant Payments (NIP, the interbank transfer system) processed 11.2 billion transactions in 2024, up 15.5% from 9.7 billion in 2023. Their value was ₦1.07 quadrillion, a 79.6% rise over 2023's ₦600 trillion.
- A SIIPS 2025 case study counts 57.7 million unique NIP users.\[7\]
- Every one of those transfers generates a debit alert (SMS, email or push). That makes alert parsing the single most valuable automatic-capture channel in Nigeria.
- Cash still matters for the excluded 26% and in the North, where exclusion is 47% in both the North-East and North-West.\[8\]

**Smartphones and data**
- KPMG/Orange put smartphone penetration at 75% in 2025, up from 64% in 2023.\[9\]
- At a February 2025 webinar, Angela Wamola, GSMA's Head of Sub-Saharan Africa, said about 60% of Nigerians with at least 4G coverage had never used mobile internet: "18% have a phone but are not using mobile internet, and another 42% don't even have a device."
- GSMA now warns that memory prices more than doubled between Q3 2025 and Q1 2026, which threatens entry-level phone affordability. It is piloting a $40 4G smartphone in Nigeria.\[10\]\[11\]
- EFInA notes that at least half of priority excluded groups only have basic phones.\[1\]
- **Design consequence:** a lightweight PWA under about 1 MB that works on 2 GB-RAM Android phones and is offline-first. A WhatsApp channel for users with full storage. SMS or USSD only as a later option for feature phones.

**Why people abandon expense trackers**
- Manual entry is the main cause, according to academic and practitioner sources.
- A study of budgeting apps found that only one-third of 15 participants had used budgeting apps, and linked low use to the perceived difficulty of entering expenses.\[12\]
- A 2026 arXiv design study found that users explicitly asked for "automated tracking and bank integrations."\[13\]
- Vendor blogs cite figures such as "82% quit because of too much manual data entry" (SpendTrak).\[14\] These are marketing surveys with no published method, so use them as directional only.
- Other recurring causes: shame or negative feelings when overspending shows up, categories that don't match real life, forgetting to open the app, and "nothing useful happens after tracking."\[14\]
- PennyPlan's current reminder-driven design addresses only "forgetting." The rebuild has to tackle effort (auto-capture) and payoff (useful nudges, savings outcomes).

**Your own survey**
- When you find the spreadsheet, re-cut it by income band and payment channel.
- It becomes primary evidence in the market research report and the pitch deck. Investors weight founder-collected data heavily when the sample size and method are stated.

### 2. Market size (TAM / SAM / SOM)

**Third-party "market size" numbers do not agree**
- Global personal-finance-app estimates range from $25.8bn (MRFR, 2024) to $114.9bn (Market Research Intellect, 2025). Cognitive Market Research puts Nigeria's personal finance apps market at $221.4m in 2024 with 24% CAGR.\[15\]\[16\]\[17\]
- Broader Nigerian fintech estimates also vary: IMARC says $1.13bn (2024), Ken Research $4.26bn (2025).\[18\]\[19\]
- These are paywalled vendor reports with undisclosed methods, and they disagree by 4x or more. Quote them only as context and lead with a bottom-up model, which investors trust more.

**Bottom-up model** (illustrative; uses EFInA, KPMG and NIBSS inputs and assumes ₦1,500/$)

| Layer | Definition | Estimate | Basis |
|---|---|---|---|
| TAM (users) | Nigerian adults who use digital financial services | ~50m | 45% DFS usage × 111m adults (EFInA 2023) |
| SAM (users) | Smartphone-owning, digitally-paying 18–45s in urban/peri-urban areas with income under about ₦300k/month | ~20–25m | 75% smartphone penetration; NIP's 57.7m unique users; youth skew |
| SOM (3 years) | Reachable monthly active users through B2B2C and organic channels | 150k–300k MAU (≈1% of SAM) | Benchmarked against PiggyVest's ~6m users after ~9 years |
| Revenue SOM | 250k MAU × 4% paying × ₦1,000/month, plus B2B seats and partner fees | B2C ≈ ₦120m/yr (~$80k); B2B ≈ ₦150–400m/yr | Assumptions to validate in the pilot |

- **Takeaway:** consumer subscriptions alone cannot support a venture-scale story in Nigeria.
- The investable thesis has three parts:
  - (a) Distribution through institutions that pay per seat or per outcome.
  - (b) Revenue from referrals into savings, credit and insurance products.
  - (c) Expansion across Africa to the roughly 600m+ people in markets that rely on SMS alerts and mobile money (GSMA projects 1.0bn SIM connections and 88% penetration in Sub-Saharan Africa by 2030).\[20\]

**Growth trends to cite**
- NIP volume grew 120% between 2022 and 2024 (NIBSS).
- Finance app downloads in sub-Saharan Africa grew 34% year on year in Q1–Q3 2024, and in-app purchase revenue from finance apps rose 46% (ThisDay, citing a Google/industry report).\[21\]
- The National Payment Stack (ISO 20022, the newer data-rich payment message standard) is rolling out and will carry richer transaction metadata.\[22\]

### 3. Competitive landscape

**Global manual trackers** (all strong at manual entry and charts, weak on Nigerian context, none with Pidgin/WhatsApp/ajo support)

| App | Model / price (2026) | Gap PennyPlan can exploit |
|---|---|---|
| YNAB | $14.99/month or $109/year, no free tier\[23\] | Too expensive; zero-based monthly budgets don't fit irregular income |
| Spendee | Free; Plus $1.99/month or $14.99/year; Premium $5.99/month or $35.99/year\[24\] | Bank sync via EU aggregators; no Nigerian banks |
| Wallet by BudgetBakers | Free manual tier; Premium ~$5.99/month, $49.99 lifetime\[25\] | Bank sync is European-first; complex interface |
| Monefy | Free with ads; Premium as in-app purchases from $2.49\[25\] | Fast manual entry, but still manual |
| Money Manager (Realbyte) | Free; one-time premium | Manual and offline only; no AI |

**African / Nigerian players** (strong at moving and storing money, weak at tracking spending outside their own app)

| Player | Scale / relevant features | Gap |
|---|---|---|
| PiggyVest | 6m+ users; ₦1.3tn paid out in 2025;\[26\] announced a budgeting feature "to ensure your salary lasts until payday"\[27\]\[28\] | Savings-led; sees only money inside PiggyVest; salary framing |
| Kuda | 7m+ customers; launched weekly/monthly category Budgeting in Dec 2025; Spend+Save\[29\]\[30\] | Only sees Kuda transactions |
| OPay | 60m+ users, 300k+ agents; payments super-app\[31\] | Built for spending, not reflection |
| Moniepoint | SME/merchant leader; raised $90m in 2025 | Business inflow/outflow focus |
| Cowrywise | Savings and mutual funds, up to ~12% p.a.\[32\] | No expense capture |
| Carbon | Credit-led digital bank | Uses spending data for credit, not user coaching |

**How PennyPlan can differentiate**
- **Cross-account by design:** one diary covering all banks and wallets, cash, POS cash-outs and ajo/esusu contributions. Every bank app is structurally limited to its own account.
- **Zero-typing capture:** WhatsApp messages, voice notes in Nigerian English/Pidgin/Yoruba/Igbo/Hausa, receipt photos, and forwarded or parsed debit alerts.
- **Made for irregular income:** daily "safe-to-spend", weekly views, "lean week" planning.
- **Trust:** PennyPlan never holds money, so the regulatory surface and fraud risk are smaller.
- **Risk:** the incumbents can copy budgeting quickly. The defensible part is multi-channel capture plus local-language AI plus institutional distribution, not the charts.

### 4. Feature opportunities to reduce logging friction

| Feature | Feasibility on your stack | Cost / constraints | Priority |
|---|---|---|---|
| **WhatsApp logging** ("airtime 500", voice note, receipt photo sent to a PennyPlan number) | High: WhatsApp Cloud API webhook into NestJS and an LLM parser | Meta charges per message (since 1 Jul 2025). Nigeria: utility template ~$0.0067, marketing ~$0.0516. Replies within 24h of a user's message are free or near-free (from 1 Oct 2026, service messages bill at the utility rate after 1,000 free per number per month).\[33\]\[34\]\[35\]\[36\] Daily reminders as utility templates to 10k users ≈ $67/day, so make them opt-in and value-dense | **P0** |
| **Voice logging** in Nigerian English/Pidgin/Yoruba/Igbo/Hausa | Medium: open models exist. N-ATLaS (Awarri + Federal Government, Sept 2025) ships Whisper-Small ASR (automatic speech recognition) for Yoruba, Hausa, Igbo and Nigerian-accented English; the Yoruba model was fine-tuned on 627 hours.\[37\]\[38\] SBPN (arXiv 2026) covers all five languages including Pidgin.\[39\] WaZoBiaSpeech offers ~2,500 hours under CC-BY-4.0\[40\] | Self-host on a GPU or CPU worker, or use a hosted Whisper-class API. Check the N-ATLaS licence's extra restrictions before commercial use.\[38\] Amounts and numbers ("two thousand five hundred") need a custom normaliser | **P0/P1** |
| **Receipt OCR** | Medium: mobile camera to S3 to queue to OCR/vision-LLM | Many Nigerian purchases have no receipt (market, keke/bus fare, airtime). Thermal POS slips fade and handwritten invoices are messy. Treat OCR as a supermarket/pharmacy feature, not the core. Use a vision-LLM with schema-constrained JSON output, cache by image hash, and compress on-device | P1 |
| **SMS / bank-alert parsing** | PWA: impossible (no SMS access). Android native: possible under Google Play's "SMS-based money management" exception, but you must file a Permissions Declaration and developers report rejections.\[41\]\[42\] iOS: not possible | Interim: "share/forward alert to PennyPlan" (WhatsApp forward, paste box, email-alert forwarding address). Native Android SMS parsing in the mobile phase, processed on-device for privacy | P1 (forwarding) / P2 (native) |
| **Open banking auto-import** | Low today | CBN Framework (2021) and Operational Guidelines (2023) exist, but the August 2025 go-live was deferred. Chai Gang, Deputy Director in the CBN's Payments System Policy Department, said at Moonshot by TechCabal in Oct 2025: "Open banking hasn't gone live yet… It will happen soon." A phased rollout is now expected through 2026. Participation requires CBN licensing. Okra shut down in May 2025 after raising about $16m. Flutterwave announced an all-stock acquisition of Mono on 5 Jan 2026, valued at $25m–$40m (TechCabal; Fintech Futures). Plan to integrate through a licensed aggregator once live | P3 |
| **USSD / feature-phone** | Low for now | Needs a telco/aggregator shortcode and per-session fees (not costed in this research). Pilot only if a B2B partner (cooperative or MFB) serves feature-phone users | P3 |
| **Offline-first PWA** | High: IndexedDB plus a sync queue | iOS Safari doesn't support Background Sync; sync on app open. Web push on iOS requires adding to the home screen | **P0** |
| **AI insights** | High | Insights in plain Pidgin or English; avoid shaming; "you spent ₦4,200 on transport this week, ₦800 more than usual". Keep LLM calls batched (weekly digests), not per transaction | P0 |
| **Gamification** | High | Streaks, "logged 7 days" badges, savings challenges. Reward the logging habit, not frugality, to avoid shame spirals | P1 |
| **Group / family and ajo/esusu** | Medium | Shared wallets, contribution schedules, payout rotation, reminders. This is a viral loop: one organiser brings 10–30 members. Do not hold or move funds (that needs a licence) | P1, a strong differentiator |

### 5. Business models that work for low-income users

1. **Freemium with a very cheap premium** (e.g. ₦500–₦1,500/month or a "daily ₦50" airtime-style pass): unlimited AI chats, receipt scans, exports, family groups. Expect low conversion, so it is a supplement, not the core.
2. **B2B2C financial wellness** (the core engine): employers (especially those with informal and contract staff), cooperatives, thrift associations, microfinance banks, NGOs and development programmes pay per seat (e.g. ₦300–₦1,000/user/month) for a white-labelled or co-branded diary plus aggregate, anonymised wellness reporting. MFBs and cooperatives benefit through better loan repayment and member savings.
3. **Partner referrals / affiliate:** route users to savings (PiggyVest, Cowrywise), micro-insurance and responsible credit at the moment of need. Charge per funded account. Only use licensed partners and disclose it clearly.
4. **Consented cash-flow data for underwriting:** with explicit, revocable consent, users share a verified spending history with a lender to get better loan terms. The user owns and pushes the data; PennyPlan never sells raw personal data. This fits NDPA consent rules and mirrors the consent model in the CBN open-banking framework.\[43\]
5. **Aggregated, anonymised insights** (e.g. a "Lagos food inflation index from 50k diaries") for FMCG firms, researchers and development partners. Only do this with proper anonymisation, a DPIA and a clear privacy notice.

### 6. Regulatory and compliance

**Nigeria Data Protection Act 2023 and the GAID 2025**
- The GAID (General Application and Implementation Directive) was issued 20 March 2025 and took effect 19 September 2025.\[44\] It replaced the NDPR.\[45\]
- It applies to anyone targeting Nigerian data subjects, even from abroad.\[46\]
- **Registration:** controllers "of major importance" must register with the NDPC.\[47\] A compliance summary of Schedule 7 says processing personal data of more than 200 data subjects in six months can be enough to qualify.\[48\] With financial data you will almost certainly qualify, so confirm with a DPCO (a licensed Data Protection Compliance Organisation) or a lawyer.
- **Fees by tier:** Ordinary-High ₦10,000 per year; Extra-High ₦100,000; Ultra-High ₦250,000. Compliance Audit Returns cost ₦100,000–₦1,000,000 a year for the higher tiers.\[48\]\[49\]
- **Other obligations:** appoint a DPO (Data Protection Officer) once you are of major importance; run a DPIA (data protection impact assessment) for high-risk processing such as financial data and AI profiling;\[48\] notify breaches; and document cross-border transfers (AWS regions outside Nigeria count).
- **Fines:** for major-importance entities, the greater of ₦10m or 2% of annual gross revenue.\[50\]

**CBN**
- As long as PennyPlan only records and analyses (no holding, moving or lending money), it does not need a payments licence.
- Ajo features must not collect funds unless done with a licensed partner (MFB/PSB/MMO).
- Open-banking API access will require CBN licensing or onboarding as a participant; using a licensed aggregator is the realistic path.\[51\]
- Credit referrals must avoid looking like a digital lender. FCCPC (the consumer protection commission) has digital-lending rules.

**App stores**
- Google Play restricts SMS permissions to approved use cases, with a declaration, video and prominent disclosure.\[52\]\[53\] Without approval you must remove the permission.
- Both stores require a privacy policy and data-safety labels. Finance apps face extra review; publish under an incorporated entity, not a personal developer account.

**Startup Act 2022**
- A "labelled startup" can get tax incentives, a 30% investment tax credit for investors, and simplified CBN/SEC licensing through the Startup Portal.\[54\]
- The 2025 tax reforms may have replaced the original income-tax relief, so confirm with a tax adviser.\[55\]\[56\]

### 7. Scalable technical architecture (React/Next.js · NestJS · PostgreSQL/Prisma · S3 · Docker)

**Overall shape**
- Use a modular monolith in NestJS (modules: auth, ledger, capture, insights, notifications, orgs/B2B, billing). Split out services only when load requires it.
- The Next.js PWA is the client. Later, a React Native/Expo app shares a TypeScript domain package (zod schemas, categoriser rules, API client, TanStack Query hooks).

**Multi-tenancy for B2B2C**
- Every row carries `org_id` (nullable for direct users).
- Enforce isolation with PostgreSQL Row-Level Security plus a Prisma middleware/extension that sets `app.current_org`.
- Org admins only ever see aggregates over a minimum cohort size (e.g. at least 10 users), never individual diaries, unless the user explicitly shares.

**Ledger design**
- Use an append-only `transactions` table with a `source` field (manual | whatsapp | voice | ocr | alert | import), a `confidence` score, `raw_ref` (S3 key) and a `dedupe_hash` (amount + time window + counterparty) so the same spend from an alert and a receipt is merged.
- Partition by month once you pass about 50M rows. Add read replicas for analytics.

**Replace cron with queues**
- Use BullMQ on Redis (or SQS) with per-user scheduled jobs and fan-out workers.
- Send nudges based on user behaviour ("hasn't logged since 2pm and usually logs lunch") rather than one blanket daily cron. This scales horizontally and avoids a midnight thundering herd.
- Use idempotency keys and dead-letter queues.

**Capture pipeline**
- Inbound (WhatsApp webhook, voice upload, image upload) goes to S3, then a queue, then workers in this order:
  1. Deterministic parsers: regex for bank-alert formats per bank, and common phrases like "airtime 500".
  2. Small or cheap models: ASR, small LLM for structured extraction.
  3. Escalate to a larger vision-LLM only when confidence is low.
- Then a confirm card goes back to the user, and their corrections are stored as training data.

**Cost control for OCR and AI**
- Compress and resize images on the device.
- Hash-dedupe uploads.
- Enforce per-user daily quotas on the free tier.
- Batch weekly insights.
- Cache category mappings per merchant.
- Track cost per active user as a KPI. A target of under $0.05 per MAU per month is a reasonable early goal, but it is my assumption and must be validated.

**Offline sync**
- Client-generated UUIDs, an outbox in IndexedDB, last-write-wins on entries, and server-side dedupe.
- Workbox caching. Keep the app shell small for 3G.

**Infrastructure**
- Dockerised services on AWS (ECS Fargate or a single EC2 to start), RDS Postgres, ElastiCache, S3 with lifecycle rules (raw receipts expire or go to cold storage), CloudFront.
- OpenTelemetry plus Sentry. CI/CD with preview environments.

**Security and privacy**
- Encrypt at rest, and use field-level encryption for notes and counterparties.
- Strip PII (personal data) before LLM calls.
- Log consent records (purpose, timestamp, revocation).
- Write a data-retention schedule into the DPIA.

**Mobile path**
- Stay PWA-first until D30 retention is proven.
- Then Expo (React Native) for Android first. This unlocks native SMS parsing (subject to Play approval), a home-screen widget for one-tap logging, and reliable notifications.
- Reuse the shared TypeScript packages and keep Redux Toolkit for local offline state.

### 8. Go-to-market for Nigeria

**Channels, ranked by cost-efficiency for low earners**
1. **Institutional partners:** cooperatives, market associations, thrift groups, MFBs, employers of drivers, riders, artisans and retail staff. One partnership brings in hundreds of users at near-zero CAC (customer acquisition cost) and gives you the B2B revenue story.
2. **WhatsApp-native virality:** ajo/group features where the organiser invites members, plus shareable weekly "money wrapped" cards (PiggyVest's annual report card shows how well shareable recaps work in Nigeria).
3. **TikTok/Instagram creators in Pidgin:** "I tracked every naira for 30 days on ₦70k salary" style content. Micro-influencers, not celebrities.
4. **Campus ambassadors:** students are high-adoption, low-income testers. Reward with data or airtime per activated user, not per signup.
5. **Community radio and NGO programmes** for later expansion into the North.

**Retention tactics**
- Make the first log happen in under 30 seconds during onboarding (a voice note or "send 'transport 300' on WhatsApp").
- Run a 7-day habit challenge.
- Send behaviour-triggered nudges (AppsFlyer reports these consistently beat time-scheduled sends).\[57\]
- Give a weekly digest with one actionable tip.
- Use non-judgmental language.
- Show visible savings outcomes.

**KPIs and benchmarks**

| KPI | Definition | Benchmark / target |
|---|---|---|
| Activation | % of signups logging ≥3 entries in 48h | Target 40%+ (internal) |
| D1 / D7 / D30 retention | Returning users | AppsFlyer finance: Android D1 ~17%, D30 ~9.3%; iOS D1 ~21.6%, D30 ~10.7%.\[58\] Other aggregations: finance D1 ~27%, D7 ~18.5%, D30 ~8%.\[59\] **Target D30 ≥ 15% to stand out** |
| Logging frequency | Median logs per active user per week | Target ≥ 10 |
| Auto-capture share | % of entries not typed | Target ≥ 60% by month 6 |
| WAU/MAU | Stickiness | Target ≥ 40% |
| CAC (blended) | Spend / activated users | Target < ₦1,000 via partners and organic channels |
| LTV | ARPU × gross margin × lifetime | Must be ≥ 3× CAC; model B2B seats separately |
| AI/OCR cost per MAU | Infra cost / MAU | Track monthly |
| B2B | Partner orgs, seats, net revenue retention | Pilot → 3 paying orgs by month 6 |

### 9. Funding landscape

**Market context**
- Partech's 2025 Africa Tech VC Report (January 2026) says African tech raised $4.1bn in 2025, up from $3.25bn in 2024. Equity rose 8% to $2.4bn across 462 deals, and debt rose 63% to $1.6bn.
- Africa: The Big Deal: about $3.2–3.8bn including grants and debt. Grants were only about 1.5% (about $46m).\[60\]
- Nigeria raised about $572m (−3%).\[60\] Partech calls it "the only top-4 market with declining equity funding in 2025."
- Average Nigerian deal size is about $1.6m vs $9.2m in South Africa (Briter/Technext analysis).\[61\]
- Fintech is still the largest sector.\[61\]
- Investors in 2025 favoured infrastructure and B2B over consumer apps.\[62\] That is another reason to lead with the B2B2C and data-infrastructure angle.

**Relevant programmes and investors**

| Investor / programme | Pre-seed terms (latest found) | Fit |
|---|---|---|
| Y Combinator | $500k: $125k for 7% (post-money SAFE) + $375k uncapped MFN SAFE\[63\]\[64\] | High upside; needs traction and a strong founder story; consider a technical co-founder or growth co-founder |
| Techstars | $220k: $20k for 5% common + $200k uncapped MFN SAFE (from fall 2025)\[65\]\[66\]\[67\] | Good if you get into a fintech-themed programme |
| Microtraction (Lagos) | $100k for 7%, decision in 4–6 weeks; optional top-up up to $350k\[68\] | **Best first cheque fit**: sector-agnostic, first-cheque investor\[69\] |
| Ventures Platform | Leads pre-seed/seed, average ~$250k (2022 statement)\[70\]\[71\] | Strong Nigerian fintech portfolio; pitch the B2B2C angle |
| LoftyInc | Afropreneurs Fund 3: $50k–$250k initial; new LoftyInc Alpha fund ($43m first close) shifted to late-seed and Series A\[72\]\[73\] | Better for the next round |
| Founders Factory Africa | $300k package = $100k cash + $200k services, 5–15% implied equity; requires product in market, validated revenue model, 6 months runway\[74\] | After the pilot shows revenue |
| Google for Startups Accelerator Africa | Equity-free, ~15 startups from ~2,600 applicants (Class 10, Apr–Jun 2026); growth/Series A focus\[75\]\[76\] | Not yet; apply after seed |
| Angels / syndicates and grants | Small; grants only ~1.5% of funding\[60\] | Use to bridge, not as a plan |

**What pre-seed investors expect**
- A founder–market fit story: a Lagos engineer building for low earners, backed by your own survey.
- A working product with real users and retention cohorts (ideally D30 ≥ 10–15%).
- A clear wedge (zero-typing, cross-account capture).
- A credible path to revenue (signed B2B pilots or LOIs, i.e. letters of intent).
- A defensible data/AI advantage (local-language capture, corrections data).
- A regulatory plan (NDPA, no custody of funds).
- A clean cap table with a CAC-registered company.
- **Founder commitment:** investors will question a part-time CTO founder. Have a plan to go full-time on funding and a vesting schedule.

### 10. Foundational documents, in the order to create them

| # | Document | What it should contain |
|---|---|---|
| 1 | **Problem & user research report** | Your survey (method, n, key cuts), 15–20 user interviews, EFInA/KPMG/GSMA context; problem statement |
| 2 | **User personas & jobs-to-be-done** | 3–4 personas (e.g. trader with irregular income; salaried junior staff; student; ajo organiser): income pattern, channels, phone/data limits, motivations, fears |
| 3 | **Competitive analysis** | Feature/pricing matrix (above), positioning map, gaps, threat assessment (Kuda/PiggyVest budgeting) |
| 4 | **Lean canvas / one-page strategy** | Problem, segments, value proposition, channels, revenue, costs, key metrics, unfair advantage |
| 5 | **Incorporation & legal basics** | CAC private company registration: minimum issued share capital ₦100,000 (CAMA 2020); filing fee ₦10,000 for capital up to ₦1m (new CAC fee schedule from 1 Aug 2025);\[77\]\[78\]\[79\] stamp duty ~0.75%; agent all-in typically ₦50k–₦150k.\[80\]\[81\] Founder agreement, IP assignment from you and any contractors to the company, vesting (4-year/1-year cliff), Startup Act labelling, TIN/bank account |
| 6 | **Privacy policy, Terms of Use, Data Protection Plan / DPIA** | Purposes, lawful bases, consent flows, retention, sub-processors (AWS, OpenAI/other LLMs, Meta WhatsApp), cross-border transfers, data-subject rights process, breach plan, NDPC registration tier, DPO |
| 7 | **PRD (Product Requirements Document)** | Goals, non-goals, personas, user stories for P0 capture flows, acceptance criteria, success metrics, edge cases (no receipt, Pidgin amounts, duplicates) |
| 8 | **Technical architecture document** | Diagrams, tenancy model, queues, capture pipeline, cost model per MAU, security, scalability plan, mobile path, ADRs (architecture decision records) |
| 9 | **Product roadmap** | Now/Next/Later (90 days, 6 months, 12–18 months) tied to KPIs |
| 10 | **KPI dashboard & metrics definitions** | Definitions above; event taxonomy; cohort charts (PostHog/Mixpanel/Metabase) |
| 11 | **Go-to-market & growth plan** | Segments, channels, partner pipeline, content calendar, ambassador scheme, budget, CAC targets |
| 12 | **Market research report (TAM/SAM/SOM)** | Bottom-up model with sources and assumptions; vendor figures flagged as context |
| 13 | **Financial model & projections** | 36-month monthly model: users, conversion, B2B seats, ARPU, infrastructure/AI costs, salaries, burn, runway; scenarios |
| 14 | **Business plan** | Narrative tying 1–13 together (10–20 pages) |
| 15 | **Pitch deck** (10–14 slides) | Problem, solution/demo, why now, market, traction, business model, competition, GTM, team, financials, ask/use of funds |
| 16 | **Cap table & fundraising docs** | Cap table (founder, ESOP pool ~10%), SAFE template, data room index, investor update template |
| 17 | **B2B sales kit** | Partner one-pager, pilot agreement, DPA (data processing agreement), pricing sheet, impact report template |

## Caveats
- Market-size vendor numbers are unreliable and contradict each other. The bottom-up model is illustrative and depends on assumptions (₦1,500/$, conversion rates, seat pricing) that the pilot must test.
- The S&P literacy figure is from 2014. EFInA's 2023 figures are pre-dating the 2024–25 inflation peak, so current stress is likely worse.
- Abandonment statistics from app vendors (e.g. "82% quit due to manual entry") are unaudited marketing content.
- Retention benchmarks vary widely by source (finance D30 from ~5% to ~25%). Use AppsFlyer's platform figures as the conservative baseline.
- Open-banking timelines have slipped repeatedly.\[82\]\[83\] Do not put them on the critical path.
- WhatsApp pricing changes quarterly.\[84\] Re-check Meta's rate card before modelling.
- The GAID "200 data subjects" threshold comes from a compliance summary. Verify it against the NDPC's text with a DPCO.
- Investor terms for Ventures Platform and LoftyInc are from 2021–22 press. Confirm current cheque sizes directly.
- The Startup Act's income-tax holiday may have been changed by the 2025 tax reform acts.\[56\]

## 90-Day Action Plan

**Days 1–30: Foundations and validation**
1. Find the survey spreadsheet. Re-analyse it by income band and payment channel, then run 15–20 interviews (traders, riders, junior staff, students, ajo organisers), at least half in Pidgin or Yoruba.
2. Register the company with CAC (private limited, ₦1m share capital). Sign IP assignment and founder vesting. Open a business bank account. Start the Startup Act labelling application.
3. Draft the privacy policy, terms, DPIA and data-retention schedule. Decide the NDPC registration tier with a DPCO.
4. Write the PRD and architecture doc. Set up the monorepo (Next.js PWA + NestJS + shared TS package), Postgres RLS, BullMQ, S3, CI/CD and analytics events.
5. Sign 2–3 LOIs with cooperatives, thrift groups, an MFB or an employer for a free 60-day pilot.

**Days 31–60: Build the zero-typing MVP**
6. Ship the offline-first PWA rebuild: one-tap quick-add, categories that fit Nigerian life (airtime/data, transport, "money given", ajo, POS charges), and daily safe-to-spend for irregular income.
7. Launch WhatsApp logging (text and voice notes) through the Cloud API, using deterministic parsers plus an LLM fallback with a confirm card.
8. Add voice ASR (Nigerian English first, then Pidgin/Yoruba) and a "forward your bank alert" parser for the top 8 banks and wallets.
9. Replace cron with queue-based, behaviour-triggered nudges. Add weekly AI digests in plain English or Pidgin.
10. Add ajo/group contribution tracking (record-keeping only, no funds).

**Days 61–90: Pilot, measure, raise**
11. Run the pilot with 300–1,000 users across partners plus a campus ambassador cohort and 5–10 Pidgin micro-creators.
12. Track weekly: activation, D1/D7/D30, auto-capture share, cost per MAU, and partner satisfaction. Iterate weekly.
13. Add receipt OCR for supermarket and pharmacy receipts (vision-LLM, quotas).
14. Build the financial model, market report, GTM plan and pitch deck using real cohort data. Set up a data room.
15. Convert at least one partner to paid (per-seat), then approach Microtraction and Ventures Platform, apply to the next YC batch, and line up angels. Plan the Expo Android app (with the SMS-permission declaration) as the first use of funds.

## Sources

1. <https://a2f.ng/wp-content/uploads/2023/12/A2F-2023-Event-Day-Presentation-final.pdf>
2. [Nigeria closer to 2024 financial inclusion target but gaps persist - Businessday NG](https://businessday.ng/business-economy/article/nigeria-closer-to-2024-financial-inclusion-target-but-gaps-persist/)
3. [Financial Literacy in Nigeria: A Complete Beginner's Guide to Money Decisions](https://kudicompass.com/financial-literacy-nigeria-beginners-guide/)
4. [Access to Financial Services 2023 Survey Launch Nigeria](https://sustainabledfs.lbs.edu.ng/2023/12/13/a2f2023survey-unlocking-insights-to-accelerate-financial-and-economic-inclusion/)
5. [Financial Literacy Around the World: Leora Klapper,](https://www.cssf.lu/wp-content/uploads/S_P_Survey.pdf)
6. [1 S&P Global Financial Literacy Survey](https://gflec.org/wp-content/uploads/2016/02/Gallup-country-list-with-score.pdf)
7. [SIIPS 2025 Case Study NIP Nigeria THE STATE OF INCLUSIVE INSTANT](https://www.africanenda.org/uploads/files/siips2025/siips_2025_NIP-Nigeria_CaseStudy_en.pdf)
8. [EFinA Report: Nigeria’s Formal Financial Inclusion Grows to 64% in 2023](https://a2f.ng/efina-report-nigerias-formal-financial-inclusion-grows-to-64-in-2023/)
9. [Nigeria Smartphone Penetration Hits 75% in 2025 - KPMG - Techeconomy](https://techeconomy.ng/nigeria-smartphone-penetration-75-percent-2025-kpmg)
10. [GSMA warns rising smartphone costs could deepen Nigeria’s mobile internet gap - Nairametrics](https://nairametrics.com/2026/09/16/gsma-warns-rising-smartphone-costs-could-deepen-nigerias-mobile-internet-gap/)
11. [2025 vs 2026 Mobile Industry Checkpoint: Has Anything Actually Changed for Africa? - TechAfrica News](https://techafricanews.com/2026/03/05/2025-vs-2026-mobile-industry-checkpoint-has-anything-actually-changed-for-africa/)
12. [(PDF) Evaluating Budgeting Apps: Limited Support for Budgeting Compared to Tracking](https://www.researchgate.net/publication/377242109_Evaluating_Budgeting_Apps_Limited_Support_for_Budgeting_Compared_to_Tracking)
13. [Enhancing Financial Literacy and Management through Goal-Directed Design and Gamification in Personal Finance Application](https://arxiv.org/pdf/2601.08640)
14. [Why People Quit Budgeting Apps in 30 Days (2026)](https://spendtrak.app/blog/why-people-quit-budgeting-apps)
15. [Personal Finance Mobile App Market Trend, Size, Industry -2035](https://www.marketresearchfuture.com/reports/personal-finance-mobile-app-market-22409)
16. [Global personal finance apps market size is USD 105415.5 million in 2024.](https://www.cognitivemarketresearch.com/personal-finance-apps-market-report)
17. [Personal Finance App Market Size](https://www.marketresearchintellect.com/product/personal-finance-app-market/)
18. [Nigeria Fintech Market Size, Share, Trends & Forecast 2033](https://www.imarcgroup.com/nigeria-fintech-market)
19. [Nigeria Mobile Money & FinTech Ecosystem Market Share, Companies & Trends Report 2026-2031](https://www.kenresearch.com/industry-reports/nigeria-mobile-money-and-fintech-ecosystem-market)
20. [The Mobile Economy Sub-Saharan Africa 2024](https://event-assets.gsma.com/pdf/GSMA_ME_SSA_2024_Web.pdf)
21. [Report: Finance App Usage, Revenue on the Rise in sub-Saharan Africa](https://www.thisdaylive.com/2025/01/30/report-finance-app-usage-revenue-on-the-rise-in-sub-saharan-africa/)
22. [NIBSS’ New Payment System Records 26.5m Transactions Worth N1.4trn - NIBSS](https://nibss-plc.com.ng/nibss-new-payment-system-records-26-5m-transactions-worth-n1-4trn)
23. [Best YNAB Alternatives in 2026: 8 Cheaper Options That Work](https://getfinny.app/blog/best-ynab-alternatives-2026)
24. [Wallet by BudgetBakers alternatives in 2026](https://sumant.app/en/alternatives/wallet)
25. [Cheapest Budgeting Apps in 2026: Every Price Verified (Free, Under \$2, Under \$5)](https://pocketclear.app/blog/cheapest-budgeting-apps-2026.html)
26. [Founded Year](https://www.cbinsights.com/investor/piggybankng)
27. [2025 outlook for PiggVest, three others - Businessday NG](https://businessday.ng/technology/article/2025-outlook-for-piggvest-three-others/)
28. [PiggyVest payouts surge to N1.3tn in 2025 as user base reaches 6m - Businessday NG](https://businessday.ng/technology/article/piggyvest-payouts-surge-to-n1-3tn-in-2025-as-user-base-reaches-6m/)
29. [Kuda - Free transfer & payment - App Store - Apple](https://apps.apple.com/ng/app/kuda-free-transfer-payment/id1467373738)
30. [Kuda Bank Review 2026: Nigeria's Free Digital Bank With 7 Million+ Customers](https://blog.thecareerbuddy.com/article/kuda-bank-review-2026-nigeria-s-free-digital-bank-with-7-million-customers)
31. [5 best mobile wallets in Nigeria 2026](https://techpoint.africa/guide/best-mobile-wallets-nigeria/)
32. [Best 10 Savings Apps in Nigeria for 2025 - Sycamore Blog](https://blog.sycamore.ng/best-10-savings-apps-in-nigeria-for-2025/)
33. [WhatsApp API Pricing by Country 2026](https://adjoltz.com/whatsapp-api-pricing)
34. [WhatsApp Business API Pricing Calculator: per-message cost by country (2026)](https://wha.tools/whatsapp-api-pricing)
35. [WhatsApp Business API Nigeria: Full Pricing Breakdown](https://cylique.com/whatsapp-business-api-nigeria-full-pricing-breakdown/)
36. [WhatsApp Business API Pricing (Oct 2026): Rates by Country](https://www.flowcall.co/blog/whatsapp-business-api-pricing)
37. [NCAIR1/Yoruba-ASR · Hugging Face](https://huggingface.co/NCAIR1/Yoruba-ASR)
38. [NCAIR1/N-ATLaS · Hugging Face](https://huggingface.co/NCAIR1/N-ATLaS)
39. [Sometin Beta Pass Notin: Improving Multilingual ASR for Nigerian Languages via Knowledge Distillation](https://arxiv.org/html/2605.17710)
40. [Africanvoice/naija\_african\_voices · Datasets at Hugging Face](https://huggingface.co/datasets/Africanvoice/naija_african_voices)
41. [Use of SMS or Call Log permission groups - Play Console Help](https://support.google.com/googleplay/android-developer/answer/10208820?hl=en)
42. [DEV Community](https://dev.to/zeta_byte/ive-been-working-on-a-personal-finance-app-called-finvantage-and-i-recently-hit-a-roadblock-4mjh)
43. [Nigerian Open Banking: The Legal Framework All Banks and FinTechs Need to Know](https://www.goldsmithsllp.com/nigerian-open-banking-the-legal-framework-all-banks-and-fintechs-need-to-know/)
44. [General Application and Implementation Directive (GAID) of the Nigeria Data Protection Act - Nigeria](https://regulations.ai/regulations/RAI-NG-NA-GAIGNXX-2025)
45. [Nigeria: NDPC Issues GAID](https://privacymatters.dlapiper.com/2025/06/nigeria-ndpc-issues-gaid-key-compliance-insights/)
46. [A Three-Part Series to Nigeria's New Data Protect](https://www.doa-law.com/wp-content/uploads/2025/10/Gaid-Serie-1.pdf)
47. [Registration in Nigeria - Data Protection Laws of the World](https://www.dlapiperdataprotection.com/?t=registration&c=NG)
48. [Nigeria NDPA Requirements Explained - Venvera](https://venvera.com/learn/ndpa/requirements-explained)
49. [UNDERSTANDING NIGERIA'S GENERAL APPLICATION AND IMPLEMNTATION DIRECTIVE (GAID): A NEW AGE OF DATA PROTECTION IN NIGERIA](https://imperiallawoffice.com/blog/roleofcompanysecretary-copy)
50. [Estreat](https://estreat.ng/guides/gaid-2025-explained/)
51. [Open Banking And Digital Lending In Nigeria: Opportunities, Risks And Regulatory Readiness](https://www.legal500.com/intelligence/nigeria/finance-and-banking/open-banking-and-digital-lending-in-nigeria-opportunities-risks-and-regulatory-readiness)
52. [\[Update: Tasker Gets Approved\] Google's restrictions on SMS/Call Log permissions are forcing some apps to abandon useful features](https://www.xda-developers.com/google-restriction-sms-call-log-permissions/)
53. [Permissions used only in default handlers | Privacy | Android Developers](https://developer.android.com/guide/topics/permissions/default-handlers)
54. [The Nigeria Start-up Act 2022 - Key Provisions and Incentives - Forvis Mazars](https://www.forvismazars.com/ng/en/insights/publications/local-insights/start-up-act-2022)
55. [Nigeria Startup Act: What It Means for Founders & Investors](https://planetweb.ng/nigeria-startup-act/)
56. [Nigeria Startup Act Benefits: Founder & Investor Guide](https://planetweb.ng/benefits-of-nigeria-startup-act/)
57. [How to Increase App Retention in 2026: Benchmarks & 7 Strategies](https://www.engagelab.com/blog/increase-app-retention)
58. [Retention rate](https://www.appsflyer.com/glossary/retention-rate/)
59. [2026 Guide to App Retention: Benchmarks, Stats, and More](https://getstream.io/blog/app-retention-guide/)
60. [Global Startup Funding Report (2026): Trends, Insights and Opportunities](https://mohacafrica.org/global-startup-funding-report/)
61. [Africa's funding crisis in numbers: \$1.6M average per Nigerian deal versus \$9.2M in South Africa - Technext](https://technext24.com/industry-analysis/africas-funding-crisis-in-numbers/)
62. [African Startup Funding 2026: The Full Picture So Far - Techmoonshot](https://techmoonshot.com/2026/05/21/african-startup-funding-2026-the-full-picture-so-far/)
63. [The Y Combinator Deal](https://ycombinator.com/deal)
64. [YC’s \$500,000 Standard Deal](https://www.ycombinator.com/blog/ycs-500-000-standard-deal)
65. [Techstars Investment Terms Update](https://www.techstars.com/newsroom/investment-terms)
66. [Techstars increases startup funding to \$220,000, mirroring YC structure](https://finance.yahoo.com/news/techstars-increases-startup-funding-220-211517985.html)
67. [Techstars vs. 1752vc (2026): Deal Terms, Format and Fit](https://www.1752.vc/learn/techstars-vs-1752vc-the-best-go-to-market-accelerators-for-pre-seed-revenue-scaling-and-remote-teams)
68. [Microtraction in the Spotlight: Explore Our Press Coverage and Media Mentions](https://www.microtraction.com/press)
69. [Microtraction](https://www.euroquity.com/en/investor/microtraction)
70. [Ventures Platform announces closing \$46m fund to invest in "category-leading" African companies](https://techpoint.africa/2022/12/15/ventures-platform-closes-second-fund)
71. [Image Credits:Ventures Platform](https://techcrunch.com/?p=2458814)
72. [Pan-African VC firm, LoftyInc Capital launches third fund at \$10 million for tech startups in Africa - Nairametrics](https://nairametrics.com/2021/09/02/pan-african-vc-firm-loftyinc-capital-launches-third-fund-at-10-million-for-tech-startups-in-africa/)
73. [LoftyInc Capital Secures \$43M First Close of Its New Pan-African Seed Fund - Tekedia](https://www.tekedia.com/loftyinc-capital-secures-43m-first-close-of-its-new-pan-african-seed-fund/)
74. [FAQ](https://www.foundersfactory.africa/faq)
75. [Google selects four Nigerian startups for Accelerator Africa cohort 10 - Nairametrics](https://nairametrics.com/2026/04/22/google-selects-four-nigerian-startups-for-accelerator-africa-cohort-10/)
76. [Google Selects 15 African Startups for Accelerator, 4 Nigerian Firms Make List - Legit.ng](https://www.legit.ng/business-economy/money/1706549-google-selects-15-african-startups-accelerator-4-nigerian-firms-list/)
77. [Regulatory Update: Corporate Affairs Commission Issues New Schedule Of Fees - Directors and Officers - Nigeria](https://www.mondaq.com/nigeria/directors-and-officers/1642014/regulatory-update-corporate-affairs-commission-issues-new-schedule-of-fees)
78. [Services for Companies](https://www.cac.gov.ng/faq-items/services-for-companies/)
79. [Authorised Share Capital in Nigeria: Meaning, Requirements, and How to Decide](https://cacbusinessregistration.ng/authorised-share-capital-in-nigeria/)
80. [How Much is CAC Registration in Nigeria](https://fastcac.com/blog/how-much-is-cac-registration-nigeria-2026)
81. [CAC Registration in Nigeria: The Complete Guide to Registering Your Business (2026) EBC Consults - EBC Consults](https://www.ebconsults.ng/cac-registration-nigeria/)
82. [Nigeria’s open banking will happen soon - CBN - Vanguard News](https://www.vanguardngr.com/2025/10/nigerias-open-banking-will-happen-soon-cbn/)
83. [As Nigeria prepares for the open banking rollout - Businessday NG](https://businessday.ng/opinion/article/as-nigeria-prepares-for-the-open-banking-rollout/)
84. [WhatsApp Business API Pricing: How It Works & What's Better](https://zernio.com/blog/whatsapp-business-api-pricing)
