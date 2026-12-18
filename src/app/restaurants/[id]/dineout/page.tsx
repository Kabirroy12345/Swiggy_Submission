"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { DINEOUT_RESTAURANTS, SWIGGY_ASSETS } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import { StarRatingIcon } from "@/components/sites/swiggy/SwiggyIcons";

export default function DineoutDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const restaurant = DINEOUT_RESTAURANTS.find((r) => r.id === id);

  const [guests, setGuests] = useState(2);
  const [slot, setSlot] = useState("8:00 PM");
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!restaurant) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <SubpageHeader activeSection="dineout" />
        <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center px-6 py-20 text-center">
          <h1 className="text-[28px] font-bold text-[#02060c]">Restaurant not found</h1>
          <p className="mt-2 text-[15px] text-[#686b78]">
            We couldn&apos;t find a Dineout listing with ID &ldquo;{id}&rdquo;.
          </p>
          <Link
            href="/dineout"
            className="mt-6 rounded-xl bg-[#02060c] px-5 py-3 text-[14px] font-bold text-white hover:bg-[#ff5200]"
          >
            ← Browse Dineout Restaurants
          </Link>
        </main>
        <SwiggyFooter />
      </div>
    );
  }

  const handleReserve = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/dineout/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          guests,
          slot,
        }),
      });
      const data = (await res.json()) as { booking?: { id: string } };
      if (res.ok && data.booking) {
        setBookingId(data.booking.id);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="dineout" />

      <main className="mx-auto w-full max-w-[1040px] flex-1 px-6 py-10">
        <div className="mb-6 text-[13px] font-semibold text-[rgba(2,6,12,0.55)]">
          <Link href="/" className="hover:text-[#02060c]">
            Home
          </Link>{" "}
          /{" "}
          <Link href="/dineout" className="hover:text-[#02060c]">
            Dineout
          </Link>{" "}
          / <span className="text-[#02060c]">{restaurant.name}</span>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px]">
          <div>
            <div className="relative h-[300px] sm:h-[360px] w-full overflow-hidden rounded-3xl">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 to-transparent" />
              <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4">
                <div>
                  <h1 className="text-[28px] sm:text-[34px] font-bold text-white leading-tight">
                    {restaurant.name}
                  </h1>
                  <p className="mt-1 text-[15px] font-medium text-white/85">
                    {restaurant.cuisines} • {restaurant.costForTwo}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 rounded-xl bg-black/50 px-3 py-1.5 text-[16px] font-bold text-white backdrop-blur-sm">
                  <StarRatingIcon className="h-5 w-5" />
                  <span>{restaurant.rating}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[rgba(2,6,12,0.1)] p-6">
              <h2 className="text-[20px] font-bold text-[#02060c]">
                Exclusive Dineout Offers
              </h2>
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl bg-[#1ba672] px-4 py-3 text-white font-bold">
                  <span className="flex items-center gap-2">
                    <img
                      src={SWIGGY_ASSETS.dineoutOfferIcon}
                      alt=""
                      className="h-5 w-5 object-contain"
                    />
                    {restaurant.primaryOffer}
                  </span>
                  <span>+{restaurant.moreOffersCount} more</span>
                </div>
                <div className="rounded-xl bg-[#d9f3e8] px-4 py-3 text-[14px] font-semibold text-[#1ba672]">
                  {restaurant.bankOffer}
                </div>
                <div className="rounded-xl bg-[#f5f3ff] px-4 py-3 text-[14px] font-semibold text-[#5148b2]">
                  {restaurant.extraOffer}
                </div>
              </div>

              <div className="mt-6 border-t border-[#f0f0f5] pt-5 text-[14px] text-[rgba(2,6,12,0.7)]">
                <p>
                  <strong className="text-[#02060c]">Location:</strong> {restaurant.location} ({restaurant.distance} away)
                </p>
                <p className="mt-1">
                  <strong className="text-[#02060c]">Hours:</strong> Open today · 11:30 AM – 11:30 PM
                </p>
              </div>
            </div>
          </div>

          <aside className="h-fit rounded-3xl border border-[rgba(2,6,12,0.12)] bg-white p-6 shadow-sm">
            <h2 className="text-[20px] font-bold text-[#02060c]">Book a Table</h2>
            <p className="mt-1 text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
              Instant confirmation with Swiggy Dineout
            </p>

            <div className="mt-5">
              <label className="text-[13px] font-bold text-[#02060c]">Number of Guests</label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {[2, 4, 6, 8].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setGuests(n)}
                    className={`rounded-xl border py-2 text-[14px] font-bold cursor-pointer ${
                      guests === n
                        ? "border-[#ff5200] bg-[#fff5f0] text-[#ff5200]"
                        : "border-[rgba(2,6,12,0.15)] text-[#02060c]"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <label className="text-[13px] font-bold text-[#02060c]">Select Time Slot</label>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {["7:00 PM", "8:00 PM", "9:00 PM"].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSlot(t)}
                    className={`rounded-xl border py-2 text-[13px] font-bold cursor-pointer ${
                      slot === t
                        ? "border-[#ff5200] bg-[#fff5f0] text-[#ff5200]"
                        : "border-[rgba(2,6,12,0.15)] text-[#02060c]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleReserve}
              className="mt-6 h-[50px] w-full rounded-xl bg-[#ff5200] text-[15px] font-bold text-white hover:bg-[#e64a00] transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Reserving..." : bookingId ? "Table Reserved ✓" : "Confirm Table Booking"}
            </button>

            {bookingId && (
              <div className="mt-3 rounded-xl bg-[#d9f3e8] p-3 text-[13px] font-semibold text-[#1ba672]">
                <p>
                  Booking #{bookingId} confirmed for {guests} guests at {slot}!
                </p>
                <Link href="/orders" className="mt-1 inline-block underline font-bold">
                  View in Orders &amp; Bookings →
                </Link>
              </div>
            )}
          </aside>
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}
