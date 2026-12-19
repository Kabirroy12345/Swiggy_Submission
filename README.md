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
[![Build](https://img.shields.io/badge/Build-41%2F41%20Routes%20Passing-1BA672?style=for-the-badge)](#getting-started)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

<p>
  <a href="#judge-walkthrough">60s Judge Walkthrough</a> •
  <a href="#product-showcase">Live Screenshots</a> •
  <a href="#pitch-deck-docs">Pitch Deck</a> •
  <a href="#primary-research">57-Student Survey</a> •
  <a href="#unit-economics">Unit Economics</a> •
  <a href="#architecture">Architecture &amp; MCP</a> •
  <a href="#getting-started">Run Locally</a>
</p>

</div>

---

## Executive Summary

**Swiggy Campus: MealLoop** is a campus-native food coordination and intelligence layer built directly into Swiggy's ecosystem. Rather than launching another rigid prepaid meal pass, MealLoop orchestrates **upfront all-inclusive discovery, scheduled hostel Meal Windows, window-tied group bill splitting, campus-gate fulfillment, and dish-level verified student feedback** into one closed loop:

$$\text{Discover All-In} \;\longrightarrow\; \text{Join Meal Window} \;\longrightarrow\; \text{Split \& Pay Share} \;\longrightarrow\; \text{Collect at Gate} \;\longrightarrow\; \text{Rate Dish (+25 pts)}$$

By pooling sub-₹150 hostel orders into four daily drop windows (`Breakfast`, `Lunch Break`, `Evening`, `Late Night`), MealLoop **eliminates delivery-fee sticker shock for students** (`₹30 → ₹15 → ₹0` tiered drops) while **cutting rider trips per drop by 3–5×** and turning low-AOV student orders contribution-positive for Swiggy.

---

<a id="pitch-deck-docs"></a>
## 🎬 Pitch Deck & Research Deliverables

<div align="center">

![Swiggy Campus MealLoop — Pitch Deck Walkthrough](docs/assets/mealloop-slides.gif)

</div>

| Deliverable | Link | Highlights |
| :--- | :--- | :--- |
| **Pitch Deck (PPTX)** | [Swiggy_Campus_MealLoop_Pitch_Deck.pptx](docs/Swiggy_Campus_MealLoop_Pitch_Deck.pptx) | Problem framing, 57-student survey insights, MealLoop architecture, pilot plan & unit economics |
| **Detailed Product & Architecture Doc** | [Swiggy_Campus_MealLoop_Detailed_Doc.md](docs/Swiggy_Campus_MealLoop_Detailed_Doc.md) | Full academic citations, competitive matrix, 41-route build verification, and MCP spec |
| **Swiggy Food MCP Tool Schemas** | [swiggy-mcp-schemas-summary.txt](docs/research/swiggy/swiggy-mcp-schemas-summary.txt) · [live-food-tools.json](docs/research/swiggy/live-food-tools.json) | All **20 dynamically discovered live Swiggy Food MCP tools** from `https://mcp.swiggy.com/food` |
| **Live Full-Stack Prototype** | `http://localhost:3000/campus` | Brand-authentic Swiggy Gilroy UI, 21 App Router pages, 19 API routes, and live Swiggy MCP OAuth 2.1 |

---

<a id="product-showcase"></a>
## 🖥️ Live Product Showcase

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/campus-mealloop-live.png" alt="MealLoop Command Centre" />
      <br /><sub><b>1. MealLoop Command Centre (<code>/campus</code>)</b><br />Swiggy-native Gilroy UI, College/Hostel/Gate selector, 4 live-countdown Meal Windows, Cold-Food Guard &amp; Demo Pool Simulator</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/campus-ai-meal-finder.png" alt="AI Intent Meal Finder" />
      <br /><sub><b>2. Intent-Based AI Meal Finder (<code>/campus</code>)</b><br />Natural query <i>"filling dinner under ₹150 before my study session"</i> → parsed intent pills, <i>"Why this matches"</i> tags, Veg icons &amp; floating white Swiggy <code>ADD</code> buttons</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/campus-group-split.png" alt="Window Group Cart & Bill Split" />
      <br /><sub><b>3. Window-Tied Group Cart (<code>/campus/group</code>)</b><br />Shareable room links (<code>?code=&amp;window=</code>), per-member item + 5% GST split, and cutoff unpaid-member guard</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/campus-unit-economics.png" alt="Swiggy Unit-Economics & Batching Simulator" />
      <br /><sub><b>4. Partner Ops &amp; Unit-Economics Simulator (<code>/campus/partner-dashboard</code>)</b><br />Live-synced windows, persisted Surplus Publisher, Rider Batching, and interactive slider proving <b>+₹22/order</b> Swiggy margin at ₹0 student delivery fee</sub>
    </td>
  </tr>
</table>

---

<a id="judge-walkthrough"></a>
## 🚀 60-Second Judge Walkthrough

Run `npm run dev` and open **`http://localhost:3000/campus`** to test the complete loop:

1. **Intent-Based AI Meal Finder (`/campus`):**
   - Type `"filling dinner under ₹150 before my study session"` into the search bar.
   - Observe **AI Intent Parsed** pills (`≤ ₹150`, `Filling portion`, `exam-night`, `mess-off`), per-card **`Why this matches`** badges, allergen exclusion chips (`No dairy`, `No gluten`, `No nuts`, `No soy`), and verified student portion counts (`42 students said filling`).
2. **Pooled Demand Fee Drop (`₹30 → ₹15 → ₹0`) (`/campus`):**
   - Click **`+ Simulate Students Joining`** in the Demo Pool Simulator strip under Scheduled Meal Windows — watch participants cross 15+ and delivery drop live to **`Free delivery`**, recalculating every dish's all-inclusive price automatically.
   - Click **`11:00 PM Late Night Window`** to inspect the **Late-Night Safety Handoff** selector.
3. **Window-Tied Group Split (`/campus/group`):**
   - Click **`Group Order & Split`** (carries `?window=` automatically), copy **`Share Link`** (`?code=&window=`), toggle **`Pay Share`**, and test **`Lock at Cutoff (Drop Unpaid)`** (blocks ₹0 empty orders if nobody paid; drops unpaid members cleanly while preserving 5% proportional GST).
4. **6-Stage Campus Tracking & Closed Trust Loop (`/orders` → `/campus/resolve`):**
   - Place any meal on `/campus` (note the **Gate Pickup Code `SWG-XXXX`** in the banner) → open **`/orders`** → step through all **6 tracking stages** → click **`Mark Collected ✓`** (`+25` pts) → submit a portion/packaging/photo review (`+25` pts) and return to `/campus` to see the review live on that exact dish card.
   - Click **`Report Issue`** to open `/campus/resolve?orderId=...` pre-filled with the order ID, evidence verification, case timeline, and human escalation.
5. **Partner Ops, Rider Assistance & Swiggy Unit Economics (`/campus/partner-dashboard`):**
   - View live-synced **Committed Windows**, publish a **Surplus Flash Deal** (persists & appears immediately on `/campus`), check **Rider Gate Batching**, and open Tab 3 to drag the **Unit-Economics & Batching Simulator** slider (`3 → 25` orders).
6. **Optional — Link a Live Swiggy Account (OAuth 2.1 + PKCE):**
   - Click **`Link Swiggy Account`** on `/campus` in Chrome/Edge (`http://localhost:3000`) to connect to `https://mcp.swiggy.com/food` and browse live saved addresses, real nearby restaurants, and live menus with Swiggy floating `ADD` buttons.

---

<a id="primary-research"></a>
## 📊 Primary Research: 57-Student Campus Survey

Every feature in MealLoop maps directly to empirical findings from our **57-student primary campus survey** (triangulated with 2025 Pune & 2026 Ludhiana hostel dining studies):

| Pain Point / Behavior | Survey Share | MealLoop Feature Directly Addressing It |
| :--- | :---: | :--- |
| **Hostel residents** navigating mess timings & gate rules | **75.4%** | College → Hostel → Allowed Drop Gate mapping (+ PG/Day-Scholar nearby landmark drops) |
| **Want a dedicated student campus mode** | **73.7%** | Native `Swiggy Campus` entry with authentic Swiggy Gilroy UI & Student Rewards |
| **Spend ≤ ₹150 per meal** (sensitive to hidden fee shock) | **56.1%** | Upfront **All-Inclusive Payable Price** + AI Intent Meal Finder (`Under ₹120 / ₹150 / ₹180`) |
| **Breakfast demand** (pre-class mess skips) | **29.8%** | `8:00 AM Breakfast Window` with pre-cutoff kitchen batching |
| **Late-night demand** (exam nights / closed mess) | **28.1%** | `11:00 PM Late-Night Window` + **Late-Night Safety Handoff** (staffed gate / guard desk) |
| **Want shared group carts with clean bill splitting** | **24.6%** | Window-tied Group Cart (`/campus/group`) with item-wise **5% GST** split & cutoff auto-drop |
| **Want verified dish-level student reviews & portion clarity** | **21.1%** | Dish-level `portionEnoughCount` (*"42 students said filling"*), packaging score, and `+25 pts` review loop |
| **Peak-hour delays & small-order delivery fees** | **19.3% / 17.5%** | Tiered pooled fee drops (`₹30 → ₹15 → ₹0`), Cold-Food Guard max-wait caps, and gate-aware ETAs |

---

## 🧱 The Four Core Pillars

1. **Affordable Meal Intelligence (`/campus`, `/restaurants`)**
   - Upfront all-inclusive payable prices (menu + taxes + packaging + pooled delivery − coupons) and an interactive `Final Payable Price ✓` ↔ `Base Menu Price` toggle on `/restaurants`.
   - Deterministic zero-latency natural-language intent meal finder + allergen exclusions + transparent **`Why this matches`** badges.
   - Monthly campus food spend tracking (`₹1840 / ₹3000`) and Swiggy Student Rewards (`+15` checkout, `+25` collection, `+25` dish review).
2. **Campus Demand Pooling (`/campus`, `/campus/group`)**
   - Four daily Scheduled Meal Windows (`8:00 AM`, `1:00 PM`, `8:00 PM`, `11:00 PM`) with **live 1-second cutoff countdowns**, Cold-Food Guard caps, and tiered delivery drops (`<10 → ₹30`, `10–14 → ₹15`, `≥15 → ₹0`).
   - Window-tied shared group rooms (`/campus/group`) with shareable `?code=&window=` links, item-wise 5% GST allocation, and **Lock at Cutoff (Drop Unpaid)**.
3. **Campus-Aware Fulfilment (`/campus`, `/orders`, `/campus/partner-dashboard`)**
   - 5 pilot Indian campuses (`MANIT Bhopal`, `IET DAVV Indore`, `MNIT Jaipur`, `VNIT Nagpur`, `IIT Bhilai`) + `"Off-Campus PG / Day Scholar"` nearby landmark option.
   - 6-stage campus tracking (`Placed → Preparing → Dispatched → Arrived at gate → Collect now → Collected`) with `SWG-XXXX` pickup codes.
   - Live-synced Partner Operations (pre-cutoff committed loads, College Calendar Demand Forecaster, persisted Surplus Meal Publisher) + Rider Gate-Batching Assistance.
4. **Campus Food Trust (`/campus`, `/orders`, `/campus/resolve`)**
   - Dish-level portion sufficiency verdicts, packaging scores (`4.7★`), on-time percentages, and exact-match post-delivery review updates.
   - Policy-backed order issue resolution (`/campus/resolve?orderId=...`) with optional photo evidence, transparent case timelines, and human escalation.

---

<a id="unit-economics"></a>
## 💰 Unit Economics & Batching Impact

MealLoop doesn't burn cash subsidizing solo deliveries — **tiered fee drops are self-funded by hostel-gate rider batching**:

| Students in Window | Student Delivery Fee | Rider Trips Needed (5 orders/trip) | Rider Trips Saved | Delivery Cost / Order | Est. Swiggy Margin / Order* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **4 orders** (Solo-like) | ₹30 | 1 | 3 saved | ₹13 | +₹49 *(high student fee friction)* |
| **10 orders** (Mid Tier) | **₹15** | 2 | **8 saved** | **₹10** | **+₹37** |
| **15 orders** (Free Tier) | **₹0 (Free)** | 3 | **12 saved** | **₹10** | **+₹22 (Contribution Positive)** |
| **25 orders** (Peak Mess-Off) | **₹0 (Free)** | 5 | **20 saved** | **₹10** | **+₹22 (at 5× order volume)** |

<sub>*Illustrative pilot model assuming ₹145 student AOV, ~22% restaurant commission (₹32), and ₹52 blended batched rider trip payout.</sub>

### Ecosystem Fit: Extending Swiggy, Not Duplicating It

| Existing Swiggy Primitive | What Swiggy Already Does | How MealLoop Orchestrates It for Campus |
| :--- | :--- | :--- |
| **Student Rewards & 99-Store** | Student discounts & budget items | Upfront all-inclusive payable prices + AI Intent Meal Finder + closed review reward loop |
| **Eco Saver** | Generic opt-in delivery batching | Mess-aware **Meal Windows** with visible hostel-gate fee drops (`₹30→₹15→₹0`) |
| **Group Ordering** | Shared multi-user cart | **Window-tied rooms** with shareable URLs, proportional 5% GST split & unpaid cutoff auto-drop |
| **Eatlists & Swiggy Seal** | Curated lists & hygiene badges | **Dish-level** student portion sufficiency verdicts (*"42 students said filling"*) & packaging ratings |
| **Bolt** | Fast delivery for select outlets | Realistic campus-gate ETAs, Cold-Food Guard wait caps & late-night staffed-gate handoffs |

---

<a id="architecture"></a>
## 🏗️ System & Swiggy MCP Architecture

```mermaid
flowchart LR
    U["Student / Partner / Rider Browser"] --> UI["Next.js 16 App Router UI<br/>(Swiggy Gilroy System · Tailwind v4)"]

    subgraph App["MealLoop Full-Stack Layer"]
        UI --> CampusAPI["Campus & Storefront APIs<br/>/api/campus/* · /api/cart · /api/orders · /api/support"]
        UI --> OAuthAPI["Swiggy MCP OAuth 2.1 + PKCE<br/>/api/campus/mcp/oauth/start &amp; callback"]
        UI --> McpProxy["Allowlisted MCP Proxy<br/>/api/campus/mcp"]
        CampusAPI --> Store["Local JSON Persistence<br/>(.swiggy-local-db.json)"]
    end

    subgraph SwiggyMCP["Swiggy Hosted Food MCP (mcp.swiggy.com)"]
        OAuthAPI -->|"DCR + PKCE S256 + State"| Auth["/auth/register · /auth/authorize · /auth/token"]
        McpProxy -->|"Bearer + Mcp-Session-Id<br/>Streamable HTTP JSON-RPC"| Food["/food (20 Live Tools:<br/>get_addresses, search_restaurants,<br/>get_restaurant_menu...)"]
    end
```

### Transparency: Live Swiggy MCP vs. Illustrative Prototype Data

| Capability | Data Mode | Implementation Details |
| :--- | :---: | :--- |
| Saved addresses, nearby restaurants, & live menus (after linking Swiggy) | **Live Swiggy MCP** | Real OAuth 2.1 + PKCE (`S256`) + DCR, `initialize`, `Mcp-Session-Id` header tracking, dynamic `tools/list` (`20` Food tools), and live `tools/call` |
| Campus meal catalog, pooled window counts, group cart, order stages, partner/rider/KPI views | **Illustrative Demo Data** | Persisted locally in `.swiggy-local-db.json` with explicit `Illustrative Demo Data` / `Live Swiggy MCP` status badges on `/campus` |
| AI Meal Finder & Order Resolution | **Deterministic Prototype** | Fast, zero-hallucination natural-language intent parser and transparent policy-rule engine with human escalation |

---

## 🗺️ Repository Structure, Routes & API Reference

<details>
<summary><b>Project Directory Layout</b></summary>

```text
Swiggy_Submission/
├── docs/
│   ├── Swiggy_Campus_MealLoop_Pitch_Deck.pptx     # 6-slide competition pitch deck
│   ├── Swiggy_Campus_MealLoop_Detailed_Doc.md     # Research, architecture & pilot plan
│   ├── assets/                                    # Banner & animated pitch deck GIF
│   ├── screenshots/                               # Live app screenshots (Command Centre, AI Finder, Group Split, Unit Economics)
│   └── research/swiggy/                           # 20-tool live Swiggy Food MCP schema dump & summary
├── public/sites/swiggy/                           # Authentic Gilroy fonts, food, Instamart & optimized Dineout assets
├── src/
│   ├── app/
│   │   ├── campus/                                # /campus, /campus/group, /campus/partner-dashboard, /campus/resolve
│   │   ├── orders/, restaurants/, instamart/, dineout/, search/, support/
│   │   └── api/                                   # 19 REST + Swiggy MCP OAuth 2.1/PKCE endpoints
│   ├── components/sites/swiggy/                   # SwiggyHomeClient, SubpageHeader, LoginDrawer, SwiggyIcons, Footer
│   ├── data/                                      # campus.ts (colleges, meals, surplus) & swiggy.ts
│   └── lib/
│       ├── mcp/                                   # swiggyOAuth.ts (DCR + PKCE) & swiggyMcpClient.ts (Mcp-Session-Id)
│       └── server/store.ts                        # Validated JSON persistence & campus domain logic
├── Dockerfile & docker-compose.yml                # Standalone production container setup
└── .env.example                                   # Swiggy MCP OAuth configuration template
```

</details>

| Route | Purpose |
| :--- | :--- |
| `/` | Swiggy storefront with Campus entry, location search, food/Instamart/Dineout carousels, and OTP login drawer |
| `/campus` | **MealLoop Command Centre** — Onboarding, Scheduled Meal Windows with live countdowns & demo simulator, Intent AI Meal Finder, Cold-Food Guard, Late-Night safety, Surplus Deals, and Live Swiggy MCP restaurants & menus |
| `/campus/group` | Window-tied Group Cart (`?code=&window=`) with shareable links, item-wise 5% GST split, and cutoff unpaid-member drop |
| `/campus/partner-dashboard` | 3-tab Operations Suite: Live-synced Committed Windows + Demand Forecaster + Persisted Surplus Publisher, Rider Gate Batching, and **Interactive Unit-Economics Simulator** |
| `/campus/resolve` | Policy-backed order issue resolution (`?orderId=`), optional photo evidence checks, case timeline, and human escalation |
| `/orders` | 6-stage campus order tracking with pickup codes, verified dish/portion/packaging review loop (`+25` pts), and Dineout reservations |
| `/restaurants`, `/instamart`, `/dineout`, `/search`, `/support` | Integrated Swiggy ecosystem pages (category filters, `Final Payable Price` toggle, quantity steppers, table bookings, and FAQs) |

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

<a id="getting-started"></a>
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
Open **[http://localhost:3000/campus](http://localhost:3000/campus)** (or **[http://localhost:3000](http://localhost:3000)** for the Swiggy storefront).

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

- **Verified Production Build:** `npm run check` passes with **0 TypeScript errors**, **0 ESLint errors**, and **41/41 App Router routes** generated cleanly.
- **Responsive Across All Viewports:** **0px horizontal overflow** verified across Mobile (`360×800`), Tablet (`768×1024`), and Desktop (`1440×900`).
- **Hardened API Layer:** Strict MCP server allowlist (`food | im | dineout | scenes`), JSON parse `try/catch` guards, field-whitelisted profile updates, visitor-scoped order tracking & support tickets, `HttpOnly`/`SameSite=Lax` cookies, and `.dockerignore` protection against secret leaks.
- **Asset Performance:** Homepage Dineout imagery compressed by **88%** (`3.37 MB → 396 KB`).

---

<div align="center">
  <sub>Built with ❤️ for the <b>Swiggy Food for Thought Challenge 2.0</b> · Licensed under <a href="LICENSE">MIT</a></sub>
</div>
