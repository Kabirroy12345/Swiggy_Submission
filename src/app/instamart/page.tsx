"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { INSTAMART_CATEGORIES } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

interface CartItemDto {
  id: string;
  source: "food" | "instamart";
  quantity: number;
}

function InstamartContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") ?? "";
  const [selectedCat, setSelectedCat] = useState(initialCat);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [orderId, setOrderId] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((d: { items?: CartItemDto[] }) => {
        const map: Record<string, number> = {};
        for (const item of d.items ?? []) {
          if (item.source === "instamart") map[item.id] = item.quantity;
        }
        setCart(map);
      })
      .catch(() => {});
  }, []);

  const updateItem = async (cat: (typeof INSTAMART_CATEGORIES)[number], delta: number) => {
    setOrderId(null);
    setCart((c) => ({ ...c, [cat.slug]: Math.max(0, (c[cat.slug] ?? 0) + delta) }));
    await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        item: {
          id: cat.slug,
          source: "instamart",
          name: `${cat.label} Essentials Pack`,
          price: 149,
          image: cat.src,
        },
        delta,
      }),
    });
  };

  const placeOrder = async () => {
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: "instamart" }),
      });
      const data = (await res.json()) as { order?: { id: string } };
      if (res.ok && data.order) {
        setCart({});
        setOrderId(data.order.id);
      }
    } finally {
      setPlacing(false);
    }
  };

  const totalCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="instamart" />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 py-8">
        {orderId && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1ba672] bg-[#eafde8] px-6 py-4 text-[#0f8a65]">
            <div>
              <p className="text-[16px] font-bold">Instamart Order #{orderId} Confirmed!</p>
              <p className="text-[13px] font-medium">Arriving at your doorstep in 10 minutes.</p>
            </div>
            <Link
              href="/orders"
              className="rounded-xl bg-[#1ba672] px-4 py-2 text-[13px] font-bold text-white"
            >
              View Order →
            </Link>
          </div>
        )}

        <div className="rounded-3xl bg-gradient-to-r from-[#5a189a] via-[#7b2cbf] to-[#ff5200] p-8 text-white">
          <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold uppercase tracking-wider">
            Delivery in 10 mins
          </span>
          <h1 className="mt-3 text-[30px] sm:text-[38px] font-bold leading-tight">
            Swiggy Instamart — Instant Grocery
          </h1>
          <p className="mt-2 max-w-[600px] text-[15px] text-white/90">
            Fresh vegetables, fruits, dairy, snacks, and daily essentials delivered to your doorstep in minutes.
          </p>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-[22px] font-bold text-[#02060c]">Shop by Category</h2>
          {selectedCat && (
            <button
              type="button"
              onClick={() => setSelectedCat("")}
              className="text-[14px] font-bold text-[#ff5200] cursor-pointer"
            >
              Show all categories
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4 md:grid-cols-6">
          {(selectedCat
            ? INSTAMART_CATEGORIES.filter((c) => c.slug === selectedCat)
            : INSTAMART_CATEGORIES
          ).map((cat) => {
            const active = selectedCat === cat.slug;
            const qty = cart[cat.slug] ?? 0;
            return (
              <div
                key={cat.slug}
                className={`flex flex-col items-center rounded-2xl border p-3 transition-all ${
                  active
                    ? "border-[#ff5200] bg-[#fff5f0]"
                    : "border-[rgba(2,6,12,0.08)] hover:border-[rgba(2,6,12,0.2)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedCat(active ? "" : cat.slug)}
                  className="flex flex-col items-center cursor-pointer"
                >
                  <img
                    src={cat.src}
                    alt={cat.label}
                    className="h-[120px] w-[110px] object-contain"
                  />
                  <span className="mt-2 text-center text-[14px] font-bold leading-snug text-[#02060c]">
                    {cat.label}
                  </span>
                </button>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() => updateItem(cat, 1)}
                    className="mt-3 w-full rounded-lg border border-[#1ba672] py-1 text-[12px] font-bold text-[#0f8a65] hover:bg-[#1ba672] hover:text-white transition-colors cursor-pointer"
                  >
                    + ADD • ₹149
                  </button>
                ) : (
                  <div className="mt-3 flex w-full items-center justify-between rounded-lg bg-[#1ba672] px-2.5 py-1 text-[12px] font-bold text-white">
                    <button
                      type="button"
                      aria-label={`Remove one ${cat.label}`}
                      onClick={() => updateItem(cat, -1)}
                      className="px-1.5 cursor-pointer"
                    >
                      −
                    </button>
                    <span>{qty}</span>
                    <button
                      type="button"
                      aria-label={`Add one more ${cat.label}`}
                      onClick={() => updateItem(cat, 1)}
                      className="px-1.5 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {totalCount > 0 && (
          <div className="sticky bottom-6 mx-auto mt-10 flex max-w-[520px] items-center justify-between rounded-2xl bg-[#1ba672] px-6 py-4 text-white shadow-xl">
            <span className="font-bold">
              {totalCount} Instamart item(s) • ₹{totalCount * 149}
            </span>
            <button
              type="button"
              disabled={placing}
              onClick={placeOrder}
              className="rounded-xl bg-white px-4 py-2 text-[14px] font-bold text-[#1ba672] cursor-pointer disabled:opacity-70"
            >
              {placing ? "Ordering..." : "Order Now →"}
            </button>
          </div>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function InstamartPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <InstamartContent />
    </Suspense>
  );
}
