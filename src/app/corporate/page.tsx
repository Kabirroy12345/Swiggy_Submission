import React from "react";
import Link from "next/link";
import { SWIGGY_ASSETS } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

export default function CorporatePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="corporate" />

      <main className="flex-1">
        <section className="bg-[#ff5200] py-16 text-white">
          <div className="mx-auto max-w-[1040px] px-6 text-center">
            <h1 className="text-[36px] sm:text-[48px] font-bold leading-tight">
              About Swiggy Corporate
            </h1>
            <p className="mx-auto mt-4 max-w-[680px] text-[17px] font-medium text-white/90">
              Swiggy is a new-age consumer-first organization offering an easy-to-use convenience platform, accessible through a unified app.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-[1040px] px-6 py-16">
          <h2 className="text-[28px] font-bold text-[#02060c] text-center">
            Our Businesses
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            <Link
              href="/restaurants"
              className="rounded-3xl border border-[rgba(2,6,12,0.08)] p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <img src={SWIGGY_ASSETS.cardFoodDelivery} alt="Swiggy Food" className="w-full rounded-2xl" />
              <h3 className="mt-5 text-[20px] font-bold text-[#02060c]">Swiggy Food</h3>
              <p className="mt-2 text-[14px] text-[rgba(2,6,12,0.65)]">
                On-demand food delivery from hundreds of thousands of restaurant partners across 685+ Indian cities.
              </p>
            </Link>

            <Link
              href="/instamart"
              className="rounded-3xl border border-[rgba(2,6,12,0.08)] p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <img src={SWIGGY_ASSETS.cardInstamart} alt="Swiggy Instamart" className="w-full rounded-2xl" />
              <h3 className="mt-5 text-[20px] font-bold text-[#02060c]">Swiggy Instamart</h3>
              <p className="mt-2 text-[14px] text-[rgba(2,6,12,0.65)]">
                Quick commerce delivering groceries, fresh produce, and daily essentials in 10 minutes.
              </p>
            </Link>

            <Link
              href="/dineout"
              className="rounded-3xl border border-[rgba(2,6,12,0.08)] p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <img src={SWIGGY_ASSETS.cardDineout} alt="Swiggy Dineout" className="w-full rounded-2xl" />
              <h3 className="mt-5 text-[20px] font-bold text-[#02060c]">Swiggy Dineout</h3>
              <p className="mt-2 text-[14px] text-[rgba(2,6,12,0.65)]">
                Dining out table reservations and instant bill-pay discounts at top restaurants.
              </p>
            </Link>
          </div>
        </section>
      </main>

      <SwiggyFooter />
    </div>
  );
}
