<div align="center">

![Swiggy Food for Thought Challenge 2.0 Banner](docs/assets/banner.jpg)

# Swiggy Campus: MealLoop

### *Affordable meals. Smarter campus drops. Better food decisions.*

**Built for the Swiggy Food for Thought Challenge 2.0** — *"What should Swiggy build next for India's college students?"*

[![Competition](https://img.shields.io/badge/Swiggy-Food%20for%20Thought%202.0-FF5200?style=for-the-badge&logo=swiggy&logoColor=white)](https://github.com/Kabirroy12345/Swiggy_Submission)
[![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Swiggy MCP](https://img.shields.io/badge/Swiggy%20Food%20MCP-OAuth%202.1%20%2B%20PKCE-1BA672?style=for-the-badge)](https://mcp.swiggy.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

<p>
  <a href="#-60-second-judge-walkthrough">60s Judge Walkthrough</a> •
  <a href="#-pitch-deck--research-docs">Pitch Deck</a> •
  <a href="#-the-four-core-pillars">Core Pillars</a> •
  <a href="#-unit-economics--batching-impact">Unit Economics</a> •
  <a href="#-system--swiggy-mcp-architecture">Architecture</a> •
  <a href="#-getting-started">Run Locally</a>
</p>

</div>

---

## Executive Summary

**Swiggy Campus: MealLoop** is a campus-native food coordination and intelligence layer built directly into Swiggy's ecosystem. Rather than launching another rigid meal-subscription pass, MealLoop orchestrates **student budget discovery, scheduled hostel Meal Windows, window-tied group bill splitting, campus-gate fulfillment, and dish-level verified student feedback** into one closed loop:

$$\text{Discover All-In} \;\longrightarrow\; \text{Join Meal Window} \;\longrightarrow\; \text{Split \& Pay Share} \;\longrightarrow\; \text{Collect at Gate} \;\longrightarrow\; \text{Rate Dish (+25 pts)}$$

By pooling sub-₹150 hostel orders into four daily drop windows (`Breakfast`, `Lunch Break`, `Evening`, `Late Night`), MealLoop **eliminates fee sticker shock for students** (`₹30 → ₹15 → ₹0` tiered delivery drops) while **cutting rider trips per drop by 3–5×** and turning low-AOV student orders contribution-positive for Swiggy.

---

## 🎬 Pitch Deck & Research Docs

<div align="center">

![Swiggy Campus MealLoop — Pitch Deck Walkthrough](docs/assets/mealloop-slides.gif)

</div>

| Deliverable | Link | Highlights |
| :--- | :--- | :--- |
| **Pitch Deck (PPTX)** | [Swiggy_Campus_MealLoop_Pitch_Deck.pptx](docs/Swiggy_Campus_MealLoop_Pitch_Deck.pptx) | Problem, 57-student survey insights, MealLoop architecture, pilot plan & unit economics |
| **Detailed Product & Architecture Doc** | [Swiggy_Campus_MealLoop_Detailed_Doc.md](docs/Swiggy_Campus_MealLoop_Detailed_Doc.md) | Full research citations, competitive positioning, KPI targets, and MCP integration spec |
| **Live Prototype** | `http://localhost:3000/campus` | Full-stack Next.js 16 app styled with authentic Swiggy Gilroy typography & live Swiggy MCP OAuth 2.1 |

---

## 📊 Primary Research: 57-Student Campus Survey

Every feature in MealLoop maps directly to empirical pain points from our **57-student primary campus survey** (backed by 2025 Pune & 2026 Ludhiana hostel dining studies):

| Pain Point / Behavior | Survey Share | Product Feature Directly Addressing It |
| :--- | :---: | :--- |
| **Hostel residents** navigating mess timings & gate rules | **75.4%** | College → Hostel → Allowed Drop Gate mapping (+ PG/Day-Scholar nearby landmark drops) |
| **Want a dedicated student campus mode** | **73.7%** | Native `Swiggy Campus` entry with authentic Swiggy Gilroy UI & student rewards |
| **Spend ≤ ₹150 per meal** (sensitive to hidden fee sticker shock) | **56.1%** | Upfront **All-Inclusive Payable Price** + Intent-based AI Meal Finder (`Under ₹120 / ₹150 / ₹180`) |
| **Breakfast demand** (pre-class mess skips) | **29.8%** | `8:00 AM Breakfast Window` with pre-cutoff kitchen batching |
| **Late-night demand** (exam nights / closed mess) | **28.1%** | `11:00 PM Late-Night Window` + **Late-Night Safety Handoff** selector (staffed gate / guard desk) |
| **Want shared group carts with clean bill splitting** | **24.6%** | Window-tied Group Cart (`/campus/group`) with item-wise **5% GST** split & cutoff unpaid-member auto-drop |
| **Want verified dish-level student reviews & portion clarity** | **21.1%** | Dish-level `portionEnoughCount` (*"42 students said filling"*), packaging score, and `+25 pts` review loop |
| **Peak-hour delays & small-order delivery fees** | **19.3% / 17.5%** | Tiered pooled fee drops (`₹30 → ₹15 → ₹0`), Cold-Food Guard max-wait caps, and gate-aware ETAs |

---

## 🖥️ Product Showcase

<table>
  <tr>
    <td width="52%" align="center">
      <img src="docs/screenshots/campus-mealloop-live.png" alt="Swiggy Campus MealLoop Command Centre" />
      <br /><sub><b>MealLoop Command Centre (`/campus`)</b> — Swiggy-native Gilroy UI, college/hostel/gate selector, 4 live-countdown Meal Windows, Cold-Food Guard & Demo Pool Simulator</sub>
    </td>
    <td width="48%" align="center">
      <img src="docs/screenshots/campus-group-split.png" alt="Swiggy Campus Window Group Cart & Split" />
      <br /><sub><b>Window-Tied Group Cart (`/campus/group`)</b> — Shareable room links (`?code=&window=`), per-member item + 5% GST split, and cutoff unpaid-member guard</sub>
    </td>
  </tr>
</table>

---

## 🚀 60-Second Judge Walkthrough

Start the app (`npm run dev`) and open **`http://localhost:3000/campus`** to experience the complete end-to-end loop:

1. **Test the Intent-Based AI Meal Finder (`/campus`):**
   - Type `"filling dinner under ₹150 before my study session"` into the search bar.
   - Watch **AI Intent Parsed** pills (`≤ ₹150`, `Filling portion`, `exam-night`, `mess-off`) filter the catalog and display per-card **`Why this matches`** badges alongside allergen exclusions (`No dairy`, `No gluten`, `No nuts`, `No soy`).
2. **Watch Pooled Demand Drop Fees to ₹0 (`/campus`):**
   - Click **`+ Simulate Students Joining`** in the Demo Pool Simulator strip under Scheduled Meal Windows — watch participants cross 15+ and delivery drop live from **`₹15 → Free delivery`**, updating every dish's upfront all-inclusive price automatically.
   - Click the **`11:00 PM Late Night Window`** to inspect the **Late-Night Safety Handoff** selector.
3. **Split a Group Order Without One Friend Stalling Everyone (`/campus/group`):**
   - Click **`Group Order & Split`** (carries `?window=` automatically), click **`Share Link`** (`?code=&window=`), toggle **`Pay Share`**, and test **`Lock at Cutoff (Drop Unpaid)`** (blocks ₹0 empty orders if nobody paid; drops unpaid members cleanly while preserving paid members' 5% proportional GST).
4. **Track, Collect & Close the Trust Loop (`/orders`):**
   - Place any meal on `/campus` (note the **Gate Pickup Code `SWG-XXXX`** in the confirmation banner) → open **`/orders`** → step through all **6 campus delivery stages** → click **`Mark Collected ✓`** (`+25` pts) → submit a dish/portion/packaging review (`+25` pts) and return to `/campus` to see the review live on that exact dish card.
5. **Explore Partner Ops, Rider Batching & Swiggy Unit Economics (`/campus/partner-dashboard`):**
   - Inspect live-synced **Committed Windows**, publish a **Surplus Flash Deal** (immediately appears on `/campus`), switch to **Rider Gate Batching**, and open Tab 3 (**Unit-Economics & Batching Simulator**) to drag the slider (`3 → 25` orders) and watch Swiggy's margin per order flip positive even at `₹0` student fee.
6. **Optional — Link a Live Swiggy Account (OAuth 2.1 + PKCE):**
   - Click **`Link Swiggy Account`** on `/campus` (in Chrome/Edge on `http://localhost:3000`) to authenticate with Swiggy's official hosted MCP (`https://mcp.swiggy.com/food`) and browse your live saved addresses, real nearby restaurants, and live menus with floating Swiggy `ADD` buttons.

---

## 🧱 The Four Core Pillars

### 1. Affordable Meal Intelligence (`/campus`, `/restaurants`)
- **Upfront All-Inclusive Payable Price:** Base menu + taxes + packaging + pooled delivery fee − coupons shown upfront before checkout; `/restaurants` also includes an interactive `Final Payable Price ✓` ↔ `Base Menu Price` toggle.
- **Natural-Language Intent Meal Finder:** Deterministic zero-latency intent parser for budget caps, veg/Jain diets, mealtimes (`breakfast`, `dinner`, `study`, `late night`), filling portions, and allergen exclusions, displaying transparent **`Why this matches`** explanations.
- **Monthly Spend & Student Rewards:** Tracks monthly budget utilization (`₹1840 / ₹3000`) and awards points on campus checkout (`+15 pts`), on-time gate collection (`+25 pts`), and verified dish reviews (`+25 pts`, capped once per order).

### 2. Campus Demand Pooling (`/campus`, `/campus/group`)
- **4 Daily Scheduled Meal Windows** (`8:00 AM Breakfast`, `1:00 PM Lunch Break`, `8:00 PM Evening`, `11:00 PM Late Night`) with **live 1-second cutoff countdowns**, `Cold-Food Guard` max-wait caps, and next-tier unlock nudges (`3 more → ₹0 fee`).
- **Tiered Delivery Fee Drops:** Automatically recalculates delivery fees (`<10 → ₹30`, `10–14 → ₹15`, `≥15 → ₹0`) and syncs live counts with Partner Operations.
- **Window-Tied Group Cart (`/campus/group`):** Rooms bind to a specific Meal Window's cutoff & drop gate via `?code=&window=`, compute per-member **5% proportional GST**, and support **Lock at Cutoff (Drop Unpaid)** so paid students never miss a window.

### 3. Campus-Aware Fulfilment (`/campus`, `/orders`, `/campus/partner-dashboard`)
- **College → Hostel → Gate Mapping:** Supports 5 pilot Indian campuses (`MANIT Bhopal`, `IET DAVV Indore`, `MNIT Jaipur`, `VNIT Nagpur`, `IIT Bhilai`) plus `"Off-Campus PG / Day Scholar"` and `"Nearby Landmark"` handoffs.
- **6-Stage Campus Tracking & Pickup Codes:** `Placed → Preparing → Dispatched → Arrived at gate → Collect now → Collected` with unique `SWG-XXXX` verification codes and gate-aware ETA confidence.
- **Partner & Rider Operations (`/campus/partner-dashboard`):** Consolidated pre-cutoff kitchen prep loads, College Calendar Demand Forecaster (`Regular Week`, `Mess-Off Day`, `Exam Week`), persisted **Surplus Meal Publisher** (flows straight to `/campus`), and **Rider Gate-Batching Assistance**.

### 4. Campus Food Trust (`/campus`, `/orders`, `/campus/resolve`)
- **Dish-Level Social Proof:** Displays verified student portion sufficiency (`"42 students said filling"`), packaging integrity ratings (`4.7★`), and on-time percentages directly on Swiggy-native dish cards.
- **Closed Review Loop:** Post-delivery portion/packaging/photo reviews submitted on `/orders` attach strictly to the reviewed dish on `/campus` and credit Student Rewards.
- **Policy-Verified Order Resolution (`/campus/resolve`):** Pre-fills `?orderId=` from `/orders`, evaluates 4 issue categories against packaging/photo evidence rules, shows transparent case timelines, and supports one-click human specialist escalation.

---

## 💰 Unit Economics & Batching Impact

MealLoop doesn't subsidize small orders blindly — **it transforms delivery cost structure through hostel-gate batching**. Explore the interactive slider on `/campus/partner-dashboard` (Tab 3):

| Students in Window | Student Delivery Fee | Rider Trips Needed (5 orders/trip) | Rider Trips Saved | Delivery Cost / Order | Est. Swiggy Margin / Order* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **4 orders** (Solo-like) | ₹30 | 1 | 3 saved | ₹13 | +₹49 *(high fee friction)* |
| **10 orders** (Mid Tier) | **₹15** | 2 | **8 saved** | **₹10** | **+₹37** |
| **15 orders** (Free Tier) | **₹0 (Free)** | 3 | **12 saved** | **₹10** | **+₹22 (Contribution Positive!)** |
| **25 orders** (Peak Mess-Off) | **₹0 (Free)** | 5 | **20 saved** | **₹10** | **+₹22 (at 5× volume)** |

<sub>*Illustrative model assuming ₹145 student AOV, ~22% restaurant commission (₹32), and ₹52 blended batched rider trip payout.</sub>

---

## 🆚 Ecosystem Fit: Extending Swiggy, Not Duplicating It

| Existing Swiggy Capability | What Swiggy Already Does | How MealLoop Orchestrates It for Campus |
| :--- | :--- | :--- |
| **Student Rewards & 99-Store** | Student offers & low-price items | Upfront all-inclusive pricing + budget-aware AI Intent Meal Finder + closed review reward loop |
| **Eco Saver** | Generic opt-in delivery batching | Campus-timed **Meal Windows** tied to mess schedules with visible hostel-gate fee drops (`₹30→₹15→₹0`) |
| **Group Ordering** | Shared multi-user cart | **Window-tied rooms** with shareable URLs, proportional 5% GST split, and cutoff auto-drop for unpaid members |
| **Eatlists & Swiggy Seal** | Curated lists & hygiene checks | **Dish-level** student portion sufficiency verdicts (*"42 students said filling"*) & packaging feedback |
| **Bolt** | Fast delivery for select outlets | Realistic campus-gate ETAs, Cold-Food Guard wait caps, and late-night staffed-gate safety handoffs |

---

## 🏗️ System & Swiggy MCP Architecture

```mermaid
flowchart LR
    U["Student / Partner / Rider Browser"] --> UI["Next.js 16 App Router UI\n(Gilroy Design System · Tailwind v4)"]

    subgraph App["MealLoop Full-Stack Layer"]
        UI --> CampusAPI["Campus & Storefront APIs\n/api/campus/* · /api/cart · /api/orders · /api/support"]
        UI --> OAuthAPI["Swiggy MCP OAuth 2.1 + PKCE\n/api/campus/mcp/oauth/start & callback"]
        UI --> McpProxy["Validated MCP Proxy\n/api/campus/mcp (Allowlisted Servers)"]
        CampusAPI --> Store["Local JSON Persistence\n(.swiggy-local-db.json)"]
    end

    subgraph SwiggyMCP["Swiggy Hosted Food MCP (mcp.swiggy.com)"]
        OAuthAPI -->|"DCR + PKCE S256 + State"| Auth["/auth/register · /auth/authorize · /auth/token"]
        McpProxy -->|"Bearer + Mcp-Session-Id\nStreamable HTTP JSON-RPC"| Food["/food (20 Live Tools:\nget_addresses, search_restaurants,\nget_restaurant_menu...)"]
    end
```

### Transparency: Live Swiggy MCP vs. Illustrative Prototype Data

| Capability | Data Mode | Implementation Details |
| :--- | :---: | :--- |
| Saved addresses, nearby restaurants, & live menus (after linking Swiggy) | **Live Swiggy MCP** | Real OAuth 2.1 + PKCE (`S256`) + DCR, `initialize`, `Mcp-Session-Id` session tracking, dynamic `tools/list` (20 tools verified in [live-food-tools.json](docs/research/swiggy/live-food-tools.json)), and live `tools/call` |
| Campus meal catalog, pooled window counts, group cart, order stages, partner/rider/KPI views | **Illustrative Demo Data** | Persisted in local `.swiggy-local-db.json` with explicit `Illustrative Demo Data` / `Live Swiggy MCP` status pills on `/campus` |
| AI Meal Finder & Order Resolution | **Deterministic Prototype** | Fast, zero-hallucination intent parsing (`parseMealIntent`) and transparent policy-rule evaluation with human escalation |

---

## 🗺️ Application Routes & API Reference

| Route | Purpose |
| :--- | :--- |
| `/` | Swiggy storefront with Campus entry, location search, food/Instamart/Dineout carousels, and OTP login drawer |
| `/campus` | **MealLoop Command Centre** — Onboarding, Scheduled Meal Windows with live countdowns & demo simulator, Intent AI Meal Finder, Cold-Food Guard, Late-Night safety, Surplus Deals, and Live Swiggy MCP restaurants & menus |
| `/campus/group` | Window-tied Group Cart (`?code=&window=`) with shareable links, item-wise 5% GST split, and cutoff unpaid-member drop |
| `/campus/partner-dashboard` | 3-tab Operations Suite: Live-synced Committed Windows + Demand Forecaster + Persisted Surplus Publisher, Rider Gate Batching, and **Interactive Unit-Economics Simulator** |
| `/campus/resolve` | Policy-backed order issue resolution (`?orderId=`), optional photo evidence checks, case timeline, and human escalation |
| `/orders` | 6-stage campus order tracking with pickup codes, verified dish/portion/packaging review loop (`+25` pts), and Dineout reservations |
| `/restaurants`, `/instamart`, `/dineout`, `/search`, `/support` | Integrated Swiggy ecosystem pages (working category filters, `Final Payable Price` toggle on `/restaurants`, quantity steppers, table bookings, and FAQs) |

<details>
<summary><b>View All 19 Backend API Endpoints</b></summary>

| Endpoint | Methods | Purpose |
| :--- | :---: | :--- |
| `/api/campus/mcp` | `GET`, `POST` | MCP connection status, dynamic tool discovery, and server-allowlisted `tools/call` proxy |
| `/api/campus/mcp/oauth/start` | `GET` | Dynamic Client Registration (DCR) + PKCE `S256` OAuth 2.1 redirect to Swiggy |
| `/api/campus/mcp/callback` | `GET` | OAuth 2.1 state/PKCE verification & authorization code token exchange |
| `/api/campus/mcp/oauth/logout` | `POST` | Token revocation & local session cleanup |
| `/api/campus/profile` | `GET`, `POST` | Field-whitelisted campus onboarding profile & budget/rewards retrieval |
| `/api/campus/windows` | `GET`, `POST` | Daily Meal Windows & tiered delivery fee recalculation |
| `/api/campus/demo` | `POST` | Demo Pool Simulator (`simulate-fill`, `lock-window`, `reset-demo`) |
| `/api/campus/group-cart` | `GET`, `POST` | Window-tied shared group rooms (`add`, `toggle-paid`, `place-order`, `cutoff-lock`) |
| `/api/campus/reviews` | `GET`, `POST` | Verified dish reviews + single-award `+25` Student Rewards credit |
| `/api/campus/surplus` | `GET`, `POST` | Partner surplus flash deals persisted across Partner Ops and `/campus` |
| `/api/cart` | `GET`, `POST`, `DELETE` | Validated multi-source cart (`campus`, `food`, `instamart`) |
| `/api/orders` | `GET`, `POST` | Order placement with pickup codes, gate ETAs, and spend/reward tracking |
| `/api/orders/track` | `POST` | Visitor-scoped 6-stage tracking progression & single-award collection points |
| `/api/support/resolve` | `GET`, `POST` | Visitor-scoped policy issue logging & specialist escalation |
| `/api/dineout/bookings` | `GET`, `POST` | Dineout table reservation creation & listing |
| `/api/auth/send-otp`, `/verify-otp`, `/me` | `GET`, `POST`, `DELETE` | Demo mobile OTP authentication (`123456`) and session lifecycle |
| `/api/search` | `GET` | Static catalog search endpoint |

</details>

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js `>= 24`** (see [.nvmrc](.nvmrc)) and **npm**
- *(Optional)* Docker & Docker Compose for containerized runs

### 1. Clone & Install
```bash
git clone https://github.com/Kabirroy12345/Swiggy_Submission.git
cd Swiggy_Submission
npm install
```

### 2. Configure Environment (Optional — for Live Swiggy MCP OAuth)
```bash
cp .env.example .env.local
```

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `SWIGGY_MCP_BASE_URL` | `https://mcp.swiggy.com` | Swiggy MCP host (production or staging) |
| `SWIGGY_MCP_CLIENT_ID` | *(empty → auto DCR)* | Optional pre-registered OAuth client ID |
| `SWIGGY_MCP_REDIRECT_URI` | `http://localhost:3000/api/campus/mcp/callback` | Exact-match OAuth 2.1 callback URL |
| `SWIGGY_MCP_TOKEN` | *(optional)* | Server-side token for CLI/automated testing only |

### 3. Run Locally
```bash
npm run dev
```
Open **[http://localhost:3000/campus](http://localhost:3000/campus)** (or **[http://localhost:3000](http://localhost:3000)** for the main Swiggy storefront).

### 4. Verify Lint, Typecheck & Production Build
```bash
npm run check
```

### 5. Run with Docker
```bash
docker compose up --build
```
*(Runtime state and OAuth token caches `.swiggy-*.json` are excluded in both `.gitignore` and `.dockerignore`.)*

---

## 🔒 Engineering & QA Highlights

- **Zero TypeScript & ESLint errors** (`tsc --noEmit` + `eslint`) and **0px horizontal overflow** across Mobile (`360px`), Tablet (`768px`), and Desktop (`1440px`).
- **Hardened API Layer:** Strict MCP server allowlist (`food | im | dineout | scenes`), JSON parse `try/catch` guards, field-whitelisted profile updates, visitor-scoped order tracking & support tickets, `HttpOnly`/`SameSite=Lax` cookies, and `.dockerignore` protection against secret leaks.
- **Performance:** Homepage Dineout imagery optimized by **88%** (`3.37 MB → 396 KB`) while preserving visual clarity.

---

<div align="center">
  <sub>Built with ❤️ for the <b>Swiggy Food for Thought Challenge 2.0</b> · Licensed under <a href="LICENSE">MIT</a></sub>
</div>
