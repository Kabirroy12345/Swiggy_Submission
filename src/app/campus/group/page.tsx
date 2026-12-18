"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

interface GroupCartItem {
  id: string;
  memberName: string;
  restaurant: string;
  itemName: string;
  price: number;
  quantity: number;
}

interface GroupCartRoom {
  code: string;
  title: string;
  collegeName: string;
  gateLabel: string;
  windowId?: string;
  windowLabel?: string;
  cutoffLabel?: string;
  deliverySlot: string;
  items: GroupCartItem[];
  paidMembers: string[];
  status: "Open" | "Ordered";
  orderId?: string;
  excludedUnpaid?: boolean;
}

function GroupCartInner() {
  const searchParams = useSearchParams();
  const initialCode = (searchParams.get("code") || "HOSTEL4").trim().toUpperCase() || "HOSTEL4";
  const initialWindow = searchParams.get("window") || "";

  const [roomCode, setRoomCode] = useState(initialCode);
  const [draftCode, setDraftCode] = useState(initialCode);
  const windowParam = initialWindow;
  const [room, setRoom] = useState<GroupCartRoom | null>(null);
  const [loadingRoom, setLoadingRoom] = useState(true);
  const [memberName, setMemberName] = useState("");
  const [restaurant, setRestaurant] = useState("Annapurna Mess & Kitchen");
  const [itemName, setItemName] = useState("");
  const [price, setPrice] = useState("129");
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const qs = new URLSearchParams({ code: roomCode });
    if (windowParam) qs.set("window", windowParam);
    fetch(`/api/campus/group-cart?${qs.toString()}`, { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load room");
        return r.json();
      })
      .then((d: { room?: GroupCartRoom }) => {
        if (!cancelled && d.room) setRoom(d.room);
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Could not load group room. Please retry.");
      })
      .finally(() => {
        if (!cancelled) setLoadingRoom(false);
      });
    return () => {
      cancelled = true;
    };
  }, [roomCode, windowParam]);

  const memberSplits = useMemo(() => {
    if (!room) return [];
    const byMember: Record<string, { items: GroupCartItem[]; subtotal: number }> = {};
    for (const item of room.items) {
      if (!byMember[item.memberName]) {
        byMember[item.memberName] = { items: [], subtotal: 0 };
      }
      byMember[item.memberName].items.push(item);
      byMember[item.memberName].subtotal += item.price * item.quantity;
    }
    return Object.entries(byMember).map(([name, info]) => {
      const gst = Math.round(info.subtotal * 0.05);
      const paid = room.paidMembers.includes(name);
      return {
        name,
        items: info.items,
        subtotal: info.subtotal,
        gst,
        total: info.subtotal + gst,
        paid,
        statusLabel: paid ? "Paid" : "Waiting",
      };
    });
  }, [room]);

  const paidCount = memberSplits.filter((m) => m.paid).length;
  const waitingCount = memberSplits.filter((m) => !m.paid).length;
  const grandTotal = memberSplits.reduce((s, m) => s + m.total, 0);

  const handleLoadRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draftCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
    if (!cleaned) {
      setErrorMsg("Please enter a valid alphanumeric room code.");
      return;
    }
    setErrorMsg(null);
    setLoadingRoom(true);
    setDraftCode(cleaned);
    setRoomCode(cleaned);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const numPrice = Number(price);
    if (!memberName.trim() || !itemName.trim()) {
      setErrorMsg("Please enter both friend's name and dish name.");
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 20 || numPrice > 5000) {
      setErrorMsg("Price must be between ₹20 and ₹5000.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/campus/group-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: roomCode,
          action: "add",
          memberName: memberName.trim(),
          restaurant: restaurant.trim(),
          itemName: itemName.trim(),
          price: numPrice,
        }),
      });
      const data = (await res.json()) as { room?: GroupCartRoom; error?: string };
      if (!res.ok || !data.room) {
        setErrorMsg(data.error ?? "Could not add dish to group cart.");
        return;
      }
      setRoom(data.room);
      setItemName("");
    } catch {
      setErrorMsg("Network error while adding dish. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const togglePaid = async (name: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/campus/group-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: roomCode, action: "toggle-paid", memberName: name }),
      });
      const data = (await res.json()) as { room?: GroupCartRoom; error?: string };
      if (!res.ok || !data.room) {
        setErrorMsg(data.error ?? "Could not update payment status.");
        return;
      }
      setRoom(data.room);
    } catch {
      setErrorMsg("Network error updating payment status.");
    }
  };

  const placeGroupOrder = async (action: "place-order" | "cutoff-lock") => {
    setErrorMsg(null);
    if (action === "cutoff-lock" && paidCount === 0) {
      setErrorMsg("Mark at least one member as Paid before locking at cutoff.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/campus/group-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: roomCode, action }),
      });
      const data = (await res.json()) as { room?: GroupCartRoom; error?: string };
      if (!res.ok || !data.room) {
        setErrorMsg(data.error ?? "Could not confirm group order.");
        return;
      }
      setRoom(data.room);
    } catch {
      setErrorMsg("Network error confirming group order.");
    } finally {
      setSubmitting(false);
    }
  };

  const copyShareLink = () => {
    const qs = new URLSearchParams({ code: roomCode });
    if (room?.windowId) qs.set("window", room.windowId);
    const link = `${window.location.origin}/campus/group?${qs.toString()}`;
    navigator.clipboard?.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f5]">
      <SubpageHeader />

      <main className="mx-auto w-full max-w-[1080px] flex-1 px-6 py-10 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#ff5200] p-7 text-white">
          <div>
            <Link href="/campus" className="text-[13px] font-bold text-white/90 hover:underline">
              ← Back to MealLoop Windows
            </Link>
            <h1 className="mt-2 text-[30px] font-bold">
              Window Group Cart &amp; Individual Cost Split
            </h1>
            <p className="mt-1 text-[14px] text-white/95">
              {room?.windowLabel ?? "8:00 PM Evening Window"} • {room?.cutoffLabel ?? "Order by 7:35 PM"} • Drop: {room?.gateLabel ?? "Hostel 4 Gate"}
            </p>
          </div>
          <form
            onSubmit={handleLoadRoom}
            className="flex flex-wrap items-end gap-2.5 rounded-2xl bg-black/25 px-4 py-3"
          >
            <div>
              <label
                htmlFor="group-room-code"
                className="block text-[11px] font-bold uppercase text-white/90"
              >
                Room Code
              </label>
              <input
                id="group-room-code"
                type="text"
                value={draftCode}
                onChange={(e) => setDraftCode(e.target.value.toUpperCase())}
                maxLength={24}
                className="mt-0.5 w-28 rounded-lg bg-white px-2 py-1 text-center text-[14px] font-bold text-[#02060c] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#02060c] px-3 py-2 text-[12px] font-bold text-white hover:bg-black/80 cursor-pointer"
            >
              Load
            </button>
            <button
              type="button"
              onClick={copyShareLink}
              className="rounded-xl bg-white px-3 py-2 text-[12px] font-bold text-[#ff5200] cursor-pointer"
            >
              {copied ? "Link Copied ✓" : "Share Link"}
            </button>
          </form>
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

        {room?.status === "Ordered" && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1ba672] bg-[#eafde8] px-6 py-4 text-[#0f8a65]">
            <p className="font-bold">
              {room.excludedUnpaid
                ? `Window Locked & Order #${room.orderId} Confirmed! Unpaid members were excluded at cutoff.`
                : `Group Order #${room.orderId} Confirmed for all ${memberSplits.length} member(s) (₹${grandTotal} incl. 5% GST)!`}
            </p>
            <Link href="/orders" className="rounded-xl bg-[#1ba672] px-4 py-2 text-[13px] font-bold text-white">
              Track &amp; Collect →
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.3fr_1fr]">
          <section className="rounded-3xl bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[20px] font-bold text-[#02060c]">
                  {loadingRoom ? "Loading room..." : room?.title ?? "Group Cart"}
                </h2>
                <p className="text-[13px] font-semibold text-[#ff5200]">
                  {memberSplits.length === 0
                    ? "No items in this room yet — add a dish on the right."
                    : waitingCount > 0
                      ? `Waiting on ${waitingCount} member${waitingCount > 1 ? "s" : ""} before cutoff (unpaid members auto-removed on cutoff lock)`
                      : "All members paid! Ready for window lock."}
                </p>
              </div>
              <span className="rounded-full bg-[#eafde8] px-3 py-1 text-[12px] font-bold text-[#0f8a65]">
                Pooled Window Delivery
              </span>
            </div>

            <div className="space-y-4">
              {memberSplits.map((m) => (
                <div
                  key={m.name}
                  className="rounded-2xl border border-[rgba(2,6,12,0.1)] p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[16px] font-bold text-[#02060c]">{m.name}</h3>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${
                            m.paid
                              ? "bg-[#eafde8] text-[#0f8a65]"
                              : "bg-[#fff5f0] text-[#ff5200]"
                          }`}
                        >
                          {m.statusLabel}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#686b78]">
                        Added {m.items.length} item(s) • Incl. ₹{m.gst} proportional 5% GST
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[18px] font-bold text-[#02060c]">₹{m.total}</span>
                      <button
                        type="button"
                        onClick={() => togglePaid(m.name)}
                        className={`rounded-full px-3 py-1 text-[12px] font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200] ${
                          m.paid
                            ? "bg-[#1ba672] text-white"
                            : "border border-[#ff5200] text-[#ff5200]"
                        }`}
                      >
                        {m.paid ? "Paid ✓" : "Pay Share"}
                      </button>
                    </div>
                  </div>
                  <ul className="mt-2.5 space-y-1 border-t border-[#f0f0f5] pt-2 text-[13px] text-[#535665]">
                    {m.items.map((it) => (
                      <li key={it.id} className="flex justify-between">
                        <span>
                          {it.itemName} <span className="text-[#686b78]">({it.restaurant})</span>
                        </span>
                        <span className="font-semibold">₹{it.price}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e9e9eb] pt-4">
              <div>
                <p className="text-[13px] font-semibold text-[#686b78]">
                  Combined Group Total (incl. 5% GST)
                </p>
                <p className="text-[24px] font-bold text-[#02060c]">₹{grandTotal}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={submitting || paidCount === 0}
                  onClick={() => placeGroupOrder("cutoff-lock")}
                  className="rounded-xl border border-[#02060c] px-4 py-3 text-[13px] font-bold text-[#02060c] hover:bg-[#f0f0f5] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Lock at Cutoff (Drop Unpaid)
                </button>
                <button
                  type="button"
                  disabled={submitting || memberSplits.length === 0}
                  onClick={() => placeGroupOrder("place-order")}
                  className="rounded-xl bg-[#02060c] px-5 py-3 text-[14px] font-bold text-white hover:bg-[#ff5200] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Confirm Group Order →
                </button>
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-[18px] font-bold text-[#02060c]">
              Add Friend&apos;s Dish to Window
            </h2>
            <p className="mt-1 text-[13px] text-[#686b78]">
              Each member sees their own items and pays only their proportional share.
            </p>

            <form onSubmit={handleAddItem} className="mt-5 space-y-4">
              <div>
                <label htmlFor="group-member-name" className="text-[12px] font-bold text-[#02060c]">
                  Friend&apos;s Name
                </label>
                <input
                  id="group-member-name"
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Sneha"
                  required
                  className="mt-1 h-11 w-full rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px] font-medium focus:border-[#ff5200] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="group-outlet-name" className="text-[12px] font-bold text-[#02060c]">
                  Outlet
                </label>
                <input
                  id="group-outlet-name"
                  type="text"
                  value={restaurant}
                  onChange={(e) => setRestaurant(e.target.value)}
                  required
                  className="mt-1 h-11 w-full rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px] font-medium focus:border-[#ff5200] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="group-dish-name" className="text-[12px] font-bold text-[#02060c]">
                  Dish / Combo
                </label>
                <input
                  id="group-dish-name"
                  type="text"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  placeholder="e.g. Masala Dosa + Filter Coffee"
                  required
                  className="mt-1 h-11 w-full rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px] font-medium focus:border-[#ff5200] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="group-dish-price" className="text-[12px] font-bold text-[#02060c]">
                  Price (₹)
                </label>
                <input
                  id="group-dish-price"
                  type="number"
                  min={20}
                  max={5000}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                  className="mt-1 h-11 w-full rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px] font-medium focus:border-[#ff5200] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="h-12 w-full rounded-xl bg-[#02060c] text-[14px] font-bold text-white hover:bg-[#ff5200] transition-colors cursor-pointer disabled:opacity-50"
              >
                + Add to Window Cart
              </button>
            </form>
          </aside>
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function CampusGroupCartPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f4f5]" />}>
      <GroupCartInner />
    </Suspense>
  );
}
