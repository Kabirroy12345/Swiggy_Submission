"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DELIVERY_RESTAURANTS, FOOD_OPTIONS } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import { StarRatingIcon } from "@/components/sites/swiggy/SwiggyIcons";

interface CartItemDto {
  id: string;
  source: "food" | "instamart";
  name: string;
  price: number;
  quantity: number;
}

function RestaurantsContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") ?? "";
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [vegOnly, setVegOnly] = useState(false);
  const [minRating, setMinRating] = useState(false);
  const [under150, setUnder150] = useState(false);
  const [showAllInclusive, setShowAllInclusive] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((d: { items?: CartItemDto[] }) => {
        const map: Record<string, number> = {};
        for (const item of d.items ?? []) {
          if (item.source === "food") map[item.id] = item.quantity;
        }
        setCart(map);
      })
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return DELIVERY_RESTAURANTS.filter((r) => {
      if (vegOnly && !r.veg) return false;
      if (minRating && parseFloat(r.rating) < 4.5) return false;
      if (under150 && !r.offer.includes("99") && !r.offer.includes("179") && !r.offer.includes("50%") && !r.offer.includes("60%")) {
        return false;
      }
      if (selectedCategory) {
        const opt = FOOD_OPTIONS.find((f) => f.slug === selectedCategory);
        const label = (opt?.label ?? selectedCategory).toLowerCase();
        const terms = label.replace(/s\b/g, "").split(/[\s-]+/).filter((t) => t.length >= 3);
        const hay = `${r.cuisines} ${r.name}`.toLowerCase();
        const matches = hay.includes(label) || terms.some((t) => hay.includes(t));
        if (!matches) return false;
      }
      return true;
    });
  }, [vegOnly, minRating, under150, selectedCategory]);

  const unitPrice = showAllInclusive ? 249 : 215;

  const updateQty = async (rest: (typeof DELIVERY_RESTAURANTS)[number], delta: number) => {
    setConfirmedOrderId(null);
    setCart((c) => {
      const next = Math.max(0, (c[rest.id] ?? 0) + delta);
      return { ...c, [rest.id]: next };
    });
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: {
          id: rest.id,
          source: "food",
          name: `${rest.name} — Signature Meal`,
          price: unitPrice,
          image: rest.image,
        },
        delta,
      }),
    });
  };

  const handleCheckout = async () => {
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "food" }),
      });
      const data = (await res.json()) as { ok?: boolean; order?: { id: string } };
      if (res.ok && data.order) {
        setCart({});
        setConfirmedOrderId(data.order.id);
      }
    } finally {
      setPlacing(false);
    }
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="restaurants" />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 py-10">
        {confirmedOrderId && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1ba672] bg-[#eafde8] px-6 py-4 text-[#0f8a65]">
            <div>
              <p className="text-[16px] font-bold">
                Order #{confirmedOrderId} Confirmed!
              </p>
              <p className="text-[13px] font-medium">
                Your food is being prepared and will arrive in ~28 mins.
              </p>
            </div>
            <Link
              href="/orders"
              className="rounded-xl bg-[#1ba672] px-4 py-2 text-[13px] font-bold text-white"
            >
              Track in Orders →
            </Link>
          </div>
        )}

        <h1 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
          What&apos;s on your mind?
        </h1>
        <div className="no-scrollbar mt-4 flex gap-5 overflow-x-auto pb-4 border-b border-[#f0f0f5]">
          {FOOD_OPTIONS.map((item) => {
            const active = selectedCategory === item.slug;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setSelectedCategory(active ? "" : item.slug)}
                className={`shrink-0 rounded-2xl p-1 transition-all cursor-pointer ${
                  active ? "ring-2 ring-[#ff5200] bg-[#fff5f0]" : "hover:scale-105"
                }`}
              >
                <img src={item.src} alt={item.label} className="h-[130px] w-[106px] object-contain" />
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
            Restaurants with online food delivery
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                vegOnly
                  ? "border-[#02060c] bg-[#f0f0f5] text-[#02060c]"
                  : "border-[rgba(2,6,12,0.15)] text-[#3d4152] hover:border-[#02060c]"
              }`}
            >
              Pure Veg
            </button>
            <button
              type="button"
              onClick={() => setMinRating((v) => !v)}
              className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                minRating
                  ? "border-[#02060c] bg-[#f0f0f5] text-[#02060c]"
                  : "border-[rgba(2,6,12,0.15)] text-[#3d4152] hover:border-[#02060c]"
              }`}
            >
              Ratings 4.5+
            </button>
            <button
              type="button"
              onClick={() => setUnder150((v) => !v)}
              className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                under150
                  ? "border-[#ff5200] bg-[#fff5f0] text-[#ff5200]"
                  : "border-[rgba(2,6,12,0.15)] text-[#3d4152] hover:border-[#02060c]"
              }`}
            >
              Budget Deals
            </button>
            <button
              type="button"
              onClick={() => setShowAllInclusive((v) => !v)}
              className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                showAllInclusive
                  ? "border-[#1ba672] bg-[#eafde8] text-[#1ba672]"
                  : "border-[rgba(2,6,12,0.15)] text-[#3d4152]"
              }`}
            >
              {showAllInclusive ? "Final Payable Price ✓" : "Base Menu Price"}
            </button>
            <Link
              href="/campus/group"
              className="rounded-full border border-[#02060c] bg-[#02060c] px-4 py-2 text-[14px] font-bold text-white hover:bg-[#ff5200] hover:border-[#ff5200] transition-colors"
            >
              Group Order &amp; Split
            </Link>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className="rounded-full border border-[#ff5200] bg-[#fff5f0] px-4 py-2 text-[14px] font-semibold text-[#ff5200] cursor-pointer"
              >
                Clear: {selectedCategory} ×
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-7 rounded-2xl border border-dashed border-[rgba(2,6,12,0.15)] bg-[#f8f8fa] p-8 text-center">
            <p className="text-[15px] font-bold text-[#02060c]">
              No restaurants matched your selected category &amp; filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("");
                setVegOnly(false);
                setMinRating(false);
                setUnder150(false);
              }}
              className="mt-3 rounded-xl bg-[#02060c] px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
        <div className="mt-7 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((rest) => {
            const qty = cart[rest.id] ?? 0;
            return (
              <div
                key={rest.id}
                className="group flex flex-col overflow-hidden rounded-2xl transition-transform duration-200 hover:scale-[0.98]"
              >
                <div className="relative h-[184px] w-full overflow-hidden rounded-[16px] bg-[#f8f8fa] pb-9">
                  <img
                    src={rest.image}
                    alt={rest.name}
                    className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex h-12 items-end bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-2">
                    <span className="truncate text-[14px] font-extrabold tracking-tight text-white">
                      {rest.offer}
                    </span>
                  </div>
                </div>

                <div className="mt-3 px-1">
                  <h3 className="truncate text-[18px] font-bold text-[#02060c]">{rest.name}</h3>
                  <div className="mt-1 flex items-center gap-1.5 text-[15px] font-bold text-[#02060c]">
                    <StarRatingIcon className="h-4 w-4" />
                    <span>{rest.rating}</span>
                    <span>•</span>
                    <span>{rest.deliveryTime}</span>
                  </div>
                  <p className="mt-1 truncate text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                    {rest.cuisines}
                  </p>
                  <p className="truncate text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                    {rest.area} • <span className="text-[#0f8a65] font-semibold">97% reliable</span>
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#535665]">
                    {showAllInclusive ? "₹249 all-inclusive (incl. taxes & fees)" : "₹215 + taxes & delivery"}
                  </p>

                  <div className="mt-3 flex items-center justify-between">
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => updateQty(rest, 1)}
                        className="w-full rounded-[10px] border border-[rgba(2,6,12,0.14)] bg-white py-2 text-[14px] font-bold text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.08)] hover:bg-[#f4f4f5] transition-colors cursor-pointer"
                      >
                        ADD • ₹{unitPrice}
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-between rounded-[10px] border border-[rgba(2,6,12,0.14)] bg-white px-4 py-2 text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.08)] font-bold">
                        <button
                          type="button"
                          onClick={() => updateQty(rest, -1)}
                          className="px-2 cursor-pointer"
                        >
                          −
                        </button>
                        <span>{qty} added</span>
                        <button
                          type="button"
                          onClick={() => updateQty(rest, 1)}
                          className="px-2 cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        )}

        {totalItems > 0 && (
          <div className="sticky bottom-6 mx-auto mt-10 flex max-w-[540px] items-center justify-between rounded-2xl bg-[#1ba672] px-6 py-4 text-white shadow-xl">
            <span className="text-[16px] font-bold">
              {totalItems} {totalItems === 1 ? "item" : "items"} • ₹{totalItems * unitPrice}
            </span>
            <button
              type="button"
              disabled={placing}
              onClick={handleCheckout}
              className="rounded-xl bg-white px-4 py-2 text-[14px] font-bold text-[#1ba672] cursor-pointer disabled:opacity-70"
            >
              {placing ? "Placing..." : "Place Order →"}
            </button>
          </div>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function RestaurantsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <RestaurantsContent />
    </Suspense>
  );
}
