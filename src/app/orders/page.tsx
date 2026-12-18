"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

const STAGES = [
  "Placed",
  "Preparing",
  "Dispatched",
  "Arrived at gate",
  "Collect now",
  "Collected",
] as const;

interface OrderDto {
  id: string;
  source: "food" | "instamart" | "campus";
  items: { id: string; name: string; price: number; quantity: number }[];
  totalAmount: number;
  status: string;
  trackingStage?: (typeof STAGES)[number];
  pickupCode?: string;
  etaMinutes: number;
  etaWindow?: string;
  etaConfidence?: string;
  campusGate?: string;
  deliverySlot?: string;
  createdAt: string;
}

interface BookingDto {
  id: string;
  restaurantId: string;
  restaurantName: string;
  guests: number;
  slot: string;
  date: string;
  status: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [bookings, setBookings] = useState<BookingDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [portionVerdict, setPortionVerdict] = useState<"Too small" | "Just right" | "Very filling">("Very filling");
  const [packagingNote, setPackagingNote] = useState("Intact & spill-free");
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewPhotoName, setReviewPhotoName] = useState<string | null>(null);
  const [reviewSavedFor, setReviewSavedFor] = useState<Record<string, number>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders", { cache: "no-store" }).then((r) => {
        if (!r.ok) throw new Error("Failed to load orders");
        return r.json();
      }),
      fetch("/api/dineout/bookings", { cache: "no-store" }).then((r) => {
        if (!r.ok) throw new Error("Failed to load bookings");
        return r.json();
      }),
    ])
      .then(([o, b]: [{ orders?: OrderDto[] }, { bookings?: BookingDto[] }]) => {
        setOrders(o.orders ?? []);
        setBookings(b.bookings ?? []);
      })
      .catch(() => {
        setErrorMsg("Could not load your orders or bookings. Please refresh.");
      })
      .finally(() => setLoading(false));
  }, []);

  const updateStage = async (orderId: string, action: "advance" | "collect") => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action }),
      });
      const data = (await res.json()) as { order?: OrderDto; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error ?? "Could not update order status.");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
      if (action === "collect") {
        setReviewOrderId(orderId);
      }
    } catch {
      setErrorMsg("Network error updating order tracking.");
    }
  };

  const submitReview = async (order: OrderDto) => {
    if (!reviewComment.trim()) return;
    setErrorMsg(null);
    const mealName = order.items[0]?.name ?? "Campus Meal";
    try {
      const res = await fetch("/api/campus/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order.id,
          mealName,
          hostel: order.campusGate ?? "Hostel 4",
          rating,
          portionVerdict,
          comment: `${reviewComment.trim()} (Packaging: ${packagingNote})`,
          photoAttached: Boolean(reviewPhotoName),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; pointsAwarded?: number; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error ?? "Could not publish review.");
        return;
      }
      setReviewSavedFor((prev) => ({ ...prev, [order.id]: data.pointsAwarded ?? 0 }));
      setReviewOrderId(null);
      setReviewComment("");
      setReviewPhotoName(null);
    } catch {
      setErrorMsg("Network error publishing review.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f5]">
      <SubpageHeader activeSection="orders" />

      <main className="mx-auto w-full max-w-[960px] flex-1 px-6 py-10 space-y-10">
        <div>
          <h1 className="text-[28px] font-bold text-[#02060c]">
            Orders &amp; Bookings
          </h1>
          <p className="mt-1 text-[14px] text-[rgba(2,6,12,0.6)]">
            Track your deliveries, pickup codes, and Dineout table reservations.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-2xl border border-red-300 bg-red-50 px-5 py-3.5 text-[14px] font-semibold text-red-800"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-[12px] font-bold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl bg-white p-8 text-center text-[15px] font-semibold text-[#686b78]">
            <h2 className="sr-only">Loading Orders and Bookings</h2>
            Loading your activity...
          </div>
        ) : (
          <>
            <section className="space-y-4">
              <h2 className="text-[20px] font-bold text-[#02060c]">
                Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-[14px] text-[#686b78]">
                  No orders yet.{" "}
                  <Link href="/campus" className="font-bold text-[#ff5200] hover:underline">
                    Start MealLoop on Swiggy Campus
                  </Link>
                  .
                </div>
              ) : (
                orders.map((order) => {
                  const stage = order.trackingStage ?? "Placed";
                  const stageIdx = STAGES.indexOf(stage);
                  const isCollected = stage === "Collected";

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[rgba(2,6,12,0.08)] bg-white p-6 shadow-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="rounded-md bg-[#fff5f0] px-2.5 py-1 text-[12px] font-bold uppercase text-[#ff5200]">
                            {order.source === "campus" ? "MealLoop Campus" : order.source}
                          </span>
                          <span className="ml-3 text-[16px] font-bold text-[#02060c]">
                            Order #{order.id}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-lg bg-[#02060c] px-2.5 py-1 text-[12px] font-bold text-white">
                            Pickup Code: {order.pickupCode ?? "SWG-4821"}
                          </span>
                          <span className="rounded-full bg-[#eafde8] px-3 py-1 text-[12px] font-bold text-[#1ba672]">
                            ETA {order.etaWindow ?? `${order.etaMinutes} mins`} ({order.etaConfidence ?? "High"} confidence)
                          </span>
                        </div>
                      </div>

                      {/* 6-Stage Collection Journey */}
                      <div className="mt-4 rounded-xl bg-[#f8f8fa] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-bold text-[#02060c]">
                          <span>
                            Drop Point: {order.campusGate ?? "Hostel 4 Gate, Security Desk"} ({order.deliverySlot ?? "Standard"})
                          </span>
                          <div className="flex gap-2">
                            {!isCollected && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => updateStage(order.id, "advance")}
                                  className="rounded-lg border border-[#02060c] bg-white px-2.5 py-1 text-[11px] font-bold hover:bg-[#f0f0f5] cursor-pointer"
                                >
                                  Update Status
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateStage(order.id, "collect")}
                                  className="rounded-lg bg-[#1ba672] px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                                >
                                  Mark Collected ✓
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-bold sm:grid-cols-6">
                          {STAGES.map((st, idx) => (
                            <div
                              key={st}
                              className={`rounded-lg py-1.5 px-1 ${
                                idx < stageIdx
                                  ? "bg-[#1ba672] text-white"
                                  : idx === stageIdx
                                    ? "bg-[#ff5200] text-white"
                                    : "bg-[#e2e2e7] text-[#686b78]"
                              }`}
                            >
                              {st}
                            </div>
                          ))}
                        </div>
                      </div>

                      <ul className="mt-4 space-y-1.5 border-t border-[#f0f0f5] pt-3 text-[14px] text-[#3d4152]">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between">
                            <span>
                              {item.name} × {item.quantity}
                            </span>
                            <span className="font-semibold">₹{item.price * item.quantity}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0f0f5] pt-3 text-[14px]">
                        <span className="font-bold text-[#02060c]">
                          Total Paid: ₹{order.totalAmount}
                        </span>
                        <div className="flex flex-wrap items-center gap-4">
                          {reviewSavedFor[order.id] !== undefined ? (
                            <span className="text-[13px] font-bold text-[#0f8a65]">
                              ✓ Review published to Campus cards
                              {reviewSavedFor[order.id] > 0
                                ? ` (+${reviewSavedFor[order.id]} Swiggy Student Rewards pts)`
                                : ""}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewOrderId(reviewOrderId === order.id ? null : order.id)
                              }
                              className="text-[13px] font-bold text-[#0f8a65] hover:underline cursor-pointer"
                            >
                              Rate Dish, Portion &amp; Packaging
                            </button>
                          )}
                          <Link
                            href={`/campus/resolve?orderId=${encodeURIComponent(order.id)}`}
                            className="text-[13px] font-bold text-[#686b78] hover:text-[#ff5200]"
                          >
                            Report Issue
                          </Link>
                        </div>
                      </div>

                      {reviewOrderId === order.id && (
                        <div className="mt-4 rounded-xl border border-[#1ba672]/30 bg-[#f7fff9] p-4 space-y-3">
                          <p className="text-[13px] font-bold text-[#02060c]">
                            Rate your meal
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {(["Too small", "Just right", "Very filling"] as const).map((v) => (
                              <button
                                key={v}
                                type="button"
                                onClick={() => setPortionVerdict(v)}
                                className={`rounded-full px-3 py-1 text-[12px] font-bold cursor-pointer ${
                                  portionVerdict === v
                                    ? "bg-[#1ba672] text-white"
                                    : "border border-[rgba(2,6,12,0.15)] bg-white text-[#02060c]"
                                }`}
                              >
                                Portion: {v}
                              </button>
                            ))}
                            <select
                              value={packagingNote}
                              onChange={(e) => setPackagingNote(e.target.value)}
                              className="rounded-full border border-[rgba(2,6,12,0.15)] bg-white px-3 py-1 text-[12px] font-bold"
                            >
                              <option value="Intact & spill-free">Packaging: Intact &amp; spill-free</option>
                              <option value="Slightly leaked">Packaging: Slightly leaked</option>
                            </select>
                            <select
                              value={rating}
                              onChange={(e) => setRating(Number(e.target.value))}
                              className="rounded-full border border-[rgba(2,6,12,0.15)] bg-white px-3 py-1 text-[12px] font-bold"
                            >
                              {[5, 4, 3, 2, 1].map((r) => (
                                <option key={r} value={r}>
                                  Rating: {r} ★
                                </option>
                              ))}
                            </select>
                          </div>
                          <input
                            type="text"
                            aria-label="Meal review comment"
                            value={reviewComment}
                            onChange={(e) => setReviewComment(e.target.value)}
                            placeholder="Share honest portion & quality feedback for fellow hostellers..."
                            className="h-10 w-full rounded-lg border border-[rgba(2,6,12,0.15)] bg-white px-3 text-[13px]"
                          />
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-[12px] text-[#535665]">
                              <label className="rounded-lg border border-[rgba(2,6,12,0.15)] bg-white px-3 py-1.5 font-bold text-[#02060c] cursor-pointer">
                                {reviewPhotoName ? "Change Dish Photo" : "Attach Dish Photo (Optional)"}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) setReviewPhotoName(f.name);
                                  }}
                                />
                              </label>
                              {reviewPhotoName && (
                                <>
                                  <span className="font-semibold text-[#0f8a65]">{reviewPhotoName}</span>
                                  <button
                                    type="button"
                                    onClick={() => setReviewPhotoName(null)}
                                    className="font-bold text-red-600 hover:underline cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                </>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => submitReview(order)}
                              className="rounded-lg bg-[#1ba672] px-4 py-2 text-[13px] font-bold text-white cursor-pointer"
                            >
                              Submit Review
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </section>

            <section className="space-y-4">
              <h2 className="text-[20px] font-bold text-[#02060c]">
                Dineout Table Reservations ({bookings.length})
              </h2>
              {bookings.length === 0 ? (
                <div className="rounded-2xl bg-white p-6 text-[14px] text-[#686b78]">
                  No table reservations yet.{" "}
                  <Link href="/dineout" className="font-bold text-[#ff5200] hover:underline">
                    Explore Dineout restaurants
                  </Link>
                  .
                </div>
              ) : (
                bookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(2,6,12,0.08)] bg-white p-6 shadow-sm"
                  >
                    <div>
                      <p className="text-[16px] font-bold text-[#02060c]">
                        {b.restaurantName}
                      </p>
                      <p className="mt-1 text-[13px] font-medium text-[#686b78]">
                        Booking #{b.id} • {b.guests} Guests • {b.slot} on {b.date}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#eafde8] px-3.5 py-1 text-[13px] font-bold text-[#1ba672]">
                      {b.status}
                    </span>
                  </div>
                ))
              )}
            </section>
          </>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}
