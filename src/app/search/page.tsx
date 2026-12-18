"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  DELIVERY_RESTAURANTS,
  DINEOUT_RESTAURANTS,
  FOOD_OPTIONS,
  INSTAMART_CATEGORIES,
} from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import { SearchIcon, StarRatingIcon } from "@/components/sites/swiggy/SwiggyIcons";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const matchedDelivery = useMemo(
    () =>
      DELIVERY_RESTAURANTS.filter(
        (r) => !q || r.name.toLowerCase().includes(q) || r.cuisines.toLowerCase().includes(q)
      ),
    [q]
  );

  const matchedDineout = useMemo(
    () =>
      DINEOUT_RESTAURANTS.filter(
        (r) => !q || r.name.toLowerCase().includes(q) || r.cuisines.toLowerCase().includes(q)
      ),
    [q]
  );

  const matchedGroceries = useMemo(
    () =>
      INSTAMART_CATEGORIES.filter((c) => !q || c.label.toLowerCase().includes(q)),
    [q]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="search" />

      <main className="mx-auto w-full max-w-[920px] flex-1 px-6 py-10">
        <div className="flex h-[54px] items-center gap-3 rounded-xl border border-[rgba(2,6,12,0.2)] px-4 focus-within:border-[#ff5200]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for restaurants, food, or Instamart groceries"
            autoFocus
            className="w-full bg-transparent text-[16px] font-semibold text-[#02060c] placeholder:text-[rgba(2,6,12,0.5)] focus:outline-none"
          />
          <SearchIcon className="h-5 w-5 shrink-0" />
        </div>

        <h2 className="mt-8 text-[18px] font-bold text-[#02060c]">Popular Cuisines</h2>
        <div className="no-scrollbar mt-3 flex gap-4 overflow-x-auto pb-2">
          {FOOD_OPTIONS.slice(0, 10).map((f) => (
            <button
              key={f.slug}
              type="button"
              onClick={() => setQuery(f.label)}
              className="shrink-0 cursor-pointer transition-transform hover:scale-105"
            >
              <img src={f.src} alt={f.label} className="h-[110px] w-[88px] object-contain" />
            </button>
          ))}
        </div>

        <h2 className="mt-8 text-[18px] font-bold text-[#02060c]">
          Restaurants ({matchedDelivery.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {matchedDelivery.map((r) => (
            <Link
              key={r.id}
              href="/restaurants"
              className="flex items-center gap-4 rounded-2xl border border-[rgba(2,6,12,0.08)] p-3 hover:bg-[#f9f9fb]"
            >
              <img src={r.image} alt={r.name} className="h-16 w-16 rounded-xl object-contain bg-[#f4f4f5] p-1" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-[#02060c]">{r.name}</h3>
                <p className="truncate text-[13px] text-[rgba(2,6,12,0.6)]">{r.cuisines}</p>
                <div className="mt-1 flex items-center gap-1 text-[13px] font-bold text-[#02060c]">
                  <StarRatingIcon className="h-3.5 w-3.5" />
                  <span>{r.rating}</span>
                  <span>•</span>
                  <span>{r.deliveryTime}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <h2 className="mt-8 text-[18px] font-bold text-[#02060c]">
          Dineout ({matchedDineout.length})
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {matchedDineout.slice(0, 6).map((r) => (
            <Link
              key={r.id}
              href={`/restaurants/${r.id}/dineout`}
              className="flex items-center gap-4 rounded-2xl border border-[rgba(2,6,12,0.08)] p-3 hover:bg-[#f9f9fb]"
            >
              <img src={r.image} alt={r.name} className="h-16 w-20 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-bold text-[#02060c]">{r.name}</h3>
                <p className="truncate text-[13px] text-[rgba(2,6,12,0.6)]">{r.cuisines}</p>
                <p className="text-[12px] font-bold text-[#1ba672]">{r.primaryOffer}</p>
              </div>
            </Link>
          ))}
        </div>

        <h2 className="mt-8 text-[18px] font-bold text-[#02060c]">
          Instamart Categories ({matchedGroceries.length})
        </h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {matchedGroceries.slice(0, 12).map((c) => (
            <Link
              key={c.slug}
              href={`/instamart?category=${c.slug}`}
              className="rounded-full border border-[rgba(2,6,12,0.12)] px-4 py-2 text-[13px] font-semibold text-[#02060c] hover:border-[#ff5200] hover:text-[#ff5200]"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}
