---
version: alpha
name: PennyPlan
description: Non-custodial money diary for people with low and irregular incomes. Zero-typing capture, plain-language insights. Deep navy, PennyPlan orange and white. Web app/PWA first, Expo mobile app second, same system.
colors:
  primary: "#0F172A"
  on-primary: "#FFFFFF"
  primary-container: "#1A2B3D"
  on-primary-container: "#FFFFFF"
  secondary: "#C2410C"
  on-secondary: "#FFFFFF"
  secondary-hover: "#9A3412"
  secondary-pressed: "#7C2D12"
  secondary-container: "#FFEDD5"
  on-secondary-container: "#7C2D12"
  secondary-on-dark: "#FDBA74"
  neutral: "#F8FAFC"
  surface: "#FFFFFF"
  surface-sunken: "#F1F5F9"
  on-surface: "#0F172A"
  on-surface-muted: "#475569"
  on-surface-subtle: "#64748B"
  outline: "#E2E8F0"
  outline-strong: "#CBD5E1"
  input-border: "#CBD5E1"
  selected-border: "#00000000"
  chart-bar: "#0F172A4D"
  scrim: "#0F172A99"
  income: "#15803D"
  income-container: "#DCFCE7"
  success: "#15803D"
  warning: "#B45309"
  warning-container: "#FEF3C7"
  error: "#B91C1C"
  error-container: "#FEE2E2"
  info: "#1D4ED8"
  info-container: "#DBEAFE"
  focus-ring: "#C2410C"
  dark-surface: "#0B1220"
  dark-surface-raised: "#111C2E"
  dark-surface-sunken: "#070D18"
  dark-on-surface: "#F1F5F9"
  dark-on-surface-muted: "#94A3B8"
  dark-on-surface-subtle: "#94A3B8"
  dark-outline: "#1E2A3D"
  dark-outline-strong: "#1E2A3D"
  dark-input-border: "#64748B"
  dark-selected-border: "#94A3B8"
  dark-chart-bar: "#F1F5F959"
  dark-handle: "#334155"
  dark-primary: "#1A2B3D"
  dark-on-primary: "#F1F5F9"
  dark-primary-container: "#1A2B3D"
  dark-on-primary-container: "#F1F5F9"
  dark-secondary: "#FB923C"
  dark-on-secondary: "#0F172A"
  dark-secondary-hover: "#FDBA74"
  dark-secondary-pressed: "#FB923C"
  dark-secondary-container: "#7C2D12"
  dark-on-secondary-container: "#FFEDD5"
  dark-secondary-on-dark: "#FDBA74"
  dark-income: "#4ADE80"
  dark-income-container: "#052E16"
  dark-warning: "#FBBF24"
  dark-warning-container: "#422006"
  dark-error: "#F87171"
  dark-error-container: "#450A0A"
  dark-info: "#60A5FA"
  dark-info-container: "#172554"
  dark-scrim: "#00000099"
  dark-cat-food: "#FB923C"
  dark-cat-transport: "#60A5FA"
  dark-cat-airtime-data: "#A78BFA"
  dark-cat-money-given: "#F472B6"
  dark-cat-bills: "#2DD4BF"
  dark-cat-ajo: "#FBBF24"
  dark-cat-shopping: "#818CF8"
  dark-cat-charges: "#94A3B8"
  stage: "#111C2E"
  cat-food: "#C2410C"
  cat-transport: "#1D4ED8"
  cat-airtime-data: "#7C3AED"
  cat-money-given: "#BE185D"
  cat-bills: "#0F766E"
  cat-ajo: "#B45309"
  cat-shopping: "#4338CA"
  cat-charges: "#475569"
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.03em
  amount-hero:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: -0.02em
    fontFeature: "'tnum' 1, 'cv11' 1"
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.01em
  title-md:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.3
  amount-md:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: "'tnum' 1"
  body-lg:
    fontFamily: Inter
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.5
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.45
  label-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.25
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.25
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.02em
  overline:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.08em
rounded:
  none: 0px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  sheet: 28px
  sheet-lg: 40px
  full: 9999px
spacing:
  base: 4px
  "2xs": 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  "2xl": 32px
  "3xl": 48px
  "4xl": 64px
  gutter-mobile: 16px
  gutter-desktop: 32px
  touch-target: 48px
  bottom-nav-height: 64px
  rail-width: 248px
  content-max: 1120px
  reading-max: 680px
components:
  button-primary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 52px
    padding: 20px
  button-primary-hover:
    backgroundColor: "{colors.secondary-hover}"
  button-primary-pressed:
    backgroundColor: "{colors.secondary-pressed}"
  button-secondary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 52px
    padding: 20px
  button-tonal:
    backgroundColor: "{colors.secondary-container}"
    textColor: "{colors.on-secondary-container}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 48px
    padding: 16px
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 44px
    padding: 12px
  button-destructive:
    backgroundColor: "{colors.error}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.md}"
    height: 52px
    padding: 20px
  fab-add:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.full}"
    size: 60px
  penny-bar:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.lg}"
    height: 56px
    padding: 16px
  input-field:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    height: 52px
    padding: 14px
  input-field-error:
    backgroundColor: "{colors.error-container}"
    textColor: "{colors.on-surface}"
  amount-keypad-key:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.on-surface}"
    typography: "{typography.headline-md}"
    rounded: "{rounded.md}"
    height: 56px
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  card-hero:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary-container}"
    rounded: "{rounded.xl}"
    padding: 20px
  confirm-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: 16px
  entry-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    height: 64px
    padding: 16px
  chip:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    height: 36px
    padding: 12px
  chip-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
  channel-badge:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    height: 24px
    padding: 8px
  sheet:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.sheet}"
    padding: 20px
  dialog:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.xl}"
    padding: 24px
    width: 400px
  bottom-nav:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface-muted}"
    typography: "{typography.label-sm}"
    height: 64px
  bottom-nav-item-active:
    textColor: "{colors.secondary}"
  side-rail:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    width: 248px
  side-rail-item-active:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.secondary-on-dark}"
  toast:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 14px
  progress-track:
    backgroundColor: "{colors.surface-sunken}"
    rounded: "{rounded.full}"
    height: 8px
  progress-fill:
    backgroundColor: "{colors.secondary}"
    rounded: "{rounded.full}"
  banner-offline:
    backgroundColor: "{colors.warning-container}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-md}"
    padding: 12px
  assistant-bubble-user:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 12px
  assistant-bubble-penny:
    backgroundColor: "{colors.surface-sunken}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.lg}"
    padding: 12px
---

# PennyPlan — DESIGN.md

Source of truth for the PennyPlan v2 web app/PWA and, later, the Expo (React Native) app. Built from the PennyPlan PRD (v2 relaunch, Oct 2026), the foundational research, and the live brand at pennyplan.com.ng (logo orange `#C2410C`, deep navy `#0F172A` / `#1A2B3D`, white).

## Overview

**What PennyPlan is:** a money diary. It records, sorts and explains everyday spending across every bank app, wallet, cash, POS cash-out and ajo contribution. It never holds, moves or saves money, and the UI must never look like it does (no "balance in PennyPlan", no "send", no "withdraw").

**Who it is for first:** the user with the least. A ₦70k–₦150k Android phone with 2–3 GB RAM, patchy 3G/4G, data they pay for, income that arrives daily or weekly and not on a fixed date, money spread across OPay, a bank app, cash and an ajo. Personas: Ada (market trader, voice, Pidgin), Tunde (junior staff/rider, tight budget), Chioma (student, social), Mama Bisi (ajo organiser). If it works for them, it works for everyone.

**Experience priorities, in order:** (1) safety and trust, (2) speed of logging, (3) clarity of what the numbers mean, (4) delight.

**Personality:** a calm, clever friend who is good with money and never judges. Confident navy for trust, PennyPlan orange for action and warmth, lots of white for calm. Not a bank (no cold corporate greys), not a game (no confetti everywhere), not a crypto app (no neon, no glass, no gradients on text).

**The one-line test for every screen:** can Ada log "rice 4500" in under 5 seconds with one thumb, on a bus, on 3G, and understand today's number at a glance?

**Signature elements that make PennyPlan recognisable** (design these as owned assets, not stock components):
1. **The Penny Bar** — one smart input ("What did you spend on?") that accepts text, voice and pasted bank alerts. Present on Home on every platform.
2. **The Safe-to-Spend Card** — a navy hero card with one big number ("₦3,200 safe to spend today") and a thin orange arc showing how much of the period's budget is left.
3. **The Confirm Card** — every captured entry, whatever the channel, lands as the same card: amount, category icon, channel badge, date, with Save / Edit / Undo.
4. **Channel badges** — small labelled tags (OPay, GTBank, Cash, Ajo) that make "all my money in one place" visible.
5. **The PennyPlan icon set** — custom category icons drawn for Nigerian life (keke, danfo, okada, airtime, POS, ajo, "money given").
6. **The Coin Stack streak** — a stack of small coins that grows one coin per day logged, replacing a generic flame.

## Colors

**Stage (#111C2E):** the backdrop of the first-run screens (sign-in, email confirm, setup). It is deliberately deeper and cooler than Deep Blue so people settle into the screen instead of being shouted at. **Deep Blue (#1A2B3D) sits on it** as the highlight surface: inputs, choice tiles, chips and cards. The same on light and dark themes. One bright object per screen at most (the white Safe-to-Spend card on sign-in, the orange primary button).

The palette is the live brand, made systematic and checked for WCAG contrast.

- **Navy — Primary (#0F172A):** ink. Headlines, body text, secondary buttons, the desktop side rail, toasts. Means trust and permanence.
- **Deep Blue — Primary Container (#1A2B3D):** the brand surface taken from the splash screen. Hero cards (Safe-to-Spend), onboarding backgrounds, the splash screen, the app icon background. White text on it is 14.4:1.
- **PennyPlan Orange — Secondary (#C2410C):** the action colour, taken from the logo. Primary buttons, the Add FAB, active nav item, progress fills, focus rings, the streak. White on orange is 5.18:1 (passes AA for all text). Use it for **one** primary action per view.
- **Orange Hover/Pressed (#9A3412 / #7C2D12):** interaction states only.
- **Soft Orange — Secondary Container (#FFEDD5) with #7C2D12 text:** tonal buttons, selected-day highlights, "new" tags, tips. 8.2:1.
- **Light Orange on dark (#FDBA74):** orange text or icons that sit on navy or deep blue. **Never put #C2410C text on navy** (2.78:1 — fails).
- **White (#FFFFFF) and Cloud (#F8FAFC):** surfaces and the app background. Cards are white on Cloud; Sunken (#F1F5F9) is for inputs, keypad keys and chips.
- **Muted text (#475569):** secondary text, 7.6:1. **Subtle (#64748B):** timestamps and helper text only, 4.8:1.
- **Outline (#E2E8F0) / Strong (#CBD5E1):** dividers and input borders.

**Money colours — deliberate, non-judgmental:**
- **Expenses are shown in navy ink, never red.** Spending is normal; red would shame the user every time they log.
- **Income is green (#15803D)** with a "+" prefix.
- **Over budget** uses warning amber (#B45309) with the words "over by ₦800", not red alarms. Red (#B91C1C) is reserved for errors and destructive actions only; an entry the server refused is not a sync alarm and uses amber (see States, Needs a look).

**Category colours (charts, icons, legends):** Food #C2410C, Transport #1D4ED8, Airtime & Data #7C3AED, Money given #BE185D, Bills & rent #0F766E, Ajo & contributions #B45309, Shopping #4338CA, Bank/POS charges #475569. All pass 4.5:1 against white. Never rely on colour alone: every category always shows its icon and name.

**Dark mode:** a first-class theme (it saves battery on OLED phones and many users prefer it at night), following the system setting by default, with a System · Light · Dark choice in Settings. The values below are confirmed from the designer's dark artboards (`<Screen>-Dark` in the design canvas, Dec 2026); the frontmatter's `dark-*` keys and `.dark` in `app/globals.css` hold the same values.

| Token (`--pp-*`) | Light | Dark | Notes |
| --- | --- | --- | --- |
| canvas | #F8FAFC | #0B1220 | app background, sticky day headers |
| surface | #FFFFFF | #111C2E | cards, top bar, bottom nav, sheets, dialogs |
| sunken | #F1F5F9 | #070D18 | inputs, chips, segmented-control track, progress track, channel badges, toggle-off track |
| outline | #E2E8F0 | #1E2A3D | card borders, dividers, top/bottom bar borders |
| outline-strong | #CBD5E1 | #1E2A3D | dashed empty-state boxes, outline buttons; no longer input borders (see input-border) |
| input-border | #CBD5E1 | #64748B | text boxes, the search box, amount fields, selects, textareas; not cards, dividers or list separators. Owner decision 29 Dec 2026: dark 3.59:1 on surface #111C2E (4.09:1 on sunken); the drawn #1E2A3D was 1.18:1 |
| selected-border | #00000000 | #94A3B8 | the border on every selected chip, segment, period switch and choice tile; light: none (transparent, the light selected look is unchanged). Dark 6.66:1 on surface, 5.62:1 on #1A2B3D. Owner decision 29 Dec 2026 |
| handle | #CBD5E1 | #334155 | the grab handle on sheets |
| ink | #0F172A | #F1F5F9 | text and amounts, 15.6:1 on surface |
| ink-muted | #475569 | #94A3B8 | secondary text, inactive nav, 6.7:1 on surface |
| ink-subtle | #64748B | #94A3B8 | timestamps, placeholders; one grey in dark |
| navy | #0F172A | #1A2B3D | navy buttons, selected chips/segments, announce cards |
| on-navy | #FFFFFF | #F1F5F9 | |
| hero | #1A2B3D | #1A2B3D | unchanged; gets a 1px outline in dark |
| on-hero | #FFFFFF | #F1F5F9 | |
| brand | #C2410C | #FB923C | buttons, FAB, links, active nav, chart highlight, progress fill |
| chart-bar | #0F172A4D | #F1F5F959 | the plain (not highlighted) bars of a bar chart: navy at 30% in light, #F1F5F9 at 35% (rgba(241,245,249,0.35)) in dark. Owner decision 29 Dec 2026: dark 3.03:1 on surface; the drawn 25% was 2.17:1 |
| brand-hover | #9A3412 | #FDBA74 | link and button hover |
| brand-pressed | #7C2D12 | #FB923C | |
| on-brand | #FFFFFF | #0F172A | text and icons on orange, 7.9:1 |
| brand-container | #FFEDD5 | #7C2D12 | tonal buttons (Speak, New budget), tip cards |
| on-brand-container | #7C2D12 | #FFEDD5 | 8.2:1; a bold label inside a tip ("Penny's tip:") is #FDBA74 |
| brand-on-dark | #FDBA74 | #FDBA74 | unchanged; also the Safe-to-Spend arc and its sub-line |
| income | #15803D | #4ADE80 | +amounts, synced tick, sales bars |
| income-container | #DCFCE7 | #052E16 | |
| warning | #B45309 | #FBBF24 | over budget, "nearly used up", Needs a look |
| warning-container | #FEF3C7 | #422006 | offline banner, Check-this rows (ink text on it) |
| error | #B91C1C | #F87171 | errors and destructive actions |
| error-container | #FEE2E2 | #450A0A | |
| info | #1D4ED8 | #60A5FA | |
| info-container | #DBEAFE | #172554 | info notes (ink text on it) |
| scrim | #0F172A99 | #00000099 | black at 60% behind sheets and dialogs |
| cat-food | #C2410C | #FB923C | |
| cat-transport | #1D4ED8 | #60A5FA | |
| cat-airtime | #7C3AED | #A78BFA | |
| cat-given | #BE185D | #F472B6 | |
| cat-bills | #0F766E | #2DD4BF | |
| cat-ajo | #B45309 | #FBBF24 | |
| cat-shopping | #4338CA | #818CF8 | |
| cat-charges | #475569 | #94A3B8 | |
| cat-tile-mix | 12% | 18% | category tile = category colour at this strength over the surface |
| shadow-2 / shadow-3 | see Elevation | none | |

**Dark-mode rules (from the artboards):**
- **No shadows.** The bottom nav, FAB, sheets and dialogs lose their shadow; depth comes from the surface step (canvas → surface → hero) and the 1px outline. Sheets are surface (#111C2E) with 28px top corners, a #334155 handle, over a black 60% scrim.
- **The hero card stays Deep Blue (#1A2B3D)** with #F1F5F9 text, the #FDBA74 arc and sub-line, and gains a 1px #1E2A3D border so it still separates from the canvas. Light-mode navy blocks (announce cards, navy buttons, selected chips) become #1A2B3D too.
- **Selected chips, segments and choice tiles** are #1A2B3D with #F1F5F9 text **and a 1px #94A3B8 border** (2px on large choice tiles), because #1A2B3D on surface alone is only 1.2:1. Unselected: surface or sunken with a #1E2A3D border.
  - **Owner decision, 29 Dec 2026: always.** Every selected option in dark has the `selected-border` (#94A3B8, 6.66:1 on surface), whatever its fill (navy, orange or the tonal orange of a category tile), including screens where an artboard drew none (P4-BudgetNew's period and category options). 1px on chips, segments, period switches and small choice tiles; 2px on large choice tiles (category and "All spending" tiles, 84px and taller). Unselected chips take a 1px `outline` border in dark so selecting one does not shift the row; segments inside a track take a transparent 1px border. Light mode is unchanged (the token is transparent there).
  - **Owner decision, 29 Dec 2026: the fill is always navy.** In dark, every selected chip, segment, period switch and choice tile is the `navy` block (#1A2B3D) with `on-navy` (#F1F5F9) text **and icon**, plus the `selected-border`, as the dark artboards draw it. No selected option in dark keeps an orange (`primary`), tonal orange (`brand-container`) or raised-pill (`background`) fill. On a selected category tile the category icon turns `on-navy` too (the small tinted square stays). Selected segments lose the light shadow, and the light 2px orange ring on the Spent/Received and budget period toggles is dropped in dark. Light mode keeps today's look exactly (soft-orange tiles, orange channel/day chips, the raised white segment). The classes live in `lib/theme/selected.ts`; use them rather than writing the look inline.
- **Inputs** are sunken (#070D18) or surface with an `input-border` border; the focused field takes a 2px #FB923C border.
  - **Owner decision, 29 Dec 2026:** the input border in dark is **#64748B** (`input-border`, 3.59:1 on surface #111C2E, 4.09:1 on sunken), not the drawn #1E2A3D (1.18:1, below WCAG 1.4.11's 3:1 for the edge of a control). It applies to text boxes, the search box, amount fields, selects and textareas only; cards, dividers and list separators keep `outline`. Light keeps #CBD5E1 exactly as before.
- **Toggles off:** sunken track with a 2px #94A3B8 border; on: orange track.
- **Category tiles** use the dark category colour for the icon at full strength, on an 18% tint of that colour. The danger tile (Delete account, Privacy) is #F87171 on #F87171 at 16%.
- **Charts:** the highlighted bar is #FB923C; other bars are `chart-bar` (#F1F5F9 at 35%); empty days are sunken; axis labels and values are ink-muted. Future/disabled day labels are #475569.
  - **Owner decision, 29 Dec 2026:** other bars are #F1F5F9 at **35%** (rgba(241,245,249,0.35), hex #F1F5F959: 3.03:1 on surface), not the drawn 25% (2.17:1). Used by the Insights day bars, the Home spending-pace bars and, in dark, the Business cost bars. With a week-vs-last-week comparison, dark draws this week as `chart-bar` and last week as `chart-bar` at 40%; light keeps navy at 55% and 14%.
- **Illustrations keep their light colours** (the Penny mascot, the empty-state art, the receipt photo) — they are artwork, not UI, and read well on the dark canvas. Device chrome in mock-ups (notification shade, home screen) is not part of the palette.

## Typography

One family, **Inter**, self-hosted, subset to Latin plus the Naira sign **₦ (U+20A6)**, two weights loaded on first paint (400, 600) and 700/800 lazy. One family keeps the first route under the 200 KB budget and maps 1:1 to the mobile app. Fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.

- **Amounts** always use tabular figures (`tnum`) so columns of money line up, and are set one weight heavier than the text around them.
- **Amount Hero (36/700):** the single biggest number on a screen, e.g. safe-to-spend. Only one per screen.
- **Headlines (28 and 22, 700):** screen and section titles. Sentence case, never all caps.
- **Body (16/400) is the minimum for anything a user must read.** 17px body-lg for the Penny Bar and chat. 14px only for secondary details; 12px only for labels and badges.
- **Overline (12/700, +0.08em, uppercase):** small section labels like "TODAY" or "THIS WEEK". The only place uppercase is allowed.
- Respect the user's system font size up to 200%; layouts must reflow, not truncate amounts.

**Naira formatting rules (apply everywhere):**
- Full form: `₦4,500` — symbol attached, comma thousands, no kobo unless non-zero (`₦1,250.50`).
- Compact form for charts and chips only: `₦4.5k`, `₦1.2m`.
- Income: `+₦20,000` in green. Expense: `₦4,500` in ink (no minus sign).
- Never show `NGN` to users. Never show raw kobo.

## Layout

**Mobile first (360 × 640 is the design baseline; test at 320 wide).** Fluid single column, 16px gutters, 8px rhythm (4px half-steps). Primary actions sit in the bottom third of the screen, within thumb reach.

**Breakpoints:**
| Name | Width | Layout |
| --- | --- | --- |
| Compact | < 600px | Single column, bottom nav with centre Add FAB, sheets slide up from the bottom |
| Medium | 600–1023px | Two-column where useful (list + detail), bottom nav, sheets become centred panels max 560px wide |
| Expanded | ≥ 1024px | Navy side rail (248px) + content max 1120px; sheets become right-side drawers 440px wide; Penny Bar pinned at the top of Home |

**App shell (signed in):**
- Compact/Medium bottom nav, 64px + safe-area: **Home · Activity · [＋ Add] · Insights · Budgets**. Settings, profile, groups and help sit behind the avatar on Home (top right).
- Expanded: side rail with the same items plus Settings, Help and the logo at top; a persistent "＋ Add expense" orange button at the top of the rail.
- **Business mode has its own navigation** (Owner decision, 29 Dec 2026). The bar follows the side you are on. For someone with both sides, business screens read **Home · Activity · [＋ Add] · Report · Personal**: Home and Activity are the business's own, the ＋ adds a business entry, Report opens the business Report and "Personal" switches back to the personal side. A business-only person gets **Home · Activity · [＋ Add] · Report · Settings**, where Settings opens Business settings. The designer's artboards (B1-BusinessHome and others) show Insights · Budgets in those places; the owner chose Report · Personal. Settings belongs to both sides and keeps the one you came from. A personal screen never shows business entries, and a business screen never shows personal ones.
- A slim offline/sync banner sits directly under the top bar when needed (see States).

**Density:** generous on Home (glanceable), denser on Activity (scan many rows). Entry rows are 64px; every tap target is at least 48 × 48px with 8px between targets.

## Elevation & Depth

Mostly flat, tonal layering. Depth comes from white cards on the Cloud background and from the navy hero card, not from heavy shadows.

- **Level 0:** background #F8FAFC.
- **Level 1 (cards):** white, 1px #E2E8F0 border, no shadow.
- **Level 2 (sticky bars, FAB, bottom nav):** `0 2px 8px rgba(15,23,42,0.08)`.
- **Level 3 (sheets, drawers, dialogs):** `0 -8px 32px rgba(15,23,42,0.16)` with a scrim of navy at 60%.
- No blur/glass effects (expensive on low-end GPUs). Dark mode has no shadows: lighter surfaces and a 1px outline give the elevation (see Colors, Dark-mode rules).

## Shapes

Friendly, soft, consistent. Interactive controls 12px radius; cards 16px; the hero card 24px; bottom sheets 28px top corners only (the first-run "log your first spend" sheet is a bolder 40px on the top-left corner only, so it reads as a sheet pulled up over the page); chips, FAB and avatars fully round. Never mix sharp and rounded corners in one view. Category icons sit in 40px rounded-square tiles (12px radius) tinted at 12% of the category colour (18% in dark mode).

## Components

### Buttons
- **Primary (orange):** the single main action per view ("Save", "Log it", "Continue"). 52px high, full width on mobile inside sheets.
- **Secondary (navy):** a strong but second action. **Tonal (soft orange):** helpful extras ("Add another"). **Ghost:** low-emphasis ("Skip", "Cancel"). **Destructive (red):** only inside a confirmation dialog.
- Loading state keeps the label and adds a spinner; the button never changes width. Disabled is 40% opacity with the reason shown as helper text nearby.

### The Penny Bar (smart capture input)
- 56px, white, 16px radius, 1px outline, leading orange spark icon, placeholder rotating every few seconds between real examples: "rice 4500", "bus 300 yesterday", "gave mama 5k".
- Trailing mic button (hold to record, tap to toggle) and a paste button that appears when the clipboard holds what looks like a bank alert.
- As the user types, a live preview chip row appears beneath: `₦4,500 · Food · OPay · Today` — each chip tappable to change.
- Enter / "Log it" saves instantly and shows the Confirm Card toast with Undo (10 s).

### Quick-add sheet (the ＋ FAB)
- Opens a bottom sheet (desktop: right drawer) with three tabs as large segmented buttons: **Type · Speak · Paste alert** (Phase 2 adds **Receipt**).
- **Type** shows the Penny Bar plus a large custom amount keypad (3×4, 56px keys, with "000" and "k" keys) for users who prefer tapping numbers; recent categories as one row of chips; channel selector defaulting to last used.
- **Speak** shows a large orange mic button (96px) with a live waveform, language chip (English · Pidgin · Yoruba · Igbo · Hausa), and the transcript appearing as it is understood.
- **Paste alert** shows a paste area that parses on paste and highlights amount, bank and charges it found.
- Expense/Income toggle at the top of the sheet, expense default.

### Confirm Card
White card, 16px radius: category icon tile, amount (amount-md), category name, channel badge, date, optional note. Low-confidence fields are outlined in amber with "Check this". Actions: **Save** (primary), **Edit**, **Undo**. The same card appears in-app, in WhatsApp replies (as text) and in the mobile app.

### Safe-to-Spend Card (Home hero)
Deep blue (#1A2B3D) card, 24px radius: overline "SAFE TO SPEND TODAY", amount-hero in white, a thin orange arc/progress showing budget left this week, and one line of plain context ("₦9,600 left for the week · 3 days to go"). Tapping opens the Budgets view. When no budget exists, it shows "Set a weekly limit" as a tonal button instead of a number.

### Entry row (Activity list)
64px: category icon tile (40px), title (category or merchant, body-md 600), sub-line (channel badge + time, body-sm muted), amount right-aligned (amount-md, tabular). Swipe left reveals Edit / Delete on mobile; long-press opens the row menu; on desktop a hover row menu. Rows group under sticky day headers ("Today · ₦6,300", "Yesterday · ₦2,100"). Unsynced rows show a small cloud-off icon.

### Chips and filters
Rounded 36px chips for category, channel and period filters. Selected = navy with white text. Filter chips live in a horizontal scroller above the list; "More filters" opens a bottom sheet.

### Channel badge
24px tag: tiny channel glyph + name ("OPay", "GTBank", "Cash", "Ajo"). Users pick a colour dot per channel in Settings; bank logos are not used (trademarks and data cost).

### Budgets
Budget card: category icon, name, `₦7,200 of ₦10,000`, progress bar (8px, orange fill, amber when over 90%, amber text "Over by ₦800" when exceeded), period label (This week / This month). Create/edit happens in a bottom sheet with an amount keypad and Week/Month toggle — never asking for a monthly salary.

### Insights and charts
- Week bar chart (7 bars, today highlighted orange, others `chart-bar`: navy at 30%, #F1F5F9 at 35% in dark).
- Category breakdown as a horizontal stacked bar plus a ranked list (no pie charts — hard to read on small screens).
- One "Penny's tip" card per view in soft orange with a single actionable line.
- Every chart has a text summary above it ("You spent ₦4,200 on transport, ₦800 more than last week").

### Assistant ("Ask Penny")
Chat surface opening as a full-height sheet on mobile, right drawer on desktop, deep-linkable at `/assistant`. User bubbles navy, Penny bubbles sunken grey, numbers in bold tabular figures, suggested question chips above the input ("How much on transport this month?"). Answers that come from data show a small "From your entries" footnote that opens the matching filtered list.

### Navigation
Bottom nav: 5 slots, icons 24px with 12px labels always visible (never icon-only). Active item orange icon + label with a 4px orange dot above. The centre ＋ is a 60px orange FAB raised 12px above the bar.

### Sheets, drawers and dialogs
- **Bottom sheet:** 28px top radius, drag handle (36×4px), snaps to content height / 90%. Swipe down, scrim tap, back button and a visible ✕ all close it. Unsaved input asks "Discard this entry?" before closing.
- **Right drawer (desktop):** 440px, same content as the mobile sheet.
- **Dialog:** centred, 400px max, for irreversible actions only.

### Feedback
- **Toast/snackbar:** navy, bottom-centre above the nav, 4 s, max one at a time, with an action ("Undo").
- **Inline validation:** under the field, on blur, in plain words ("Add an amount, e.g. 4500").
- **Skeletons** for loading lists and cards; never a full-page spinner.

### Empty states
Each has a small custom illustration in navy/orange line style, one sentence and one action. Example Activity: "Nothing logged yet. Try saying 'bus 300'." with a mic button.

## Do's and Don'ts

- Do keep one orange primary action per view; everything else is navy, tonal or ghost.
- Do show expenses in navy ink; don't colour spending red.
- Do make every amount tabular and formatted `₦4,500`; don't show NGN, raw kobo or minus signs on expenses.
- Do use bottom sheets for quick, reversible tasks; don't open a new page for anything a user does many times a day.
- Do confirm every captured entry with the Confirm Card and offer Undo; don't silently save AI-parsed data.
- Do label every icon; don't use icon-only navigation or icon-only buttons without an accessible name.
- Do write for a 12-year-old reading level in plain English (Pidgin where chosen); don't use finance jargon (no "liquidity", "allocation", "expenditure").
- Do keep orange text off navy (use #FDBA74 instead); don't put #C2410C text on #0F172A or #1A2B3D.
- Do design every screen for offline first; don't block logging on a network call.
- Don't use gradients, glassmorphism, heavy shadows, autoplay video, or stock photos of happy people with phones.
- Don't show anything that suggests PennyPlan holds money: no balances "in PennyPlan", no send/withdraw/fund buttons, no card graphics.
- Don't stack a dialog on top of a sheet; close the sheet first, then show the dialog.
- Don't use more than two type weights in one component.

## Interaction model: pages vs sheets vs dialogs

PennyPlan keeps the number of pages small for speed, while still giving search engines real public pages to index.

**Rule of thumb**
| Use | When | Examples |
| --- | --- | --- |
| **Page (own URL)** | A place the user goes to and stays; needs scrolling through many sections; must be indexable or shareable | Public: landing, features, pricing, help articles, blog, privacy, terms. App: Home, Activity, Insights, Budgets, Settings, Group detail |
| **Bottom sheet / drawer** | Quick, reversible, repeated many times a session; context behind it matters | Quick add, Confirm/edit entry, entry detail, filters, category picker, channel picker, budget create/edit, voice capture, paste alert, notification settings sections, share recap |
| **Dialog** | Irreversible, high-stakes, needs focused reading | Delete entry (if no undo possible), delete account, sign out of all devices, disconnect WhatsApp, discard unsaved entry |
| **Full-screen flow** | Multi-step and ordered | Onboarding (max 4 steps), WhatsApp linking + verification, data export, first-run 7-day challenge intro |

**URL-addressable sheets:** every sheet updates the URL with a query param (e.g. `/home?sheet=add&tab=speak`, `/activity?entry=<id>`). This makes the Android back button close the sheet instead of leaving the app, lets reminders and WhatsApp links deep-link straight into "add expense", and maps cleanly to Expo Router modals later.

**Public pages are server-rendered and indexable; app screens are not indexed** (`noindex`). SEO comes from the marketing site, help centre and blog, not from app views.

## Screen inventory (Phase 1)

**Public (indexable):**
1. Landing — hero with the Penny Bar demo ("Type 'rice 4500' and watch"), the three capture ways (type, speak, WhatsApp), channel badges showing "all your money in one place", privacy promise ("We never hold your money"), install/start CTA.
2. Features, Pricing (Free vs Premium), For organisations (cooperatives, employers, MFBs), Help centre (article list + article page), Blog, Privacy, Terms, Contact.

**Auth and onboarding (full-screen flow, deep blue background, at most 4 setup screens; sign-in is its own page before them):**
1. Sign in — phone number (OTP) primary, Google secondary.
2. Name + language (English, Pidgin, Yoruba, Igbo, Hausa as large tiles).
3. "How does money come in?" — Daily · Weekly · Monthly · It varies (tiles with icons).
4. "Where does your money live?" — multi-select channel chips (OPay, PalmPay, Moniepoint, Kuda, GTBank, Access, Zenith, First Bank, UBA, Cash, Ajo, Other).
**Business paths.** Screen 1 (name + language) also asks "What will you use PennyPlan for?" with three large tiles, one choice, none preselected: **My spending · My business · Both** (the same tile as the language tiles).
- My spending: the screens above, unchanged.
- My business (3 screens): name + use · your business (name, start date, optional money put in) · log a first sale. Lands on the Business home.
- Both (4 screens): name + use · your business · your own money (income tiles, with places money lives as an optional row) · log a first sale. Lands on the Business home.

Then land on Home with the Penny Bar focused and a coach-mark: "Log your first spend. Try 'airtime 500'." Goal: first entry in under 60 seconds.

**App:**
- **Home:** greeting + avatar, Safe-to-Spend Card, Penny Bar, today's entries (last 5), this week vs last week mini bar chart, Penny's tip, Coin Stack streak.
- **Activity:** search, filter chips, grouped entry list, export from the overflow menu.
- **Insights:** period switcher (Week · Month), summary sentence, week bar chart, category breakdown, channel breakdown, weekly digest archive, "Ask Penny" entry point.
- **Budgets:** overall weekly/monthly limit, category budgets list, "Add budget" sheet.
- **Settings:** profile, language, money channels, categories, notifications (per type, quiet hours, channels), WhatsApp link, appearance (System · Light · Dark), privacy & data (export, delete account, consent choices), help, about.
- **Assistant:** sheet/drawer, deep link `/assistant`.

**Phase 2 (design the slots now):** Receipt tab in Quick add; Groups (ajo) list + group detail page with members, contribution schedule and payout order — always labelled "PennyPlan only keeps the record. No money passes through us."; Organisation invite flow; Premium upgrade sheet.

## Iconography

- Custom set on a 24px grid, 1.75px stroke, rounded caps and joins, 2px corner radius, outline style; filled variant only for the active nav item.
- Category icons are drawn for Nigerian life: Food (pot), Transport (danfo bus, keke, okada, ride-hail car variants), Airtime & Data (phone with signal), Money given (hand passing a note), Bills & rent (house with bolt), Ajo (circle of three people), Shopping (market basket), Bank/POS charges (POS terminal), School fees, Church/Mosque giving (neutral "giving" heart-hand, no religious symbols by default), Business stock (crate), Health, Other.
- **Approved icon map (lucide-react, the stand-in until the custom set is drawn).** One icon per meaning; no icon is ever used for two things (`components/pp/category-icons.test.ts` enforces it). The web maps by category key, never by the API's generic `icon` string.
  - Food `CookingPot` · Transport `Route` · Bus `BusFront` · Keke `CarTaxiFront` · Okada `Bike` · Ride-hailing `MapPinned` · Airtime & data `SmartphoneCharging` · Money given `HandCoins` · Family support `UsersRound` · Gifts `Gift` · Church / mosque giving `HandHeart` · POS & bank charges `BadgePercent` · Ajo & contributions `Handshake` (not a piggy bank: PennyPlan never holds savings) · Rent `KeyRound` · School fees `Backpack` · Business stock `Boxes` · Shopping `ShoppingBasket` · Light, water & gas `PlugZap` · Health `Pill` · Other `CircleEllipsis`.
  - Income: Salary / wages `Briefcase` · Business sales `Store` · Money received `HeartHandshake` · Other income `CirclePlus`.
  - Business (the phone app's icons, B1-AddCost and the business rows; added 29 Dec 2026): Stock `Package` · Packaging `ShoppingBag` · Transport `Truck` · Gas & fuel `Flame` · Rent `KeyRound` · Staff `UsersRound` · Equipment `Wrench` · Marketing `Megaphone` · Fees `CirclePercent` · Other `CircleEllipsis` · added 30 Dec 2026 (owner: more cost categories, so fewer costs fall to Other): Delivery & dispatch `Bike` · Light & power `Zap` · Data & airtime `Wifi` · Repairs `Hammer` · Supplies `SprayCan` · Water `Droplet` · Levies & tax `Ticket` (the council/market ticket; not `Landmark`, which is Bank) · Spoilage `PackageX` (not `Trash2`, which is Delete) · Sale `Store` · Money put in `ArrowDownToLine` · Money taken out `ArrowUpFromLine` · Info note `Info` · When (date row) `Calendar` · Email the statement `Mail` · Back `ChevronLeft`. These are business-only meanings: a business cost tile never sits beside a personal category tile, so `KeyRound`, `UsersRound`, `CircleEllipsis`, `Store` and `Bike` keep the same meaning (rent, people, other, a sale, a motorbike: okada on the personal side, the dispatch rider on the business side) on both sides.
  - Business cost colours (existing `cat-*` tokens only, no new token): Stock, Packaging `cat-shopping` · Spoilage `cat-food` · Transport, Delivery `cat-transport` · Rent, Gas & fuel, Light & power, Water `cat-bills` · Data & airtime, Marketing `cat-airtime` · Staff `cat-given` · Supplies `cat-ajo` · Equipment, Repairs, Fees, Levies & tax, Other `cat-charges`.
  - Cost tiles (B1-AddCost): eighteen, four to a row, in this order: Stock, Packaging, Transport, Delivery & dispatch · Gas & fuel, Light & power, Data & airtime, Rent · Staff, Repairs, Equipment, Supplies · Marketing, Water, Levies & tax, Fees · Spoilage, Other. A name may wrap to two lines (never cut off with …); every tile in a row keeps the same height.
  - App: Penny Bar and AI-assisted marker `Sparkle` · Voice `Mic` · Paste alert `ClipboardPaste` · Streak `Coins` · Safe to spend `Gauge` · Tip `Lightbulb` · Ask Penny `MessageCircleQuestion` · Nav `LayoutDashboard` (Home), `NotebookText` (Activity: the money diary), `ChartNoAxesCombined` (Insights), `SquareChartGantt` (Budgets: progress bars, a plan and never a pot of money), `SlidersHorizontal` (Settings), `FileText` (Report), `ArrowLeftRight` (Personal) · Nav icons must be closed shapes so the active tint fill reads cleanly · Add `Plus` · Offline `WifiOff` · Waiting to send `CloudOff` · Sending `RefreshCw` · All saved `CircleCheckBig` · Check this `TriangleAlert` · Settings `SlidersHorizontal` · Profile `CircleUserRound` · Language `Languages` · Appearance `SunMoon` · Notifications `BellRing` · Privacy `ShieldCheck` · Export `FileDown` · Delete `Trash2` · Help `LifeBuoy` · WhatsApp `MessageCircle` · Cash `Banknote` · Bank `Landmark` · Wallet app `Smartphone` · Undo `Undo2` · Edit `Pencil` · Filter `ListFilter` · Search `Search` · Close `X` · Date `CalendarDays`.
- Dark-mode colours for icons (category, status, nav) are in the Colors table; none are "derived" any more.
- The PennyPlan "spark" (a small four-point orange star) marks AI-assisted things: the Penny Bar, Ask Penny, parsed fields.
- Ship as an SVG sprite / React components (web) and react-native-svg components (mobile) from the same source files.

## Motion

- Purposeful and short: 150 ms for taps and toggles, 220 ms for sheets and drawers, 300 ms max for anything. Easing `cubic-bezier(0.2, 0, 0, 1)`.
- Saving an entry: the Confirm Card drops into the list and the Safe-to-Spend number counts down to its new value (400 ms).
- Streak: a coin drops onto the stack once per day, never more.
- Respect `prefers-reduced-motion`: replace movement with fades.
- No looping animations on idle screens (battery and data).
- **One exception: the opening intro** (mobile P1-Splash, owner decision 27 Dec 2026). It may run about 2 s as one choreographed sequence (chips drift in, the mark's coins pop, a ripple, the wordmark rises), because it is the brand moment, not a response to a tap. Its rules: it plays only on a cold start from the launcher, never when a link, share, widget or notification opened the app; a tap anywhere skips it; it never adds more than about 2 s before the app is ready; it never loops; under reduced motion it shows the final frame at once with no wait. Every other animation, including the onboarding Setting up screen, keeps the 300 ms limit per piece (pieces may be staggered).

## Content and voice

- Plain, warm, short. Second person. Sentence case. Numbers as digits.
- Celebrate the habit, not frugality: "3 days logged in a row" not "You saved money!".
- Overspending copy is factual and kind: "You're ₦800 over your food limit this week. Want to adjust it?"
- Error copy says what happened and what to do: "Couldn't save — no network. We'll keep it and sync when you're back online."
- Pidgin mode uses natural Pidgin reviewed by native speakers, e.g. "Wetin you spend money on?" / "E don enter." Never machine-translated without review.
- Every screen that touches data shows the trust line where relevant: "Only you can see your entries."

## States

Every component and screen is designed in these states: default, loading (skeleton), empty, error, offline, success, and long-content (₦12,450,000 amounts, long merchant names, 200% text).
- **Offline:** amber banner "You're offline. Entries are saved on this phone." Logging works fully; the unsynced count shows ("2 waiting to sync").
- **Syncing / synced:** small cloud icon in the top bar; never block the UI.
- **Needs a look (refused by the server):** amber `TriangleAlert` (the 'Check this' icon) on the entry row instead of `CloudOff`, a warning-container card on Home with the reason in plain words and 'Fix it'; the header sync mark shows the same amber 'Check this' state and opens On this phone; never red, never the word 'failed'.
- **Failed parse:** Confirm Card with empty fields outlined amber and focus on the first one.
- **Quota reached (free voice/receipts):** friendly tonal card explaining the daily limit, typing still free, optional upgrade.

## Accessibility

- WCAG 2.2 AA minimum: 4.5:1 text contrast (palette above is pre-checked), 3:1 for icons and boundaries, visible 2px orange focus ring with 2px offset.
- 48px touch targets, 8px spacing; no gesture-only actions (swipe always has a menu equivalent).
- Screen-reader labels read amounts naturally ("four thousand five hundred naira, food, OPay, today").
- Supports system text scaling to 200% and landscape.
- Language attribute switches per chosen language; voice input always has a typing alternative and vice versa.
- Colour is never the only signal (icons + text for categories, over-budget, income).

## Performance budget (design constraints)

- First route under 200 KB gzipped JS; interactive under 5 s on 3G on a 2 GB-RAM Android.
- Icons as one SVG sprite; illustrations as small inline SVG (< 8 KB each); no hero photos in the app; landing images in AVIF/WebP, lazy loaded.
- One font family, subset, `font-display: swap`.
- Animations on `transform` and `opacity` only.

## Web to mobile parity (Expo)

- Tokens in this file export to Tailwind (web) and a TypeScript theme object (React Native) from the same source (`npx @google/design.md export`).
- Same information architecture: bottom tabs (Home, Activity, ＋, Insights, Budgets); sheets map to Expo Router modal routes with the same names as the web query params.
- Same components by name and props: `PennyBar`, `ConfirmCard`, `SafeToSpendCard`, `EntryRow`, `ChannelBadge`, `BudgetCard`, `CoinStack`, `QuickAddSheet`.
- Mobile adds: home-screen widget (Penny Bar + safe-to-spend), haptics on save (light) and on errors (medium), native share sheet for the weekly recap, Android SMS alert capture (only after Play approval) surfaced through the same Confirm Card.

## Prompting Stitch with this file

Generate screens one at a time, mobile (390 × 844) first, then the desktop variant. Example prompts:
1. "Home screen, signed in, irregular-income user with a weekly budget, 3 entries today, light mode."
2. "Quick add bottom sheet, Speak tab active, Pidgin selected, transcript 'I buy rice 4500 for market'."
3. "Activity list grouped by day with filter chips, one unsynced entry, offline banner visible."
4. "Onboarding step 4: where does your money live, multi-select channel chips."
5. "Same Home screen in dark mode" and "Home screen at 1280px with navy side rail and Penny Bar pinned at top."
Reject any output that adds gradients, red expense amounts, money-transfer buttons, pie charts, or orange text on navy.
