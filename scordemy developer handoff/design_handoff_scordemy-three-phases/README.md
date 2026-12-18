# Handoff: Scordemy — Product in Three Phases

## Overview

This bundle is the design reference for **"Scordemy in Three Phases"** — a single long-form visual document that explains the Scordemy LMS product roadmap to a non-technical audience (founders, internal team, partners).

It divides the entire product into **three phases**, each framed as a finished, sellable thing rather than a date range:

| Phase | Accent | Promise (the headline the phase must earn) |
|---|---|---|
| **Phase one** | Blue `#1B60D8` | *The product can take money.* Sign up → pay → study a course in order → sit a real test → staff can run it. |
| **Phase two** | Green `#0F7F4B` | *It stops being content and starts teaching.* Timestamped doubts → teacher brief → live answer → deep-linked push; journey plan; free-users ranked into leads; counselor 360. |
| **Phase three** | Violet `#5B54C8` | *Ready for a real Sunday, in a second language.* AI drafts with human approval, 10k-concurrency test, Assamese QA, parent view, release checklist. |

The document contains **no dates, no week counts, no effort estimates** — that is deliberate and must be preserved. Phase ordering is presented as a dependency argument (each phase relies on data or structure the previous one creates).

It is a **static, scrolling document** with **22 mockups**: 16 mobile phone screens and 6 desktop admin-console screens, each annotated with numbered callout pins that correspond to a numbered list next to the mockup.

---

## About the Design Files

The files in this bundle are **design references created in HTML** — they show the intended look, copy and layout. They are **not production code to copy directly**.

The task is to **recreate these HTML designs in the target codebase's existing environment** using its established patterns, component library and styling approach — not to ship these HTML files.

If no target environment exists yet, the recommended baseline (from the Developer Handbook) is:

- **Mobile app:** React Native (Expo) + TypeScript
- **Web / admin console:** Next.js (App Router)
- **API:** Node (NestJS) or Laravel, REST + WebSocket
- **Database:** PostgreSQL + pgvector
- **Styling:** the token set in *Design Tokens* below; Figtree / JetBrains Mono / Noto Sans Bengali

The mockups in this bundle were hand-built static markup using the **real Scordemy design tokens** (blue/mint palette, Figtree, soft blue→mint gradient, floating pill bottom nav, the Journey "Today's plan" card, the icon paths from the prototype's `ui.jsx`). Treat them as **hi-fi screen specifications**, not as artwork.

**Two distinct pieces of work live in this bundle:**

1. **The document itself** (the long scroll explainer) — a marketing/communication artifact. Recreate in the web stack, or ship the HTML as-is if it is only ever a shareable link.
2. **The 22 product screens shown inside the mockups** — these are the actual product UI for four roles (student, teacher, counselor, admin) plus a parent view. These are what engineering builds against.

---

## Fidelity

**High-fidelity (hifi).**

- Final hex colours, final typography, final spacing, final copy.
- Mockups are pixel-intended: sizes in this README are the values used in `plan.css` and are authoritative.
- Recreate the UI pixel-perfectly using the codebase's existing libraries. Where the codebase already has a component that matches (button, chip, card, ring), use it; match the visual values given here.
- Interactive states are included where shown (selected options, disabled states, locked items). Several screens are **static representations of a state** (e.g. "mock test in progress, question 18 of 25") — the underlying behaviour must be implemented from the product logic, not inferred from the still image alone.

---

## How the deliverable is structured (reading pattern)

Every phase uses the identical pattern — keep this rhythm in any recreation:

```
PHASE HEADER          rounded panel, phase-coloured wash
  · eyebrow "Phase one · of three"
  · h2  — the promise headline
  · promise paragraph (with one bolded key phrase)
  · tag row (5 short chips)
  · "why" paragraph (top-bordered, muted)

DONE-WHEN GRID        3-up cards; each = small label "Done when" + bold sentence + one line

FEATURE BLOCKS        one per capability, separated by dashed top border
  ├ text column       role chip + mono feature ref → h3 → plain description
  │                    → "Why it matters to the business" box (accent left border)
  │                    → "What it feels like for the person" box (grey left border)
  │                    → numbered callout list
  └ mockup column     phone (330×700) or admin browser (max 952 wide) + caption
```

**Layout rules as built:**

- `.feat` is a 2-column CSS grid: `minmax(0,1fr) auto`, `gap: 40px`, `padding: 46px 0`, `align-items: start`, separated from the previous block by `1px dashed var(--line)`.
- `.feat.wide` switches to a single column. It is used when a feature ships **two** mockups side by side, **or** when the mockup is an admin browser screen.
- **Admin browser mockups are always `.feat.wide`** (full row). They are dense screens typeset at 8.5–9.5px; at column width they became unreadable. When two admin mockups belong to one feature they are **stacked vertically** (`.feat-mock.stack`), never side by side.
- Phone mockups alternate sides: text-left / mock-right by default, reversed (`flip`) on selected Phase 2 and Phase 3 blocks to create rhythm. Alternation is a styling choice, not a semantic one.
- Text column is capped at `max-width: 560px` (820px in wide blocks).
- Breakpoint: at `max-width: 980px` every `.feat` collapses to a single column.

**Reading-order requirement:** a reader must be able to take one phase, read only its header, and understand what becomes true. The "Done when" grid exists for that. Do not remove it.

---

## Screens / Views

> All mockups live inside the document. Screen names below match the caption printed under each mockup.

### Shared chrome

#### Phone frame — `.phone`

| Property | Value |
|---|---|
| Size | **330 × 700 px** (fixed, `flex: none`) |
| Outer radius | 46px |
| Frame padding | 9px |
| Body | `#0A0F16` |
| Outline | `1.5px solid #2B3440`, offset −1.5px |
| Shadow | `0 28px 60px rgba(20,80,150,.22)` |
| Inner screen | radius 38px, overflow hidden, background `--grad` |
| Dynamic island | 84 × 22px, `#05080C`, radius 14px, centred at top 14px, `z-index: 80` |
| Status bar | height 38px, padding `0 22px 5px`, mono 11px weight 700, time "9:41" + signal/wifi/battery icons; `.dark` variant renders white |
| Bottom nav | `.p-tab` — white pill, `margin: 0 10px 11px`, padding `6px 3px`, radius 20px, `rgba(255,255,255,.95)`, border `1px solid #fff`, shadow `0 -2px 18px rgba(23,86,160,.13)` |
| Tab item | column, 8.5px weight 700, icon 14px; active = `color: var(--blue)` + `background: var(--blueL)`, radius 12px, padding `4px 7px` |
| Nav items | Home · Journey · GK · Mocks · You — show 5 items, active changes per screen |

#### Admin browser frame — `.bw`

| Property | Value |
|---|---|
| Width | fluid, `max-width: 952px`; renders **687–952px** inside the document. Never let it fall below ~680px — text drops to unreadable |
| Radius | 15px, outline `1px solid var(--line)` |
| Shadow | `0 28px 64px rgba(20,80,150,.2)` |
| Chrome bar | height 34px, `#E9EDF3`, bottom border `1px solid #DDE3EC`, three 9px dots, centred URL pill (max 430px, mono 10px) |
| Sidebar | width **166px**, gradient `linear-gradient(178deg,#1B60D8 0%,#2C74E0 58%,#2E8B84 168%)`, white 86% text; brand row; group labels 8px uppercase; links 10.5px weight 600; active link `rgba(255,255,255,.18)` + white |
| Main area | `padding: 14px 16px`, `display:flex; column; gap: 11px`, `overflow: hidden` |
| KPI card | white, `1px solid var(--line)`, radius 10px, padding `9px 10px`; label 8px uppercase; value 16px weight 800; delta 8.5px weight 700 green (or amber `.amber`) |
| Panel | white, `1px solid var(--line)`, radius 11px; header bar `#FAFCFE`, 9.5px uppercase weight 800, padding `8px 11px`, bottom border `var(--line2)` |
| Table `.pt` | 9.5px; th 8px uppercase `var(--mut2)`, padding `6px 11px`; td padding `6px 11px`, bottom border `var(--line2)` |
| Tiny chip | height 16px, padding `0 6px`, radius 5px, 8px weight 800 |
| Toggle | 26 × 15px, radius 9px, `var(--green)` on / `var(--line)` off, 11px white knob |
| Field | height 22px, `1px solid var(--line)`, radius 6px, 9.5px mono weight 700 |

> At `max-width: 860px` the `.bw` is scaled with `zoom: .58` (`.42` below 560px) rather than reflowed.

#### Callout pin — `.pin`

- 22 × 22px circle, `position: absolute`, `z-index: 95`, `background: #fff`, `border: 2px solid var(--accent)`, text = accent, mono 10.5px weight 700.
- Shadow `0 4px 12px rgba(10,30,60,.28), 0 0 0 3px rgba(255,255,255,.55)`.
- Pins are positioned **inside the mockup root** using absolute `top`/`left` px. They must always sit inside the frame. (Frames are fixed-size, so px positions are stable. If a frame ever becomes fluid, convert to percentage positions.)
- Every pin number must match the numbered list item beside the mockup. Counts per mockup: 2–4 pins.

#### Mockup caption — `.mcaption`

11.5px, `var(--mut2)`, weight 600, centred, `margin-top: 9px`.

---

### Phase one — "The product can take money." · accent `#1B60D8`

#### 1. Sign in · phone and code only — `P1.login` · 2 pins

- **Purpose:** account creation with zero form. Phone number → six-digit code. The number implicitly decides the role.
- **Layout:** full-bleed soft gradient hero filling the phone, no tab bar. Left-aligned content column: 44px brand mark → wordmark → explanatory line → phone field → 6 OTP boxes → resend row → primary button → privacy line → bottom note.
- **Components:**
  - Brand mark 44×44, radius 13, `background: var(--blue)`, white 20px weight 800 "S", shadow `0 8px 20px rgba(27,96,216,.28)`.
  - Wordmark 18px weight 800, letter-spacing −0.02em.
  - Phone field: height 46, radius 12, `background:#fff`, `border:1.5px solid var(--blue)`, focus glow `0 0 0 4px var(--blueL)`; `+91` prefix 12px weight 800, divider 1px, number 14px weight 700 monospaced-ish, caret 2×18px `var(--blue)`.
  - OTP: 6 boxes, `flex:1`, height 50, radius 11, white, `1.5px solid var(--line)`, mono 18px weight 700.
  - Resend row 9px: "Code sent to your phone" / "Resend in 0:24" in blue weight 800.
  - Primary: `.btnp` height 36? — in this mock it is the standard `.btnp` (36px height in mockups; blue, radius 11, 12.5px weight 800, shadow `0 5px 14px rgba(27,96,216,.22)`).
  - Bottom note with shield icon in green: "Your number decides what you can see".
- **Copy (exact):** *"Scordemy" · "Learn for Assam's government exams, in Assamese and English." · "Your phone number" · "No password. We send a 6-digit code." · "Verify & continue" · "One phone, one account. Signing in on a new phone signs out the old one."*
- **Pins:** 1 → phone field; 2 → OTP boxes.

#### 2. Home · a student who has paid — `P1.home` · 3 pins

- **Purpose:** the screen that decides whether a paid student returns tomorrow. Opens on unfinished work.
- **Layout:** soft-hero header (gradient + two mint blooms) containing avatar row → streak/batch chips → "Continue where you stopped" card. Below: instalment card, a 2×2 tile grid, a "Today's current affairs" row.
- **Components:**
  - Avatar 34px circle, `var(--blue)`, white 14px weight 800 initial.
  - Streak chip: green tint `var(--greenL)`, flame icon 10px, height 23.
  - Batch chip: blue tint, layers icon, height 23.
  - Continue card: `.pc` padding 8, thumbnail 60×44 radius 9 with blue gradient + play icon, title 11px weight 800, progress bar 5px, % pill 9px weight 800 `var(--blueL)`.
  - Instalment card: green-tinted gradient `linear-gradient(120deg,#EAF8F0,#F9FDFB)`, border `#CDEBDC`, 28px calendar tile, copy 11px bold `#0B4A2E` + 9px `#3E6B57`, "Pay" pill 26px tall `var(--green)`.
  - Tile grid: 2 columns, gap 7, `.pc` padding 9, `min-height: 64`; 24px icon tile tinted `c + '18'`; label 11px weight 700; sub 9px muted.
  - GK row: date block "27 / NOV", "NEW" chip, title 10px weight 700.
- **Copy:** *"Good evening / Ankita" · "12-day streak" · "ADRE 3.0 · Batch II" · "Continue where you stopped · General Science · Video 2 · Work, Energy & Power · 46%" · "Next instalment ₹1,000 · Due 5 Jan · keeps your access active · Pay" · tiles: "GK today / 4 new", "Mock tests / 1 this week", "My batch / 3 courses", "My doubts / 2 open" · "Today's current affairs · Open book · Assam Cabinet approves Orunodoi 3.0 expansion".*
- **Pins:** 1 → continue card; 2 → instalment card; 3 → tile grid.

#### 3. My batch · course in study order — `P1.timeline` · 3 pins

- **Purpose:** a paid batch is an ordered study path, not a folder. Shows completion ring, course tabs, then a vertical timeline of video / PDF / mock / session items with locks.
- **Layout:** heading → course summary card (ring + name) → pill tab row → timeline. Timeline has a 2px vertical rail at `left: 8px`, items indented 22px, each with a node on the rail.
- **Components:**
  - Completion ring: `.ring` 40px, conic-gradient progress, inner white disc with mono %.
  - Course tabs `.chip` 22px: active blue `b`, inactive outline `o`.
  - Video row: node 18px radius 6 — blue (current), green (done, check icon), `var(--line2)` + lock (locked). Card padding 9; eyebrow "VIDEO n · dur · chapters" 9px; title 11px weight 800; progress bar + % or the locked chip "Unlocks after the mock".
  - Non-video row: dashed-border tinted slab (`c + '0D'` bg, `c + '55'` border), icon 12px in item colour — PDF `#0E7490`, mock `#7A4FD6`, session `#C2410C` — title 10px weight 700, meta 9px muted, chevron.
  - Node shapes on rail: circle for PDF, rounded square for mock, rotated square for session.
- **Copy:** *"ADRE 3.0 · Batch II · General Science · Kaushik Sir · 5 videos" · "VIDEO 1 · 48 min · 4 chapters · Laws of Motion · 100%" · "Laws of Motion — notes · PDF · 12 pages" · "VIDEO 2 · 52 min · 3 chapters · Work, Energy & Power · 46%" · "Mock test · Motion & Energy · 25 Q · 30 min · opens 30 Nov" · "Doubt session · Video 1 · Sat 29 Nov · 6:00 PM" · "VIDEO 3 · Gravitation · Unlocks after the mock".*
- **Pins:** 1 → ring card; 2 → video row; 3 → dashed item.

#### 4 & 5. Player · chapters, notes, resume + Notes · watermarked — `P1.player` + `P1.notes` · 3 + 3 pins (paired, `.feat.wide`)

- **Purpose:** one lesson at a time — the video with chapters, and its notes — with honest watch measurement and a per-student watermark.
- **Player layout:** dark video block (`#08111C`), 150px "video" area with a radial dark-blue gradient and a centred white pause button; custom scrubber overlaid at the bottom (track `rgba(255,255,255,.28)` 4px, fill `var(--blue2)`, 10px white thumb, two 8px doubt markers: amber = pending, green = answered); meta block below in white-on-dark with 3 stat chips; then Chapters list; then a notes card.
- **Player components:**
  - Time row mono 9px: "15:04 … 52:00".
  - Meta: "General Science · Video 4", title 13px weight 800, chips 19px on `rgba(255,255,255,.14)`.
  - Chapter rows: 18px index square (active = `var(--blue)` bg, white number), title 10px bold, mono timestamp 9px. Active row `background: var(--blueXL)` and blue title.
  - Notes card: blue-tinted gradient, download icon, "Chapter notes · PDF · Your number is printed on each page · Open".
- **Notes layout:** page sheet — white card radius 14, full height, padding `14px 13px`, with a rotated repeating watermark behind at 5.5% opacity: `98640 12345 · 27 NOV` repeated, rotated −24°, centred, weight 800, 19px, line-height 2.4. Content: eyebrow "Chapter 2 · Page 3 of 12", title "Newton's laws, in one page" 13px weight 800, three paragraphs 10px / 1.62, an "Exam tip" callout (dashed border, `var(--blueXL)` bg), 5-segment page progress, "Read 3 of 12".
- **Pins:** player 1 → scrubber; 2 → chapter list; 3 → notes card. Notes 1 → header; 2 → watermarked page; 3 → progress.

#### 6. Mock test · in progress — `P1.mock` · 3 pins

- **Purpose:** a timed test that behaves like the real exam — server-authoritative countdown, autosave, negative marking, closed tests stay closed.
- **Layout:** header row (test name + "Question 18 of 25" + countdown chip) → thin progress bar → question card → four option rows → question palette (25 cells, 9 per row) → two action buttons + reassurance line.
- **Components:**
  - Countdown: dark `var(--ink)` chip, white mono 12px weight 700, radius 9, padding `4px 8px`.
  - Progress bar 4px, `var(--violet)` fill (mock screens use the violet accent).
  - Question card `.pc` padding 11: marks chip `+1 · −0.25` violet, topic 9px right-aligned, stem 12px line-height 1.5 weight 700.
  - Options: rows radius 11, padding `9px 10px`, `1.5px solid var(--line)`. Selected: bg `var(--blueL)`, border `var(--blue)`, key circle filled blue with white letter.
  - Palette cells: 19px tall, radius 5, 8.5px weight 800; states — current = `var(--ink)` bg + 2px blue outline, marked = amber tint, answered = green tint, untouched = `var(--line2)`.
  - Buttons: ghost "Mark for review" (32px, 11px) + violet "Save & next" (flex 1.1).
- **Copy:** *"Mock test · Motion & Energy · Question 18 of 25 · 18:42" · "A body of mass 2 kg moving at 4 m/s is brought to rest in 2 s. What is the magnitude of the retarding force?" · A 2 N / B 4 N / C 8 N / D 16 N (B selected) · "Question palette · 12 answered · 1 marked" · "Answers save automatically. The timer is on our server — closing the app does not stop it."*
- **Pins:** 1 → question area; 2 → palette; 3 → actions.

#### 7. Mock result · released — `P1.result` · 3 pins

- **Purpose:** a score, a rank, and the two videos to watch tonight.
- **Layout:** violet-tinted hero (score + rank, chips) → topic-wise bars card → amber "Two chapters need work" card with CTA.
- **Components:** score 31px weight 800, letter-spacing −0.03em, "/50" suffix 14px muted; rank 14px weight 800 violet; chips: "Top 15%" green, "Accuracy 68%" blue, "−3.5 negative" red; topic bars 5px with per-topic colour (green / blue / amber / red) and right-aligned %; amber card `linear-gradient(120deg,#FFF8EC,#fff)`, border `#F7E0B4`, spark icon, title 10px weight 800 `var(--amberInk)`, body 9px `#6B5124`, amber CTA 29px.
- **Copy:** *"Weekly General Test #6 · 22 Nov" · "Your score 31.5/50" · "Rank 1,204 of 8,410" · "Motion 88% · Energy 72% · Gravitation 41% · Light 24%" · "Gravitation and Light lost you 11 marks. Both have a video above 60% of the batch has already finished." · "Watch the two videos tonight".*
- **Pins:** 1 → score/rank; 2 → topic bars; 3 → recommendation.

#### 8. Admin · course timeline and unlock gate — `P1.builder` · browser · 3 pins

- **Purpose:** staff build the ordered course, set the release date and the "next video unlocks after this test" rule.
- **Layout:** header (title, sub, Published chip, Add item) → 2-col grid: `minmax(0,1fr) 208px`. Left: ordered list of 6 draggable rows. Right: "Unlock gate" panel, "Release" panel, amber "Access rule" note.
- **Components:** rows padding `6px 7px`, radius 7, drag handle icon, 19px type icon tile, title 9.5px weight 700, sub 8.5px muted, status tiny chip; the mock row is highlighted (`var(--blueXL)` + `1px solid var(--blueL)`). Toggles + field values in the right column.
- **Copy:** *"General Science · Timeline · ADRE 3.0 · Batch II · 5 videos · 3 PDFs · 2 mocks" · items Video 1 Laws of Motion (Live), Notes PDF (Live), Video 2 Work, Energy & Power (Live), Mock · Motion & Energy (Scheduled), Video 3 Gravitation (Draft), Doubt session · Video 1 (Scheduled) · "Unlock gate: Mock must be submitted / Pass mark 40 % / Next video locked until Mock sent" · "Release: Visible from 3 Dec, 6 AM / Notify students / Free preview" · "Only students with a live grant see this. Grants end on a date and time."*
- **Pins (px, top/left):** 1 → `(118, 6)` list; 2 → `(290, 380)` unlock rule; 3 → `(214, 520)` release panel. **Pin 3 must not exceed left: 520** — the frame can render as narrow as 687px.

#### 9. Admin · payments, instalments, access — `P1.payments` · browser · 3 pins

- **Purpose:** money lands without anyone updating a sheet; access ends on a date and time.
- **Layout:** header → 4 KPI cards → recent-payments table (5 rows) → 2-col row: instalment plan fields (left) and a green "What the student sees" note (right).
- **KPIs:** Collected today ₹1,84,000 (▲ 12%) · Outstanding ₹4,62,500 (38 students) · Overdue ₹68,000 (9 students) · Access expiring 7d 21.
- **Table columns:** Student · Batch · Amount · Mode · Instalment chip · Access until · chevron. Rows: Ankita Bora ₹1,000 UPI 2 of 5 · Rahul Kalita ₹4,999 Card Full · Priyanka Saikia ₹1,000 UPI 1 of 5 · Hemanta Boro ₹2,000 Netbank 3 of 3 · Dipika Rajbongshi ₹1,000 UPI "4 days left" (red chip).
- **Instalment panel:** Total fee ₹4,999 · Paid ₹2,000 (green) · Next due 5 Jan ₹1,000 (amber) · Reminder toggle.
- **Pins:** `(74, 6)` KPI row; `(236, 6)` payments table; `(400, 6)` bottom row.

---

### Phase two — "It stops being content and starts teaching." · accent `#0F7F4B`

#### 1. Student · ask a doubt attached to 7:35 — `P2.doubt` · 3 pins

- **Purpose:** capture the question at the moment of confusion, with the timestamp as its address.
- **Layout:** dark paused-video block (118px) with amber pause marker on the scrubber → white sheet overlapping upward by 8px (`margin-top: −8px`, radius `16px 16px 0 0`, shadow `0 -6px 22px rgba(8,17,28,.14)`) → question input → language chips → amber "similar doubt" card → send button → reassurance line.
- **Components:**
  - Header: 5px amber bar, title "Ask a doubt here" 11px weight 800, sub "Video 1 · chapter 'Friction'", mono chip `7:35`.
  - Input: `var(--blueXL)` bg, `1.5px solid var(--blueL)`, radius 11, `min-height: 52`, padding `8px 9px`, 10px text.
  - Similar-doubt card: `#FFF8EC`, border `#F7E0B4`, radius 10; title 9px weight 800 amberInk; body 9px; "Me too · 4" amber chip + "Different question" outline chip.
  - Send button full-width (33px, 11.5px) with send icon.
- **Copy:** *"Paused at 7:35" · "Why does the ball stop if no force is acting on it? Doesn't that break the first law?" · "Looks like a doubt 3 others asked" · "Ball stops on carpet but not on glass — friction?" · "Goes to Kaushik Sir's inbox and to the next doubt session."*
- **Pins:** 1 → input; 2 → similar-doubt card; 3 → send.

#### 2. Teacher · doubt inbox with AI brief — `P2.inbox` · 3 pins

- **Purpose:** forty messages become four themes with an order to teach them in.
- **Layout:** header (teacher line + "Doubt inbox" + "7 open" chip) → filter chips → violet AI-brief card → 3 cluster cards (first highlighted with amber outline) → "Confusion per video" mini bar strip.
- **Components:** AI card gradient `linear-gradient(135deg,#F5F2FE,#fff)`, border `#E2DCF8`, spark icon, "AI brief for tonight" violet weight 800, "4 clusters"; cluster card `.pc` padding `9px 10px`, 15px index square, title 10px weight 800, mono timestamp, sub 9px muted, impact chip ("Impact 11 — do this first" amber); bar strip: 10 bars, 5px wide, height `h+3`, colour `var(--hot)` when `h > 7` else `var(--blueL)`.
- **Copy:** *"Kaushik Sir · General Science" · "Most confusion is one idea: students read 'no force' as 'stopped'. Start there, then SI units in F = ma." · "Tonight · 6:00 PM" · "1 Friction is the hidden force — 4 students · 2 more said me-too · 7:35" · "2 Mass vs inertia confusion — 3 students · 12:10" · "3 SI units in F = ma — 2 students · 22:48" · "Confusion per video".*
- **Pins:** 1 → AI brief; 2 → cluster card; 3 → heat strip.

#### 3. Teacher · live session, "Answered now" — `P2.live` · 3 pins

- **Purpose:** one tap closes a theme for every student who asked.
- **Layout:** dark live-video block (172px) with LIVE dot, avatar, name, viewer chip, timestamp + HD chips → "Clusters on screen" list: one active amber card with a full-width amber CTA, two pending rows with check-circle buttons → explanatory line.
- **Components:** CTA "Answered now — stamp 24:12" amber 31px; pending row `.pc` padding `8px 10px` with 24px check tile `var(--line2)`; viewer chip on `rgba(255,255,255,.15)`; avatar 64px circle gradient `linear-gradient(140deg,#3D82EC,#7A4FD6)`.
- **Copy:** *"LIVE" · "Kaushik Sir · Doubt session · Laws of Motion" · "128 watching" · "Clusters on screen · tap when you have explained it" · "1 · Friction is the hidden force · 4 asking · 'Ball stops on carpet but not glass — why?'" · "2 · Mass vs inertia confusion" · "3 · SI units in F = ma" · "One tap marks the cluster answered and pushes 'watch at 24:12' to every student who asked or said me-too."*
- **Pins:** 1 → active cluster; 2 → Answered-now button; 3 → pending row.

#### 4. Student · notification, deep-linked — `P2.push` · 3 pins

- **Purpose:** the answer returns to the student at the exact second, not as a sentence.
- **Layout:** full-bleed dark blue lock screen (`linear-gradient(170deg,#0F2A44,#123B5E 46%,#0E3A6E)`) with a mint radial bloom; eyebrow "Now · locked screen", clock "9:42" 30px, date, then a white notification card, then a translucent "also answered" card.
- **Components:** notification card white 97%, radius 17, padding 11, shadow `0 16px 40px rgba(0,0,0,.3)`; app row with 18px blue "S" mark + "SCORDEMY" 9px + "now"; title 11px weight 800; body 10px; a bordered sub-row with a 44×32 blue thumbnail, "Jump to 24:12" 9px weight 800, "Video 1 · Laws of Motion", chevron. Bottom card `rgba(255,255,255,.1)`, border `rgba(255,255,255,.16)`, radius 14.
- **Copy:** *"Your doubt was answered live" · "Friction is the hidden force — the part you asked at 7:35 was explained at 24:12 of tonight's session." · "Also answered tonight: 3 more doubts from Video 1. Your session notes are ready."*
- **Pins:** 1 → notification body; 2 → jump row; 3 → bottom card.

#### 5 & 6. Journey · the seven questions + tonight's plan — `P2.intake` + `P2.plan` (paired, `.feat.wide`) · 3 + 3 pins

- **Intake purpose:** seven questions, once, turned into a plan. **Layout:** green-tinted hero with "Step 4 of 7", 7-segment progress, question, 2×2 big option tiles, study-window chips, then two cards and Back / Build buttons. Selected tile: white bg, green border + `0 0 0 3px var(--greenL)` glow, check icon, green label. Selected window chip = green `g`.
  - **Copy:** *"How many hours can you realistically study on a weekday?" · "1–2 h · 3–4 h (selected) · 5–6 h · 6 h +" · "When do you usually sit down? Morning / Afternoon / Evening (selected) / Late night" · "Two subjects you find hardest: Quantitative Aptitude, General Science (selected), Assam History (selected), Polity, English" · "We turn these answers into one plan: a 6-stage path to APSC CCE with a daily target and tonight's task list." · "Back / Build my plan".*
  - **Pins:** 1 → question + step; 2 → option tiles; 3 → subject chips.

- **Plan purpose:** the spine of the product — one screen that says what to do tonight, and can be repaired when life interrupts. **Layout:** gradient hero (stage line, coin pill, 6-segment stage bar, "Today's plan" card) → "Where the batch is" cohort bar card. The plan card contains: tinted header (eyebrow, "2 h 10 m left today", "2 of 5 tasks · evening block", 40px ring "38%", target bar, `1h 20m of 3h 30m / 38% of target`) → amber re-plan strip → 5 task rows → footer.
  - **Components:** coin pill `var(--amberL)` radius 999, coin icon amber, 9px weight 800 amberInk "240". Re-plan strip: `#FFFBF2`, top border `#F7E7C6`, shuffle icon amberInk, 9px bold "You slipped 2 days. Re-plan the week?", "Re-plan" amber pill 21px. Task row: 16px checkbox (green filled + check when done), title 10px weight 700 (done = muted + line-through), meta 9px muted, coin badge 9px weight 800 `var(--amberInk)` on `var(--amberL)` radius 6. Footer: "2/5 done · +50 coins" + "Can't study today?" in blue 9px weight 800. Cohort bar: 6 columns, 52px tall, active green with a white 38% top cap, rest `var(--greenL)`, labels mono 7.5px.
  - **Copy:** *"Your journey · APSC CCE 2027 · Stage 2 · Building the base · Base building · 46% of stage" · "Today's plan" · tasks: "Work, Energy & Power — finish / Video · 32 min left / +30" (done), "Gravitation — watch from 12:40 / Video · 20 min / +20" (done), "10 questions · Motion / Mock drill · 10 min / +15", "Read GK · Orunodoi 3.0 / GK · 8 pages / +10", "Revise yesterday's notes / PDF · moved from Mon / +10" · "Where the batch is · 8,410 students · Stage 2 is the biggest group · 62% behind you".*
  - **Pins:** 1 → plan header; 2 → re-plan strip; 3 → task rows.

#### 7. Admin · free users and leads — `P2.leads` · browser · 3 pins

- **Purpose:** thousands of free learners collapse into a ranked worklist, and every score is explainable.
- **Layout:** header with tier chips (Hot 38 / Warm 214 / Cold 3,930) → 4 KPIs → `minmax(0,1fr) 208px`: ranked table (5 columns: Student · Score · "Coverage · hours · days · notif" · Tier · Counselor) and right column: "Why Hemanta is hot" (5 component bars) + green "Push to counselor" card.
- **Components:** tier chip colour by tier (green / amber / grey); unassigned counselor cell shows a blue bold "Assign"; the merged metrics cell is 8.5px muted nowrap; component bars 3px green.
- **Copy:** *"Free users · who is worth calling · Scored every night 02:00 · 4,182 free users" · KPIs: Hot leads 38 (▲ 6 since yesterday) · Unassigned hot 11 · Converted 30 d 4.1 % · Avg time to call 3 h 10 m · rows: Hemanta Boro 97 · Arif Hussain 84 · Jyotishmita Nath 71 · Bikash Deka 58 · Dipika Rajbongshi 44 · Mousumi Gogoi 21 · "Why Hemanta is hot: Coverage C 43% of the free library · Hours H 41.3 h in 30 days · Frequency F 27 of 30 days · Notif N opens in 4 min · Recency R logged in today" · "Pranjal Das · 14 leads / Send 11".*
- **Pins:** `(128, 6)` KPIs; `(246, 366)` breakdown panel; `(396, 700)` push card — **keep within frame width**.

#### 8. Counselor · student 360 and call log — `P2.counselor` · 3 pins

- **Purpose:** one screen per student, with the talking points already written and the call logged.
- **Layout:** back row → student card → 2×2 stat grid → green "Talking points" card → "Log this call" radio list with a note → WhatsApp + Send payment link buttons.
- **Components:** avatar green; stat tiles `.pc` padding `8px 9px`, label 9px, value 14px weight 800, sub 9px; talking-points card gradient green tint; call options radio rows: 13px circle green filled when selected; buttons 33px split `1 / 1.3`.
- **Copy:** *"Hemanta Boro · Kokrajhar · free user · joined 11 Oct · Hot · 97" · "Coverage 43% · Hours 41.3 h · Mocks taken 3 avg 52 · Last call — never called" · "Finished all 3 General Science free courses. Weak in Quantitative Aptitude — 38% in two mocks. Opens every push within 4 minutes. Ready for the ADRE batch." · "Call connected / Not answering / Call later / Sent WhatsApp" · "Wants to start after his exam. Call again 20 Dec."*
- **Pins:** 1 → student card; 2 → talking points; 3 → call log options.

---

### Phase three — "Ready for a real Sunday, in a second language." · accent `#5B54C8`

#### 1. Admin · AI drafts waiting for review — `P3.aigen` · browser · 3 pins

- **Purpose:** the machine does the first hour of work, the person keeps the judgement.
- **Layout:** header + "Draft mode" chip → 2 columns `250px 1fr`: left = Source panel (upload dropzone, 3 fields), a green "Human gate" note; right = "Drafts awaiting review" panel (4 rows) + "Preview as a student" panel.
- **Components:** dropzone dashed `1.4px var(--blueL)` on `var(--blueXL)`, radius 8, padding `11px 8px`; draft row: 15px index square, question 9.5px weight 700, meta 8.5px ("Answer: … · source p. 14 · error note in red"), two 19px action squares (approve green, reject red-tinted when flagged); preview options 2×2, selected blue.
- **Copy:** *"Assam_Budget_2026.pdf · 42 pages · Assamese text layer detected" · "Questions 25 · Difficulty mix Easy 40 · Med 40 · Hard 20 · OCR fallback" · "Every question carries its source page. A reviewer approves one by one. Students never see a raw AI draft." · drafts: "Under the 2026 Assam budget, the highest allocation went to which sector? — Education — p. 14" · "Which scheme expanded to 32 lakh households in 2026? — Orunodoi 3.0 — p. 21" · "The budget deficit is stated as a percentage of — GSDP — p. 6 — Duplicate of Q4" · "Which of these was NOT announced in 2026? — Free scooters — p. 31 — Needs 4th option" · "22 of 25 approved / Publish 22".*
- **Pins:** `(108, 6)` source; `(316, 320)` draft rows; `(424, 700)` preview.

#### 2. Ops · Sunday test rehearsal — `P3.load` · browser · 3 pins

- **Purpose:** prove ten thousand students get the same clock before it happens in public.
- **Layout:** header + "Passed" chip → 4 KPIs → concurrency bar chart panel → 2 columns: checks table + "Why this matters" note.
- **Components:** 16 bars height %, colour: `> 94` green, `> 60` `var(--blue2)`, else `var(--blueL)`; axis labels mono 8px; checks table 4 columns (Check · Result · Limit · chip).
- **Copy:** *"Sunday test · rehearsal · 9 AM weekly test · simulated 10,000 students" · KPIs: Peak concurrent 10,240 simulated · Timer drift 0 ms server-authoritative · Submit p95 410 ms budget 800 ms · Dropped answers 0 autosave retried · chart "Concurrent students · 9:00 → 9:45" · checks: Timer identical on 10,240 devices — 0 ms drift — < 500 ms; Autosave under load — no loss; Rank recalculation — 5 s — < 30 s; Video CDN during test — no stall; Admin dashboard during test — 2.1 s load — watch.*
- **Pins:** `(116, 6)` KPIs; `(252, 300)` chart; `(392, 6)` checks table.

#### 3. Student app · অসমীয়া — `P3.assamese` · 3 pins

- **Purpose:** the whole product reads correctly in Assamese — not a translation layer.
- **Layout:** same home anatomy as `P1.home` but in Assamese script, with fewer sections (hero, continue card, "আজিৰ বাবে" task list, a green confirmation strip). Font stack renders Assamese.
- **Components:** language chip "অসমীয়া"; task rows 10.5px weight 700 with 9px sub; green strip with check icon.
- **Copy:** *"শুভ সন্ধ্যা · অংকিতা" · "সাধাৰণ বিজ্ঞান · পাঠ ২" · "কাৰ্য, শক্তি আৰু ক্ষমতা" · "আজিৰ বাবে" · "ভিডিঅ' ২ সম্পূৰ্ণ কৰক" · "১০ টা প্ৰশ্নৰ অভ্যাস" · "জি কে পঢ়ক" · "সকলো স্ক্ৰীন অসমীয়াত পৰীক্ষা কৰা হৈছে".*
- **Pins:** 1 → language chip; 2 → task list; 3 → confirmation strip.

#### 4. Parent view · shared by the student — `P3.parent` · 3 pins

- **Purpose:** answer "is she actually studying?" without the student having to prove it.
- **Layout:** violet-tinted hero (title, "Shared by her" chip, green ring 74%, sentence, 7-day bars) → white summary card (4 rows) → amber "One thing to ask her about" card → "Message her counselor" row.
- **Components:** ring green `conic-gradient(var(--green) 74%, …)` 46px; week bars 7 columns, 44px tall — green ≥85, blue2 ≥60, amber below, weekday letter 7px; summary rows label 10px weight 700 + right value weight 800 / chip; amber card as elsewhere; counselor row 26px violet tile.
- **Copy:** *"Ankita's week · On track this week · 12 h 40 m studied of a 15 h target. Nothing to worry about." · "Classes attended 8 of 9 · Mock tests 2 · avg 74 · Fees ₹1,000 due 5 Jan · Access Active until 4 Mar" · "One thing to ask her about: She has skipped Sunday twice. Her plan already covers it — a gentle question is more useful than a reminder." · "Message her counselor · Pranjal Das · replies within a day".*
- **Pins:** 1 → week ring/bars; 2 → amber card; 3 → summary card.

#### 5. Ops · release checklist — `P3.release` · browser · 3 pins

- **Purpose:** a release is a checklist, not a ceremony — and small fixes go out the same day.
- **Layout:** header + "2 checks open" → 2 columns: "Before it ships" table (Check · Owner · State) + right column: "Channels" fields and violet "In plain words" note.
- **Copy:** *"Release · v1.4.0 · Play Store + App Store · over-the-air channel ready" · checks: Assamese review on 12 changed screens — Content — done; Sunday test rehearsal passed — Ops — done; Crash reporting live — Eng — done; Store listing text in both languages — Content — open; Admin walkthrough updated — Ops — open · "Channels: Over-the-air fixes / Staged rollout 20 % → 100 % / Rollback ready" · "In plain words: Small fixes reach students the same afternoon. Bigger versions go through the stores on a schedule the team controls — with a way back if something breaks."*
- **Pins:** `(152, 6)` checklist; `(340, 6)` channels; `(96, 700)` status.

---

## Interactions & Behavior

### The document

- **Static.** No JavaScript interaction beyond initial render. No tabs, no toggles, no scroll-jacking.
- **Anchor navigation:** the three links in the top bar jump to `#phase1`, `#phase2`, `#phase3`. Smooth scrolling via `html { scroll-behavior: smooth }`.
- **Do not add:** a phase filter, a nav rail, sticky headers, hover effects on mockups, or animations. The brief explicitly asked for "all three phases laid out one after another, scroll and read".
- **Hover:** only the top-bar links change to `background: #fff; color: var(--blue)`.
- **Responsive:**
  - `max-width: 900px` → `.wrap` padding drops from `0 44px` to `0 20px`.
  - `max-width: 980px` → `.feat` collapses to one column, text `max-width: none`.
  - `max-width: 860px` → admin browser mockups `zoom: .58`; `max-width: 560px` → `.42`.
  - `max-width: 520px` → phone frames `transform: scale(.86)`, origin top centre, `margin-bottom: −98px` to close the gap; pins scale with the frame because they are inside it.
  - `max-width: 820px` → `.map` and `.recap` collapse to one column.
- **Print:** `@media print` removes the top bar, sets background white, and sets `break-inside: avoid` on `.feat`. The document is printable to PDF one feature per page-ish.
- **Accent propagation:** every feature block inherits `--accent` from its phase, set inline on `.phase-head` (`--accent`, `--phL`, `--ph-bg`, `--ph-glow`). Pins, role chips, and the business-benefit border read that variable. In a React port, pass the phase's accent as a prop/context rather than duplicating hex values per component.

### The product screens (what engineering actually builds)

These are the behaviours the still mockups imply. They come from the Developer Handbook and Build Plan; implement them, don't invent alternatives.

**Auth (P1.login)**
- Phone + OTP: 3 codes per 10 minutes rate limit; device fingerprint; access JWT 15 min + refresh 30 days; role resolved server-side from the phone number.
- Single active device per student: a new login revokes old refresh tokens (staff exempt).

**Player & progress (P1.player / P1.notes)**
- YouTube IFrame with custom controls; chapters jump to `start_s`; resume to `last_pos_s`.
- Client posts watch intervals every 10 s; server merges overlaps → unique seconds; `fraction = unique / duration`; video complete at ≥ 0.90; course % is duration-weighted.
- PDFs via signed URLs (10 min), watermarked server-side with the student's phone and date; `FLAG_SECURE` on the reader.
- Doubt markers on the scrubber: amber = open, green = answered, at `doubt.t_s`.

**Mock engine (P1.mock / P1.result)**
- Timer is server-authoritative; answers autosave; submit after `closes_at` is rejected; negative marking default 0.25.
- Rank = 1 + count(attempts with higher score); percentile = count(below) / N × 100.
- Result: score, accuracy, rank, percentile, weak chapters derived from wrong answers.

**Timeline (P1.timeline / P1.builder)**
- Items: `video | pdf | session | mock` with `position` (float), `release_at`, `visible`.
- A mock with `unlock_gate = true` locks the next video until submitted (pass mark optional — an open product decision).
- Access grants carry an `until` timestamp (date **and** time) and can be revoked; 15-minute expiry job; reminders at T−7 d and T−1 d.

**Doubts loop (P2.doubt → P2.inbox → P2.live → P2.push)**
- On ask: chapter inferred from timestamp (`last chapter where start_s ≤ t`); suggest similar doubts within ±60 s or cosine > 0.85; "Me too" adds a vote.
- Routing: next session of the same video, else next session of the course.
- Clustering nightly and T−2 h before a session; clusters get LLM title / summary / explanation; impact = Σ(1 + votes); sort by impact; keep cluster IDs stable (>50% member overlap).
- "Answered now": stamps `answer_t_s` and marks all cluster doubts + voters answered; fans out push with deep link `scordemy://session/{sessionId}?t={t}`.
- Notification records `sent_at`, `delivered_at`, `opened_at`. Quiet hours 22:00–07:00 except "live now".

**Journey (P2.intake / P2.plan)**
- Plan is generated server-side nightly from the stage template, target hours, weak subjects and complexity band — the client never invents a plan.
- Drift state machine (quiet / review / alert / flagged / done) with thresholds from config: `after` missed days default 2, `spread` default 5, `D ≥ 0.55` alert, `D ≥ 0.25` review. The re-plan strip is rendered **only** when the student is drifting; while healthy it is replaced by a single green line.
- Re-plan can be activated at most twice per rolling 7 days; third time shows "Talk to your counselor". Undo available until the next task is completed.
- Coins: server-side ledger, 12-month FIFO expiry; trial users redeem for notes only.
- "Can't study today?" opens the reason sheet, pauses today's reminders, is visible to the counselor.

**Growth loop (P2.leads / P2.counselor)**
- Engagement score nightly 02:00: `E = round(100 × (0.30·C + 0.25·H + 0.20·F + 0.15·N + 0.10·R))`; tiers Hot ≥ 70, Warm 40–69, Cold < 40; store the five components with the score so the breakdown panel is reproducible.
- Lead assignment (single or bulk) shows counselor load; follow-ups carry a "from admin" chip; calls logged with channel, outcome, note.

**Phase three**
- AI mock creator: PDF → text per page (OCR fallback) → chunks with page numbers → MCQ drafts with `answer_idx`, `explanation`, `difficulty`, `page`; dedupe at cosine > 0.9; validate 4 unique options; **approval required before publish**.
- Load test: 8–10k concurrent on the weekly test; timer drift check; submit p95 budget.
- Assamese QA on every screen; OTA channel for small fixes; staged rollout.

---

## State Management

### For the document (if rebuilt in React/Next)

Almost none — it is a pure render of static data. Suggested shape:

```ts
type Pin = { n: number; top: number; left: number };          // px inside the frame
type Phase = {
  n: string;                // "Phase one"
  kicker: string;           // short line for the map card
  title: string;            // promise headline
  promise: string;          // paragraph, may contain <b>
  why: string;
  accent: string; phL: string; bg: string; glow: string;
  tags: string[];
  endif: [string, string][]; // 4 "Done when" cards
  feats: Feature[];
};
type Feature = {
  role: string;             // Student | Teacher | Counselor | Admin | Parent | Both
  name: string; ref: string;// build-plan codes "S06 · S07"
  plain: string;
  biz: string; human: string;
  pins: [number, string][];
  mock?: string; cap?: string;        // single mockup
  mocks?: [string, string][];         // paired mockups
  flip?: boolean; wide?: boolean;
};
```

- `content.js` holds the phases and features (pure data, no markup beyond a few `<b>` tags in `promise`).
- `render.js` maps features → DOM. It decides **wide** automatically: wide if the feature has two mockups, is flagged `wide`, **or** its mockup is a browser frame (`.bw`). Keep that rule; it is what keeps the admin screens legible.
- Mockup lookup: the mock modules export flat keys (`P1.login`), the content uses dotted strings. The renderer builds the flat map with prefixes `P1.` / `P2.` / `P3.`. Preserve this or normalise the keys.
- There is **no runtime state** — no filters, no toggles, no persisted position.

### For the product screens

State required by the mockups, for reference when building them in the app:

| Screen | State | Transitions / triggers |
|---|---|---|
| Login | phone, otp, resendTimer, step | request code → verify → role resolved server-side → route |
| Player | videoId, position, chapters, watchIntervals, doubtMarkers | pause → ask sheet; interval flush every 10 s; resume from `last_pos_s` |
| Mock | questions, answers, marked, index, remaining (server), submitted | select option → autosave; next/prev; submit guard on `closes_at` |
| Timeline | course, items[], lockedSet, progress | mock submitted → unlock next; grant expires → lock |
| Doubt sheet | t, text, suggestedDoubts, vote | send → create doubt; me-too → add vote |
| Teacher inbox | clusters[], impactOrder, heat[] | tap cluster → open; session start → live mode |
| Live | activeClusterId, elapsed, answeredClusters | "Answered now" → mark answered + fan-out push |
| Journey | plan, tasks, target, minutes, driftMode, activationsLeft | task done → coins; re-plan → recompute + undo window; reason → pause reminders |
| Leads | users[], sort, filter, selected, counselorLoad | assign → push notification to counselor |
| Counselor | student, callLog, outcome, note | log call → save; send link → payment link |
| AI mock | pdf, drafts[], approvedCount | approve/reject per question; publish approved only |

---

## Design Tokens

### Colour

| Token | Hex | Used for |
|---|---|---|
| `--blue` | `#1B60D8` | Phase 1 accent; primary actions, progress, active nav, links |
| `--blue2` | `#3D82EC` | Hover, gradients, chart bars |
| `--blueL` | `#E3EEFD` | Active tab chip, tonal fills, selected states |
| `--blueXL` | `#F1F7FE` | Quiet fills, table row hover, input background |
| `--deep` | `#0E3A6E` | Dark ink on tinted surfaces |
| `--green` | `#0F7F4B` | Phase 2 accent; success, payment, streaks |
| `--green2` | `#23A268` | Green hover, chart bars |
| `--greenL` | `#DDF3E7` | Success chips, selected option tints |
| `--greenXL` | `#EFFAF3` | Quiet green fills |
| `--mint` | `#CFEEE0` | Payment surfaces, "on plan" reassurance |
| `--violet` | `#5B54C8` | Phase 3 accent; mock-test UI, AI features, parent view |
| `--violetL` | `#EAE9FA` | Violet chips, AI cards |
| `--amber` | `#E9A020` | Coins, re-plan prompt, "needs work" callouts |
| `--amberL` | `#FFF4DE` | Amber chips, coin pill |
| `--amberInk` | `#7A4A00` | Text on amber |
| `--red` | `#CE3F45` | Risk, overdue, wrong answers |
| `--redL` | `#FCE9E9` | Red chips |
| `--ink` | `#0D1B2A` | Primary text, dark chips |
| `--ink2` | `#28384B` | Body text on cards |
| `--mut` | `#5B6B7E` | Secondary text |
| `--mut2` | `#8C99A9` | Tertiary text, captions |
| `--line` | `#DCE8F2` | Hairlines, borders |
| `--line2` | `#EBF3F9` | Inner dividers, quiet backgrounds |

Derived (inline, not tokens): doubt marker green `#23A268`; hot/teacher accent `#D9663A`; tile tints `color + '18'` / `'0D'` (hex alpha).

**Gradients**
- App background: `linear-gradient(160deg,#E4F1FE 0%,#EDF6FB 46%,#E6F6EC 100%)`
- Soft home hero: `linear-gradient(150deg,#E1EFFE 0%,#EAF5FB 44%,#DDF3E6 100%)`
- Phase 1 header: `linear-gradient(150deg,#E4F1FE 0%,#F0F7FD 52%,#EAF7F0 100%)`
- Phase 2 header: `linear-gradient(150deg,#E8F7EF 0%,#F2FAFD 48%,#E7F2FE 100%)`
- Phase 3 header: `linear-gradient(150deg,#EFEDFC 0%,#F4F8FD 48%,#EAF6EF 100%)`
- Admin sidebar: `linear-gradient(178deg,#1B60D8 0%,#2C74E0 58%,#2E8B84 168%)`
- Plan-card header: `linear-gradient(140deg,#EFF6FE 0%,#F6FBF8 100%)`
- Payment card: `linear-gradient(120deg,#EAF8F0,#F9FDFB)`; amber recommend card `linear-gradient(120deg,#FFF8EC,#fff)`; AI card `linear-gradient(135deg,#F5F2FE,#fff)`

### Typography

| Role | Family | Size / weight / spacing |
|---|---|---|
| Document body | Figtree | 15.5px / 400 / line-height 1.62 |
| Cover h1 | Figtree | `clamp(34px, 4.4vw, 52px)` / 800 / −0.035em / 1.04 |
| Section h2 | Figtree | 27px / 800 / −0.025em |
| Phase title | Figtree | `clamp(28px, 3.4vw, 40px)` / 800 / −0.032em / 1.08 |
| Feature h3 | Figtree | 20px / 800 / −0.02em / 1.28 |
| Lead paragraph | Figtree | 16px / 400 / `--mut` |
| Feature plain text | Figtree | 15.5px / 400 / `--ink2` |
| Benefit text | Figtree | 14px / 400 |
| Benefit label | Figtree | 9.5px / 800 / uppercase / 0.13em |
| Role chip | Figtree | 10.5px / 800 / uppercase / 0.05em |
| Feature ref | JetBrains Mono | 10.5px / 400 / `--mut2` |
| Mockup caption | Figtree | 11.5px / 600 / `--mut2` |
| Mono / timestamps / IDs | JetBrains Mono | 9–12px wherever a time, code or number |
| Assamese | Noto Sans Bengali | fallback for the অসমীয়া screen |

**Phone mockup type scale** (classes `.t9`–`.t18`): 9 / 10 / 11 / 12 / 13 / 14 / 16 / 18px. Labels `.lbl` 9px uppercase 0.13em weight 800. Chips 9.5px weight 800. Headings inside mockups never exceed 18px.

### Spacing

- Page wrap: `max-width: 1160px`, padding `0 44px` (20px below 900px).
- Section: `padding: 54px 0 0`; phase: `padding: 64px 0 0`.
- Phase head: padding `30px 34px 28px`, radius 26px.
- Feature block: `padding: 46px 0`, column gap 40px; dashed `1px var(--line)` top rule.
- Text column max-width 560px (820px wide).
- Card padding: 16–20px at document level; 9–11px inside phone mockups.
- Property grids: gap 12px (map, recap); gap 7–9px inside phones.

### Radius

`999px` pills/chips · `26px` phase header · `46px` phone outer / `38px` screen · `20px` cards (doc) · `18px` map cards · `16px` `.pc` cards · `15px` browser frame · `14px` benefit boxes · `11px` buttons/inputs · `7px` role chip · `5–6px` tiny chips and palette cells.

### Shadows

| Token | Value |
|---|---|
| `--sh` (cards) | `0 10px 30px rgba(23,86,160,.08)` |
| Phone card `.pc` | `0 8px 22px rgba(23,86,160,.09)` |
| Benefit box | `0 4px 16px rgba(23,86,160,.05)` |
| Phone frame | `0 28px 60px rgba(20,80,150,.22)` |
| Browser frame | `0 28px 64px rgba(20,80,150,.20)` |
| Bottom nav | `0 -2px 18px rgba(23,86,160,.13)` |
| Callout pin | `0 4px 12px rgba(10,30,60,.28), 0 0 0 3px rgba(255,255,255,.55)` |
| Primary button | `0 5px 14px rgba(27,96,216,.22)` · green `rgba(15,127,75,.2)` · amber `rgba(233,160,32,.24)` |

### Borders

- Hairline `1px solid var(--line)`; inner `1px solid var(--line2)`.
- `.pc` cards use `1px solid rgba(255,255,255,.95)` (white edge, no visible border).
- Dashed: `1px dashed var(--line)` for feature separators and for the non-video timeline items (`1px dashed color+55`).
- Focus ring: `0 0 0 4px var(--blueL)` with `1.5px solid var(--blue)` border.

---

## Assets

| Asset | Path | Source / note |
|---|---|---|
| Scordemy logo | `assets/scordemy-logo.webp` | Provided with the project; used in the document top bar at 22px height (on a light bar — the original dark-navy handbook showed it on a white chip). |
| Icons | inline SVG | 60 icons defined in `mock-ui.js` → `ICONS` as 24×24 stroke paths, `stroke-width: 1.9`, `round` caps/joins, `fill: none`. **These paths came from the prototype's `src/ui.jsx`** — reuse that component if it exists in the target codebase rather than re-drawing. |
| Fonts | Google Fonts | Figtree 400–800, JetBrains Mono 400/600, Noto Sans Bengali 400/600/700. Self-host in production. |
| Thumbnails / video stills | none | Video areas in mockups are CSS gradients + a play/pause glyph, deliberately — real video is YouTube-hosted and embedded, never shipped. |
| Product photography / teacher images | none in this bundle | The prototype's `src/data.js` references a teacher image via an external host; not used in this document. |

No raster assets other than the logo. Everything else is CSS and inline SVG.

---

## Files

All paths relative to this bundle root:

```
design_handoff_scordemy-three-phases/
├── README.md                      this file
├── Scordemy in Three Phases.html  the document shell — open this
├── plan.css                       every style value in this README
├── content.js                     phase + feature copy (pure data)
├── render.js                      content → DOM; wide-block rule; mockup lookup
├── mock-ui.js                     phone/browser frames, icons, shared mock helpers
├── mock-p1.js                     Phase 1 mockups (9: 7 phones + 2 browsers)
├── mock-p2.js                     Phase 2 mockups (8: 7 phones + 1 browser)
├── mock-p3.js                     Phase 3 mockups (5: 2 phones + 3 browsers)
└── assets/
    └── scordemy-logo.webp
```

**How it runs:** open `Scordemy in Three Phases.html` in a browser. No build step, no framework, no module bundler. Scripts are plain `<script src>` tags and must stay in order: `mock-ui.js` → `mock-p1/2/3.js` → `content.js` → `render.js`. Globals exposed: `MU` (mock utilities), `P1`, `P2feat`, `P3feat` (mockup builders), `PHASES` (content).

**Reference documents elsewhere in the project** (not bundled here, but the source of truth for behaviour):

- `Build Plan · Feature List & Ownership.html` — feature IDs (F04, S06, J05 …), ownership, phase assignment, dependencies
- `Developer Handbook.html` — data model, formulas, AI pipelines, notification matrix, cron jobs
- `src/` — the clickable prototype (student, teacher, counselor, admin screens) and its `styles.css` tokens
- `src/ui.jsx` — the canonical icon set

---

## Notes for the builder

1. **The phase assignment here is deliberately loosened from the Build Plan** for a business reader. The mock engine (S06/S07) and admin builder/payments (B01–B04) sit in Phase one; the parent view and Assamese QA sit in Phase three. Feature codes are shown beside each title so the mapping stays traceable. If product asks for exact parity with the Build Plan's P1/P2/P3, the badges and two blocks (parent view, Assamese) move — the layouts do not change.
2. **No dates anywhere.** If this is ported into a CMS or templating system, do not add duration fields to the phase header.
3. **Pins are authored in pixels against fixed frames.** Phones are 330×700 and never fluid, so this is safe. Browser frames are fluid (687–952px): the three admin pins use `left: 6` (safe), `left: 366/380` (safe), or `left: 520–700` — **keep any right-hand pin at `left ≤ 700` and re-measure if the frame's minimum width changes.** In the current build all 65 pins sit inside their frames.
4. **Wide-block rule is load-bearing for legibility.** Admin mockups must occupy the full row. Collapsing them into a side column renders 8.5px type at ~486px and is unreadable.
5. **Accent colour is per phase, not per component.** Blue / green / violet are set once on the phase header and inherited. Don't hard-code accent hex values inside feature components.
6. **Copy is final.** The plain-English paragraphs, the two benefit lines per feature, and the "Done when" sentences were written for a non-technical audience — treat them as approved copy, not placeholder. The same applies to mockup copy: it is realistic sample data ("Ankita Bora", "₹1,000", "Hemant Bora 97") and can be swapped for real seed data without layout change.
7. **The document and the product are separate deliverables.** If the goal is to build the product, start from the screens under each phase; the surrounding explainer is communication material.
