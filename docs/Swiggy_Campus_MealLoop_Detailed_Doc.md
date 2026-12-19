# Swiggy Campus: MealLoop — Detailed Problem Statement, Solution & Implementation Document

**Competition:** Swiggy Food for Thought Challenge 2.0 (*"What should Swiggy build next for India's college students?"*)  
**Product Name:** Swiggy Campus: MealLoop  
**Tagline:** *Affordable meals. Smarter campus drops. Better food decisions.*  
**Repository:** https://github.com/Kabirroy12345/Swiggy_Submission  
**Pitch Deck:** [Swiggy_Campus_MealLoop_Pitch_Deck.pptx](Swiggy_Campus_MealLoop_Pitch_Deck.pptx)

---

## 1. Problem Statement (PS)

### 1.1 The Core Campus Food Problem
College students across India — especially hostel residents — do not just struggle with "ordering food." They struggle with **four disconnected decisions** every time they skip a hostel mess meal or study late:
1. **Affordability & Sticker Shock:** Menu prices look cheap, but taxes, packaging, and delivery fees push ₹100–₹130 meals well past a student's ₹150 ceiling.
2. **Mess-Schedule Mismatches:** Hostel messes close early or have rigid timings, leaving students stranded during breakfast rushes, between-class breaks, and late-night exam study sessions.
3. **Group Coordination Friction:** Friends frequently order together to justify fees, but coordinating outlets, collecting money, and splitting taxes/delivery charges item-by-item is manual and messy.
4. **Campus Gate Fulfilment & Dish Trust:** Standard delivery ETAs ignore campus gate restrictions, peak-hour hostel bottlenecks, and whether a dish is actually *filling enough for one student*.

### 1.2 Primary Research (57-Student Campus Survey)
Our primary survey of **57 college students** validated both the pain points and the demand for a campus-aware solution:

| Metric | Survey Result | Count | Product Implication |
| :--- | :---: | :---: | :--- |
| **Hostel residents** | **75.4%** | 43 / 57 | Campus gate mapping & mess-aware scheduling are essential |
| **Interested in a student-focused experience** | **73.7%** | — | Strong pull for a dedicated Campus mode |
| **Spend up to ₹150 per meal** | **56.1%** | 32 / 57 | Upfront all-inclusive pricing under ₹150 is critical |
| **Breakfast demand** | **29.8%** | — | Morning mess-skipping / pre-class window opportunity |
| **Late-night demand** | **28.1%** | — | Exam-night / post-mess window with safety options |
| **Group ordering & split-payment interest** | **24.6%** | — | Window-tied shared cart with individual bill allocation |
| **Verified student reviews requested** | **21.1%** | — | Most-requested individual feature (dish-level trust & portion) |
| **Peak-hour delivery delays** | **19.3%** | — | Need for predictable scheduled campus drops |
| **Delivery charges on small orders** | **17.5%** | — | Need for pooled delivery fee drops (`₹30 → ₹15 → ₹0`) |
| **Reliable ETA demand** | **17.5%** | — | Gate-aware ETA windows instead of optimistic estimates |

### 1.3 Supporting Academic & Market Evidence
- **2025 Pune Hostel Study (Taylor & Francis Online):** Peer-reviewed research on hostel students confirmed that food quality, attitudes toward mess food, and social influences drive students to skip hostel mess meals for outside food.
- **2026 Ludhiana Cross-Sectional Study (420 Medical Undergraduates):** Reported widespread dissatisfaction with hostel food paired with substantial reliance on online food delivery.
- **Customer Grievance Context (CCPA & Reddit):** Public grievance records and customer reports around missing items, broken food seals, and partial/unresolved refunds reinforce the need for dish-level packaging feedback and transparent, policy-backed resolution.

### 1.4 Competitive & Ecosystem Differentiation (Why Not Just Existing Swiggy?)
Swiggy already operates **Student Rewards**, **Pocket Hero / 99-Store**, **Eco Saver**, **Group Ordering**, **Eatlists**, **Bolt**, **Swiggy Seal**, **Instamart**, and **Dineout**. MealLoop **does not duplicate** these — it adds the missing **campus-specific orchestration layer**:

| Existing Swiggy Capability | What Swiggy Already Does | MealLoop's Campus Differentiation |
| :--- | :--- | :--- |
| **Student Rewards & 99-Store** | Student discounts & low-price menu items | Upfront all-inclusive payable price + budget-aware meal planning |
| **Eco Saver** | Generic opt-in delivery batching | Campus-timed **Meal Windows** (`Breakfast`, `Lunch`, `Evening`, `Late Night`) with hostel gate pooling & visible fee drops |
| **Group Ordering** | Shared cart collaboration | Rooms tied to a specific Meal Window's cutoff & drop gate, with automatic item-wise GST/fee splitting and unpaid-member cutoff handling |
| **Eatlists & Swiggy Seal** | Curated food lists & hygiene checks | **Dish-level** verified student reviews, real dish photos, and portion sufficiency verdicts (*"42 students said enough"*) |
| **Bolt** | Fast delivery for eligible outlets | Realistic campus-gate ETA windows, cold-food guardrails, and late-night staffed-gate / landmark pickup options |

---

## 2. Proposed Solution: Swiggy Campus MealLoop

### 2.1 Core User Journey
MealLoop unifies meal discovery, demand pooling, group payment, campus pickup, and verified dish feedback into one continuous loop:

$$\text{Discover} \rightarrow \text{Join a Meal Window} \rightarrow \text{Pay Your Share} \rightarrow \text{Collect at Gate} \rightarrow \text{Rate Dish}$$

### 2.2 The Four Pillars of MealLoop

1. **Pillar 1 — Affordable Meal Intelligence**
   - **All-Inclusive Payable Price Toggle:** Shows the true payable price (menu price + taxes, packing, delivery fee, and coupons) upfront across campus cards and `/restaurants`.
   - **Natural-Language AI Meal Finder:** Students can type natural requests like *"filling dinner under ₹150 before my study session"* or use quick ₹120 / ₹150 / ₹180 chips, Veg / Non-Veg / Jain, and allergen filters. Each result explains *"Why this matches"*, shows portion sufficiency, and indicates which Meal Window delivers it in time.
   - **Monthly Food Spend & Student Rewards:** Tracks monthly campus food expenditure and awards loyalty points/streaks linked to Swiggy Student Rewards when joining windows, collecting on time, and submitting dish feedback.

2. **Pillar 2 — Campus Demand Pooling (Hero Feature)**
   - **Live Campus Meal Windows Board:** Four daily windows (**Breakfast**, **Lunch Break**, **Evening**, **Late Night**), each displaying:
     - Live countdown to order cutoff (*"Restaurant starts cooking at cutoff"*)
     - Number of students joined (`Illustrative data` in demo mode)
     - **Tiered Delivery Fee Drop:** Fee visibly drops as more students join (e.g., `₹30 → ₹15 → ₹0`)
     - Designated campus drop point & maximum wait cap
     - Automatic lock at cutoff (*"Order confirmed, preparing"*)
   - **Window-Tied Group Cart (`/campus/group`):** Friends join via room code or share link inside a chosen Meal Window. Each member sees their own items, proportional GST/fees, and `Added items / Paid / Waiting` status. Unpaid members are cleanly removed at cutoff without blocking paid members.

3. **Pillar 3 — Campus-Aware Fulfilment & Safeguards**
   - **Campus Onboarding & Gate Mapping:** Select college (e.g., MANIT Bhopal, IET DAVV Indore, MNIT Jaipur, VNIT Nagpur, IIT Bhilai), hostel/block, and allowed drop gate (plus a **"Nearby landmark drop"** option for PG/day-scholar students).
   - **Mess-Off & Exam Night Modes:** Dedicated discovery modes tailored to closed messes and late-night study sessions.
   - **6-Stage Campus Tracking & Pickup Code:** `Placed → Preparing → Dispatched → Arrived at gate → Collect now → Collected`, with a pickup code and gate instruction (e.g., *"Hostel 4 gate, security desk"*).
   - **Built-In Operational Safeguards:**
     - *Cold-Food Guard:* Displays max wait time per window and warns/offers an alternative window if prep slips.
     - *Late-Night Safety:* Choice of staffed gate, in-hostel handoff, or nearby landmark drop.
     - *No-Show & Cutoff Clarity:* Clear hold/reminder rules and cutoff behaviour shown before joining.

4. **Pillar 4 — Campus Food Trust**
   - **Dish-Level Verified Student Reviews & Portion Intelligence:** Displays portion verdicts (*enough / not enough for one person*), student dish photos, quality ratings, and packaging feedback.
   - **Closed Post-Delivery Feedback Loop:** Confirming `"Collected"` triggers a quick rating prompt (optional dish photo, portion verdict, quality, packaging) that **immediately updates the dish card** in discovery and awards Student Rewards points.
   - **Policy-Backed AI Order Resolution (`/campus/resolve`):** Evaluates missing/wrong items, damaged packaging, cancellation fees, or missed ETA with photo evidence, policy eligibility (*"Eligible for refund, pending verification"* — never falsely claiming instant auto-approved payouts), a visible case timeline, and an **"Escalate to a human"** action.

---

## 3. What Was Built: Technical Architecture & File Inventory

### 3.1 Application Pages & User Flows (`src/app/`)
- **`/` (`src/app/page.tsx`)** — Full Swiggy storefront homepage with Campus entry points in header/footer and navigation across Food, Instamart, Dineout, and Campus.
- **`/campus` (`src/app/campus/page.tsx`)** — **MealLoop Command Centre**, featuring:
  - College, hostel/block, and drop-gate onboarding (plus PG/day-scholar landmark option)
  - Live **Campus Meal Windows** hero board with countdowns, tiered fee drops, and seeded evening fill-up demo scenario
  - Natural-language **AI Meal Finder** with All-Inclusive Price toggle, Veg/Jain/allergen filters, and Swiggy MCP live-data badge support
  - **Campus Collection & Tracking** (6 stages + pickup code) and **Post-Delivery Feedback** loop
  - **Swiggy MCP Connection Status** (`Demo Mode` / `Connecting` / `Live MCP`), **Delivery Partner (Rider Assistance) View**, **Pilot KPI Panel** (`Illustrative data`), **Dineout Under ₹600 for 2 Hook**, and **Reset Demo Data** control.
- **`/campus/group` (`src/app/campus/group/page.tsx`)** — Window-tied shared group room with room code sharing, individual item-wise cost allocation, proportional GST/delivery split, per-member payment status, and cutoff countdown.
- **`/campus/partner-dashboard` (`src/app/campus/partner-dashboard/page.tsx`)** — 3-tab operations & business suite: live-synced pre-cutoff committed orders per Meal Window, calendar demand forecaster (`Regular Week` / `Mess-Off Day` / `Exam Week`), persisted Surplus Meal Publisher (flows to `/campus`), Rider Gate-Batching Assistance, and an interactive **Swiggy Unit-Economics & Batching Simulator** slider (`3 → 25` orders).
- **`/campus/resolve` (`src/app/campus/resolve/page.tsx`)** — Policy-backed AI Order Resolution engine with evidence upload/checks, case timeline, and human escalation.
- **Main Swiggy Ecosystem Pages:** `/restaurants`, `/restaurants/[id]/dineout`, `/dineout`, `/instamart`, `/orders`, `/search`, `/support`, `/swiggy-super`, `/about`, `/corporate`, `/team`, `/careers`, `/city/[slug]`, `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`.

### 3.2 Backend API Routes (`src/app/api/`)
- **Campus & MealLoop APIs:**
  - `GET/POST /api/campus/profile` — Campus onboarding, hostel/gate selection, and Swiggy Student Rewards / monthly budget state
  - `GET/POST /api/campus/windows` — Campus Meal Windows board, joining windows, tiered fee calculation, and stage updates
  - `GET/POST /api/campus/group-cart` — Shared group cart rooms, member items, item-wise split, and payment status
  - `GET/POST /api/campus/reviews` — Dish-level student reviews and post-delivery feedback submission (`+25` Student Rewards pts once per order)
  - `GET/POST /api/campus/surplus` — Persisted partner surplus flash deals surfaced live on `/campus`
  - `POST /api/campus/demo` — Demo scenario seeding & reset controls
- **Swiggy MCP & OAuth 2.1 + PKCE APIs:**
  - `GET /api/campus/mcp/oauth/start` — Generates PKCE `code_verifier`/`code_challenge` (`S256`) and `state`, performs Dynamic Client Registration if needed, and redirects to `https://mcp.swiggy.com/auth/authorize`
  - `GET /api/campus/mcp/callback` — Validates `state`, exchanges authorization code with PKCE verifier, and stores server-side OAuth session (never exposing tokens/verifiers to browser JS)
  - `POST /api/campus/mcp/oauth/logout` — Disconnects/revokes the Swiggy MCP session
  - `GET/POST /api/campus/mcp` — Proxies `initialize`, `tools/list`, and `tools/call` to `https://mcp.swiggy.com/food` via Streamable HTTP
- **Auth & Core Swiggy APIs:**
  - `/api/auth/send-otp`, `/api/auth/verify-otp`, `/api/auth/me` — Local demo OTP authentication (`LoginDrawer.tsx` also includes a direct **"Continue with Swiggy Mobile OTP →"** button to trigger `/api/campus/mcp/oauth/start`)
  - `/api/cart`, `/api/orders`, `/api/orders/track`, `/api/dineout/bookings`, `/api/search`, `/api/support/resolve`

### 3.3 Core Server & MCP Libraries (`src/lib/`)
- `src/lib/mcp/swiggyOAuth.ts` — OAuth 2.1 + PKCE helpers, Dynamic Client Registration, server-side token storage, and token refresh handling.
- `src/lib/mcp/swiggyMcpClient.ts` — Streamable HTTP MCP client with `Mcp-Session-Id` management, protocol initialization, dynamic `tools/list` discovery (`20` live Food tools verified after OAuth), timeout/retry handling, and structured logging without credentials.
- `src/lib/server/store.ts` — Local JSON persistence for demo state (`.swiggy-local-db.json` and `.swiggy-mcp-oauth.json`, both gitignored).

---

## 4. Live vs. Simulated Feature Matrix (Transparency)

| Capability | Current Status | Data Source & Labelling |
| :--- | :---: | :--- |
| **OAuth 2.1 + PKCE Authentication** | **Live** | Swiggy hosted OAuth (`https://mcp.swiggy.com/auth/authorize`) |
| **MCP Tool Discovery (`tools/list`)** | **Live** | `https://mcp.swiggy.com/food` (`20` Food tools discovered dynamically) |
| **Saved Addresses, Restaurant Search & Live Menus** | **Live (when connected)** | Badged **"Live Swiggy MCP"** when live; graceful fallback to sample data in Demo Mode |
| **Campus Meal Windows & Tiered Fee Drops** | **Campus Layer / Simulated** | Local orchestration in `/api/campus/windows`; labelled **`Illustrative data`** |
| **Shared Group Cart & Item-Wise Split** | **Campus Layer / Simulated** | Local room state in `/api/campus/group-cart`; ready to pair with each member's cart |
| **Dish-Level Reviews & Portion Verdicts** | **Campus Layer / Simulated** | Seeded + interactive user submissions via `/api/campus/reviews`; labelled **`Illustrative data`** |
| **Partner Dashboard, Rider View & Pilot KPIs** | **Simulated** | Operational & pilot measurement views; labelled **`Illustrative data`** |
| **AI Order Resolution (`/campus/resolve`)** | **Simulated** | Policy-checked resolution workflow with human escalation |

---

## 5. Business Case & Pilot Execution Plan

### 5.1 Illustrative Pilot Unit Economics (1 Campus, 500 Students)
*Note: Illustrative pilot assumptions for business-case modelling, not proven results.*
- **Participating Students:** `500`
- **Weekly Order Frequency:** `2` orders / student / week → **`1,000` weekly orders**
- **Average Order Value (AOV):** `₹150` all-in → **`₹1,50,000` weekly GMV**
- **Campus Batching Participation:** `40%` (`400` batched MealLoop orders vs. `600` standard orders)
- **Sustainability Equation:**
  $$\text{Incremental Contribution} = \text{Incremental Revenue} + \text{Delivery Savings} - \text{Additional Costs}$$
  Because tiered fee drops (`₹30 → ₹15 → ₹0`) only unlock when enough students join a window, delivery discounts are **self-funded by rider trip batching** rather than permanent cash burn.

### 5.2 Pilot Rollout & KPIs
- **Pilot Zone:** 1 residential college (e.g., MANIT Bhopal) across 4–6 hostel gates and 5–8 high-frequency partner restaurants.
- **Tracked Pilot KPIs:** Window fill rate, orders per rider trip, net cost per delivered order, repeat window-join rate, average delivery fee per window, and on-time gate collection rate.
- **Verified Build Check:** `npm run check` (`eslint`, `tsc --noEmit`, `next build` across 41 routes) passes with `0` errors.
