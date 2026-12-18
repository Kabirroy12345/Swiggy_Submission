"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SURPLUS_MEALS } from "@/data/campus";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

type CalendarPhase = "normal" | "mess-off" | "exam-week";
type OpsView = "restaurant" | "rider" | "pilot-kpi";

interface LiveWindowDto {
  id: string;
  label: string;
  time: string;
  cutoff: string;
  participants: number;
  pooledDeliveryFee: number;
  locked: boolean;
}

const DEMAND_BY_PHASE: Record<
  CalendarPhase,
  { label: string; ordersPerDay: number; peakWindow: string; topItems: string; prepAdvice: string }
> = {
  normal: {
    label: "Regular Academic Week",
    ordersPerDay: 420,
    peakWindow: "1:00 PM Lunch & 8:00 PM Evening",
    topItems: "Student Thali, Aloo Paratha, Masala Dosa",
    prepAdvice: "Standard batch prep; start cooking at window cutoff.",
  },
  "mess-off": {
    label: "Hostel Mess-Off Day (Sunday / Holiday)",
    ordersPerDay: 790,
    peakWindow: "12:30 PM – 2:30 PM & 8:00 PM – 10:30 PM",
    topItems: "Deluxe Thali (+88%), Chicken Dum Biryani (+74%), Chole Bhature",
    prepAdvice: "Increase thali & biryani prep by +80% before 12:35 PM & 7:35 PM cutoffs.",
  },
  "exam-week": {
    label: "Mid-Sem / End-Sem Exam Week",
    ordersPerDay: 940,
    peakWindow: "11:00 PM – 2:00 AM (Late-Night Window)",
    topItems: "Paneer Roll + Cold Coffee (+140%), Steamed Momos",
    prepAdvice: "Keep kitchen active for 11:00 PM Late-Night Window cutoff.",
  },
};

const PREP_LOAD_BY_WINDOW: Record<string, string> = {
  "mw-breakfast": "Aloo Paratha, Masala Dosa & Poha combos",
  "mw-lunch": "Student Deluxe Thali & Chole Bhature combos",
  "mw-evening": "Chicken Dum Biryani, Veg Momos & Deluxe Thali",
  "mw-latenight": "Double Paneer Roll + Cold Coffee & Steamed Momos",
};

const RIDER_GATE_BATCHES = [
  {
    gate: "Hostel 4 & 5 Gate (Security Desk)",
    ordersInTrip: 8,
    waitSaved: "14 mins saved vs solo drops",
    instruction: "Park by security cabin; call students via pickup code board.",
  },
  {
    gate: "SAC / Academic Block Gate",
    ordersInTrip: 6,
    waitSaved: "11 mins saved vs solo drops",
    instruction: "Class-break drop at 1:00 PM; 15-min hold window at desk.",
  },
  {
    gate: "MANIT Main Gate (Staffed)",
    ordersInTrip: 4,
    waitSaved: "7 mins saved",
    instruction: "Late-night safe handoff zone; verify 4-digit pickup code.",
  },
];

export default function CampusPartnerDashboardPage() {
  const [view, setView] = useState<OpsView>("restaurant");
  const [phase, setPhase] = useState<CalendarPhase>("exam-week");
  const [liveWindows, setLiveWindows] = useState<LiveWindowDto[]>([]);
  const [surplusList, setSurplusList] = useState<
    { id: string; name: string; surplusPrice: number; restaurant: string }[]
  >(
    SURPLUS_MEALS.map((s) => ({
      id: s.id,
      name: s.name,
      surplusPrice: s.surplusPrice,
      restaurant: s.restaurant,
    }))
  );
  const [newTitle, setNewTitle] = useState("");
  const [newPrice, setNewPrice] = useState("129");
  const [surplusError, setSurplusError] = useState<string | null>(null);
  const [surplusSaved, setSurplusSaved] = useState<string | null>(null);

  // Interactive Unit-Economics & Batching Simulator state
  const [simOrders, setSimOrders] = useState(15);

  useEffect(() => {
    fetch("/api/campus/windows", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { windows?: LiveWindowDto[] }) => {
        if (d.windows) setLiveWindows(d.windows);
      })
      .catch(() => {});

    fetch("/api/campus/surplus", { cache: "no-store" })
      .then((r) => r.json())
      .then(
        (d: {
          surplusMeals?: { id: string; mealName: string; campusPrice: number; restaurant: string }[];
        }) => {
          if (d.surplusMeals && d.surplusMeals.length > 0) {
            const persisted = d.surplusMeals.map((s) => ({
              id: s.id,
              name: s.mealName,
              surplusPrice: s.campusPrice,
              restaurant: s.restaurant,
            }));
            setSurplusList([
              ...persisted,
              ...SURPLUS_MEALS.map((s) => ({
                id: s.id,
                name: s.name,
                surplusPrice: s.surplusPrice,
                restaurant: s.restaurant,
              })),
            ]);
          }
        }
      )
      .catch(() => {});
  }, []);

  const forecast = DEMAND_BY_PHASE[phase];

  // Unit-Economics Math (Illustrative Swiggy campus model)
  const simStudentFee = simOrders >= 15 ? 0 : simOrders >= 10 ? 15 : 30;
  const simRiderTrips = Math.max(1, Math.ceil(simOrders / 5));
  const simTripsSaved = Math.max(0, simOrders - simRiderTrips);
  const simDeliveryCostPerOrder = Math.round((simRiderTrips * 52) / simOrders);
  const simCommissionPerOrder = 32; // ~22% on ₹145 AOV
  const simContributionMargin = simCommissionPerOrder + simStudentFee - simDeliveryCostPerOrder;

  const publishSurplus = async (e: React.FormEvent) => {
    e.preventDefault();
    setSurplusError(null);
    setSurplusSaved(null);
    const trimmed = newTitle.trim();
    const numericPrice = Number(newPrice);
    if (!trimmed) {
      setSurplusError("Please enter a surplus meal box name.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 20 || numericPrice > 2000) {
      setSurplusError("Campus surplus price must be between ₹20 and ₹2000.");
      return;
    }
    try {
      const res = await fetch("/api/campus/surplus", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mealName: trimmed,
          campusPrice: numericPrice,
          restaurant: "Annapurna Mess & Kitchen",
        }),
      });
      const data = (await res.json()) as {
        surplusMeal?: { id: string; mealName: string; campusPrice: number; restaurant: string };
        error?: string;
      };
      if (!res.ok || !data.surplusMeal) {
        setSurplusError(data.error ?? "Could not publish surplus meal.");
        return;
      }
      setSurplusList((prev) => [
        {
          id: data.surplusMeal!.id,
          name: data.surplusMeal!.mealName,
          surplusPrice: data.surplusMeal!.campusPrice,
          restaurant: data.surplusMeal!.restaurant,
        },
        ...prev,
      ]);
      setNewTitle("");
      setSurplusSaved(`Published "${data.surplusMeal.mealName}" (₹${data.surplusMeal.campusPrice}) — now live on /campus!`);
    } catch {
      setSurplusError("Network error publishing surplus meal.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f5]">
      <SubpageHeader />

      <main className="mx-auto w-full max-w-[1160px] flex-1 px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#02060c] p-8 text-white">
          <div>
            <Link href="/campus" className="text-[13px] font-bold text-[#ff5200] hover:underline">
              ← Back to MealLoop Student View
            </Link>
            <h1 className="mt-2 text-[30px] sm:text-[36px] font-bold">
              Campus Operations, Rider Assistance &amp; Pilot KPIs
            </h1>
            <p className="mt-1 text-[14px] text-white/80">
              Live window participant sync, rider gate-batching assistance, and interactive Swiggy unit-economics simulator.
            </p>
          </div>
          <span className="rounded-xl bg-[#ff5200] px-4 py-2 text-[13px] font-bold">
            Illustrative Pilot Data · MANIT Bhopal
          </span>
        </div>

        {/* View Switcher */}
        <div className="flex flex-wrap gap-3">
          {(
            [
              ["restaurant", "1. Restaurant Ops (Committed Windows)"],
              ["rider", "2. Delivery Partner View (Rider Assistance)"],
              ["pilot-kpi", "3. Pilot KPI & Unit-Economics Simulator"],
            ] as [OpsView, string][]
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setView(k)}
              className={`rounded-full px-5 py-2.5 text-[14px] font-bold cursor-pointer ${
                view === k
                  ? "bg-[#02060c] text-white"
                  : "border border-[rgba(2,6,12,0.15)] bg-white text-[#02060c]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {view === "restaurant" && (
          <>
            {/* Committed Orders synced from /api/campus/windows */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[20px] font-bold text-[#02060c]">
                    Committed Orders per Meal Window (Synced with Student Pool)
                  </h2>
                  <p className="text-[13px] text-[#686b78]">
                    Restaurants receive consolidated prep loads at cutoff — join or simulate a window on /campus and watch these counts update live.
                  </p>
                </div>
                <span className="rounded-md bg-[#eafde8] px-2.5 py-1 text-[11px] font-bold text-[#0f8a65]">
                  Live local pool sync
                </span>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {liveWindows.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl border border-[rgba(2,6,12,0.1)] p-4 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-[16px] font-bold text-[#02060c]">
                        {w.time} {w.label}
                      </h3>
                      <span className="rounded-full bg-[#fff5f0] px-2.5 py-0.5 text-[12px] font-bold text-[#ff5200]">
                        {w.participants} committed
                      </span>
                    </div>
                    <p className="text-[13px] font-semibold text-[#3d4152]">
                      Prep Load: {PREP_LOAD_BY_WINDOW[w.id] ?? "Assorted Campus Combos"}
                    </p>
                    <div className="flex items-center justify-between text-[12px] pt-2 border-t border-[#f0f0f5]">
                      <span className="text-[#686b78]">
                        {w.cutoff} • Fee tier: {w.pooledDeliveryFee === 0 ? "₹0" : `₹${w.pooledDeliveryFee}`}
                      </span>
                      <span className="font-bold text-[#0f8a65]">
                        {w.locked ? "Confirmed — Cooking started" : "Accepting until cutoff"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Demand Forecaster */}
            <section className="rounded-3xl bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[18px] font-bold text-[#02060c]">
                    College Calendar Demand Forecaster (Illustrative)
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["normal", "Regular Week"],
                      ["mess-off", "Mess-Off Day"],
                      ["exam-week", "Exam Week"],
                    ] as [CalendarPhase, string][]
                  ).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setPhase(k)}
                      className={`rounded-full px-4 py-1.5 text-[13px] font-bold cursor-pointer ${
                        phase === k
                          ? "bg-[#02060c] text-white"
                          : "border border-[rgba(2,6,12,0.15)] text-[#02060c]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-5 rounded-2xl bg-[#f8f8fa] p-5 md:grid-cols-4">
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#686b78]">Expected Volume</p>
                  <p className="mt-1 text-[24px] font-bold text-[#ff5200]">
                    {forecast.ordersPerDay} orders/day
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#686b78]">Peak Window</p>
                  <p className="mt-1 text-[14px] font-bold text-[#02060c]">{forecast.peakWindow}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#686b78]">High-Demand Items</p>
                  <p className="mt-1 text-[14px] font-bold text-[#02060c]">{forecast.topItems}</p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase text-[#686b78]">Prep Guidance</p>
                  <p className="mt-1 text-[13px] font-semibold text-[#0f8a65]">{forecast.prepAdvice}</p>
                </div>
              </div>
            </section>

            {/* Persisted Surplus Meal Publisher */}
            <section className="rounded-3xl bg-white p-6 shadow-sm space-y-4">
              <div>
                <h2 className="text-[18px] font-bold text-[#02060c]">
                  Surplus Meal Publisher (Persists to Student View)
                </h2>
                <p className="text-[12px] text-[#686b78]">
                  Published surplus boxes are saved and immediately displayed on `/campus` for students.
                </p>
              </div>
              {surplusError && (
                <p role="alert" className="rounded-xl bg-red-50 px-4 py-2 text-[13px] font-semibold text-red-700">
                  {surplusError}
                </p>
              )}
              {surplusSaved && (
                <p className="rounded-xl bg-[#eafde8] px-4 py-2 text-[13px] font-semibold text-[#0f8a65]">
                  {surplusSaved}
                </p>
              )}
              <form onSubmit={publishSurplus} className="flex flex-wrap gap-3">
                <label htmlFor="surplus-title" className="sr-only">
                  Surplus Meal Name
                </label>
                <input
                  id="surplus-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. 2x Dal Makhani + 4 Roti Box"
                  className="h-11 flex-1 rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px]"
                />
                <label htmlFor="surplus-price" className="sr-only">
                  Campus Price (₹)
                </label>
                <input
                  id="surplus-price"
                  type="number"
                  min={20}
                  max={2000}
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="h-11 w-24 rounded-xl border border-[rgba(2,6,12,0.15)] px-3 text-[14px] font-bold"
                />
                <button
                  type="submit"
                  className="h-11 rounded-xl bg-[#1ba672] px-5 text-[14px] font-bold text-white cursor-pointer"
                >
                  + Publish
                </button>
              </form>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {surplusList.slice(0, 6).map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-[rgba(2,6,12,0.08)] px-4 py-2.5 text-[13px]"
                  >
                    <span className="font-bold text-[#02060c]">{s.name}</span>
                    <span className="font-bold text-[#0f8a65]">₹{s.surplusPrice}</span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {view === "rider" && (
          <section className="rounded-3xl bg-white p-7 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[22px] font-bold text-[#02060c]">
                  Delivery Partner View — Gate Batching Assistance
                </h2>
                <p className="text-[13px] text-[#686b78]">
                  Designed as a rider-assistance tool: single drop-point batches reduce gate waiting time and eliminate hostel-block confusion.
                </p>
              </div>
              <span className="rounded-md bg-[#f0f0f5] px-2.5 py-1 text-[11px] font-bold text-[#535665]">
                Illustrative rider trip
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {RIDER_GATE_BATCHES.map((b) => (
                <div key={b.gate} className="rounded-2xl border border-[rgba(2,6,12,0.1)] p-5 space-y-2">
                  <span className="rounded-full bg-[#eafde8] px-2.5 py-0.5 text-[11px] font-bold text-[#0f8a65]">
                    {b.ordersInTrip} orders in 1 trip
                  </span>
                  <h3 className="text-[16px] font-bold text-[#02060c]">{b.gate}</h3>
                  <p className="text-[13px] font-bold text-[#ff5200]">{b.waitSaved}</p>
                  <p className="text-[13px] text-[#535665]">{b.instruction}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {view === "pilot-kpi" && (
          <div className="space-y-6">
            {/* Interactive Unit-Economics & Batching Simulator */}
            <section className="rounded-3xl bg-white p-7 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="rounded-full bg-[#eafde8] px-3 py-1 text-[11px] font-bold text-[#0f8a65]">
                    Interactive Business Model
                  </span>
                  <h2 className="mt-1.5 text-[22px] font-bold text-[#02060c]">
                    Swiggy Campus Unit-Economics &amp; Batching Simulator
                  </h2>
                  <p className="text-[13px] text-[#686b78]">
                    Drag the slider to see how pooling ₹145 student orders into one hostel-gate Meal Window flips Swiggy contribution margin positive even at ₹0 delivery fee.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#f8f8fa] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="unit-econ-slider" className="text-[14px] font-bold text-[#02060c]">
                    Students Joined in 8:00 PM Hostel Window: <span className="text-[#ff5200]">{simOrders} orders</span>
                  </label>
                  <span className="text-[12px] font-bold text-[#535665]">
                    Tier: {simOrders >= 15 ? "Free Delivery (15+)" : simOrders >= 10 ? "Half-Price (10–14)" : "Standard (<10)"}
                  </span>
                </div>
                <input
                  id="unit-econ-slider"
                  type="range"
                  min={3}
                  max={25}
                  value={simOrders}
                  onChange={(e) => setSimOrders(Number(e.target.value))}
                  className="w-full accent-[#ff5200] cursor-pointer"
                />

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="rounded-xl bg-white p-4 border border-[rgba(2,6,12,0.08)]">
                    <p className="text-[11px] font-bold uppercase text-[#686b78]">Student Delivery Fee</p>
                    <p className="mt-1 text-[24px] font-bold text-[#0f8a65]">
                      {simStudentFee === 0 ? "₹0 (Free)" : `₹${simStudentFee}`}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[rgba(2,6,12,0.08)]">
                    <p className="text-[11px] font-bold uppercase text-[#686b78]">Rider Trips Needed</p>
                    <p className="mt-1 text-[24px] font-bold text-[#02060c]">
                      {simRiderTrips}{" "}
                      <span className="text-[12px] font-bold text-[#0f8a65]">({simTripsSaved} saved)</span>
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[rgba(2,6,12,0.08)]">
                    <p className="text-[11px] font-bold uppercase text-[#686b78]">Delivery Cost / Order</p>
                    <p className="mt-1 text-[24px] font-bold text-[#02060c]">
                      ₹{simDeliveryCostPerOrder}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white p-4 border border-[rgba(2,6,12,0.08)]">
                    <p className="text-[11px] font-bold uppercase text-[#686b78]">Swiggy Margin / Order</p>
                    <p
                      className={`mt-1 text-[24px] font-bold ${
                        simContributionMargin >= 0 ? "text-[#0f8a65]" : "text-red-600"
                      }`}
                    >
                      {simContributionMargin >= 0 ? `+₹${simContributionMargin}` : `-₹${Math.abs(simContributionMargin)}`}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Pilot KPI Panel */}
            <section className="rounded-3xl bg-white p-7 shadow-sm space-y-5">
              <div>
                <h2 className="text-[22px] font-bold text-[#02060c]">
                  Pilot Measurement View
                </h2>
                <p className="text-[13px] font-semibold text-[#ff5200]">
                  Pilot measurement targets — demo values are illustrative (not live production metrics).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { label: "Window Fill Rate", value: "78%", note: "Target ≥10 students/window (Illustrative)" },
                  { label: "Cost per Delivered Order", value: "₹18", note: "Down from ₹34 solo trip (Illustrative)" },
                  { label: "Orders per Rider Trip", value: "3.2", note: "Via gate-batched drops (Illustrative)" },
                  { label: "Repeat Window-Join Rate", value: "64%", note: "Weekly student retention (Illustrative)" },
                  { label: "Avg Delivery Fee / Window", value: "₹9.50", note: "Tiered ₹30 → ₹15 → ₹0 (Illustrative)" },
                  { label: "Collection On-Time Rate", value: "94.5%", note: "Within 15m gate hold (Illustrative)" },
                ].map((kpi) => (
                  <div key={kpi.label} className="rounded-2xl border border-[rgba(2,6,12,0.1)] p-5">
                    <p className="text-[12px] font-bold uppercase tracking-wider text-[#686b78]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 text-[30px] font-bold text-[#02060c]">{kpi.value}</p>
                    <p className="mt-1 text-[12px] font-semibold text-[#0f8a65]">{kpi.note}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}
