"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { DINEOUT_RESTAURANTS, SWIGGY_ASSETS } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import { StarRatingIcon } from "@/components/sites/swiggy/SwiggyIcons";

function DineoutContent() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [minRating, setMinRating] = useState(false);
  const [budgetOnly, setBudgetOnly] = useState(searchParams.get("budget") === "600");

  const list = DINEOUT_RESTAURANTS.filter((r) => {
    if (minRating && parseFloat(r.rating) < 4.5) return false;
    if (budgetOnly) {
      const cost = parseInt(r.costForTwo.replace(/\D/g, ""), 10) || 1000;
      if (cost > 600) return false;
    }
    if (
      query &&
      !r.name.toLowerCase().includes(query.toLowerCase()) &&
      !r.cuisines.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="dineout" />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] font-bold tracking-[-0.4px] text-[#02060c]">
              Discover best restaurants on Dineout
            </h1>
            <p className="mt-1 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              Book tables &amp; save up to 50% on dining out bills
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              aria-label="Search Dineout restaurants or cuisines"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search restaurants or cuisines..."
              className="h-11 rounded-xl border border-[rgba(2,6,12,0.15)] px-4 text-[14px] font-medium focus:border-[#ff5200] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setMinRating((v) => !v)}
              className={`h-11 rounded-xl border px-4 text-[14px] font-semibold cursor-pointer ${
                minRating
                  ? "border-[#ff5200] bg-[#fff5f0] text-[#ff5200]"
                  : "border-[rgba(2,6,12,0.15)] text-[#02060c]"
              }`}
            >
              4.5+ Rated
            </button>
            <button
              type="button"
              onClick={() => setBudgetOnly((v) => !v)}
              className={`h-11 rounded-xl border px-4 text-[14px] font-semibold cursor-pointer ${
                budgetOnly
                  ? "border-[#1ba672] bg-[#eafde8] text-[#1ba672]"
                  : "border-[rgba(2,6,12,0.15)] text-[#02060c]"
              }`}
            >
              Under ₹600 for 2
            </button>
          </div>
        </div>

        {list.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[rgba(2,6,12,0.15)] bg-[#f8f8fa] p-8 text-center">
            <p className="text-[15px] font-bold text-[#02060c]">
              No Dineout restaurants matched your search or filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setMinRating(false);
                setBudgetOnly(false);
              }}
              className="mt-3 rounded-xl bg-[#02060c] px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((rest) => (
            <Link
              key={rest.id}
              href={`/restaurants/${rest.id}/dineout`}
              className="group overflow-hidden rounded-[16px] border border-[rgba(2,6,12,0.08)] bg-white shadow-[0_2px_12px_rgba(2,6,12,0.06)] transition-shadow hover:shadow-[0_8px_24px_rgba(2,6,12,0.12)]"
            >
              <div className="relative h-[196px] w-full overflow-hidden">
                <img
                  src={rest.image}
                  alt={rest.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 to-transparent" />
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
                  <h2 className="truncate text-[18px] font-bold text-white">{rest.name}</h2>
                  <div className="flex shrink-0 items-center gap-1 text-[14px] font-bold text-white">
                    <StarRatingIcon className="h-4 w-4" />
                    <span>{rest.rating}</span>
                  </div>
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex justify-between text-[13px] font-medium text-[rgba(2,6,12,0.62)]">
                  <span>{rest.cuisines}</span>
                  <span>{rest.costForTwo}</span>
                </div>
                <div className="flex justify-between text-[13px] font-medium text-[rgba(2,6,12,0.62)]">
                  <span>{rest.location}</span>
                  <span>{rest.distance}</span>
                </div>
                <div className="flex items-center justify-between rounded-[8px] bg-[#1ba672] px-2.5 py-1.5 text-[13px] font-bold text-white">
                  <span className="flex items-center gap-1.5">
                    <img src={SWIGGY_ASSETS.dineoutOfferIcon} alt="" className="h-4 w-4" />
                    {rest.primaryOffer}
                  </span>
                  <span>+{rest.moreOffersCount} more</span>
                </div>
                <div className="rounded-[8px] bg-[#d9f3e8] px-2.5 py-1.5 text-[13px] font-semibold text-[#1ba672]">
                  {rest.bankOffer}
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function DineoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <DineoutContent />
    </Suspense>
  );
}
