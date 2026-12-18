"use client";

import React, { useState } from "react";
import Link from "next/link";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

const FAQ_CATEGORIES = [
  {
    title: "Partner Onboarding",
    items: [
      {
        q: "I want to partner my restaurant with Swiggy",
        a: "Visit partner-with-us.swiggy.com, submit your FSSAI license, PAN, GSTIN, and bank details to start onboarding.",
      },
      {
        q: "What are the mandatory documents needed to list my restaurant?",
        a: "FSSAI certificate, PAN card, GST registration (if applicable), bank account proof, and a sample menu.",
      },
    ],
  },
  {
    title: "Legal & Orders",
    items: [
      {
        q: "Where is my order?",
        a: "Open your active order in the Swiggy app or web order tracker for live delivery partner GPS updates.",
      },
      {
        q: "How do I cancel an order or request a refund?",
        a: "You can request support directly from the Help section on your order summary. Eligible refunds are credited to your original payment method within 5-7 business days.",
      },
    ],
  },
  {
    title: "Swiggy One & Instamart",
    items: [
      {
        q: "What benefits does Swiggy One include?",
        a: "Unlimited free deliveries on food and Instamart orders above the minimum cart value, plus extra member-only Dineout discounts.",
      },
    ],
  },
];

export default function SupportPage() {
  const [selectedCat, setSelectedCat] = useState(0);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen flex flex-col bg-[#37718e]">
      <SubpageHeader activeSection="support" />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-bold text-white">Help &amp; Support</h1>
            <p className="mt-1 text-[16px] text-white/85">
              Instant AI order resolution, refund eligibility checks, and FAQs.
            </p>
          </div>
          <Link
            href="/campus/resolve"
            className="rounded-xl bg-[#ff5200] px-5 py-3 text-[14px] font-bold text-white shadow-md hover:bg-[#e64a00]"
          >
            Open AI Order Resolution &amp; Refund Engine →
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 overflow-hidden bg-white shadow-xl md:grid-cols-[260px_1fr]">
          <aside className="bg-[#edf1f7] p-5 space-y-2">
            {FAQ_CATEGORIES.map((cat, idx) => (
              <button
                key={cat.title}
                type="button"
                onClick={() => {
                  setSelectedCat(idx);
                  setOpenIdx(0);
                }}
                className={`block w-full px-5 py-4 text-left text-[15px] font-bold transition-colors cursor-pointer ${
                  selectedCat === idx ? "bg-white text-[#02060c]" : "text-[#535665] hover:text-[#02060c]"
                }`}
              >
                {cat.title}
              </button>
            ))}
          </aside>

          <section className="p-8">
            <h2 className="text-[24px] font-bold text-[#02060c]">
              {FAQ_CATEGORIES[selectedCat].title}
            </h2>
            <div className="mt-6 divide-y divide-[#e9e9eb]">
              {FAQ_CATEGORIES[selectedCat].items.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div key={item.q} className="py-5">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between text-left text-[16px] font-bold text-[#02060c] hover:text-[#ff5200] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <span className="text-[20px]">{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && (
                      <p className="mt-3 text-[14px] leading-relaxed text-[#686b78]">{item.a}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}
