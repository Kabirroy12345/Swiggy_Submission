"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";

interface SupportTicketDto {
  id: string;
  orderId: string;
  issueType: "missing-item" | "damaged-food" | "cancellation-fee" | "late-eta";
  description: string;
  hasPhotoEvidence: boolean;
  aiDecision: string;
  refundAmount: number;
  explanation: string;
  nextStep?: string;
  escalated?: boolean;
  timeline?: string[];
  createdAt: string;
}

function ResolveInner() {
  const searchParams = useSearchParams();
  const initialOrderId = searchParams.get("orderId")?.trim() || "SWG504537";

  const [orderId, setOrderId] = useState(initialOrderId);
  const [issueType, setIssueType] = useState<SupportTicketDto["issueType"]>("missing-item");
  const [description, setDescription] = useState("");
  const [hasPhotoEvidence, setHasPhotoEvidence] = useState(false);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [tickets, setTickets] = useState<SupportTicketDto[]>([]);
  const [latestTicket, setLatestTicket] = useState<SupportTicketDto | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/support/resolve", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { tickets?: SupportTicketDto[] }) => {
        setTickets(d.tickets ?? []);
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/support/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          orderId: orderId.trim(),
          issueType,
          description,
          hasPhotoEvidence,
        }),
      });
      const data = (await res.json()) as { ticket?: SupportTicketDto; error?: string };
      if (!res.ok || !data.ticket) {
        setErrorMsg(data.error ?? "Could not log support case.");
        return;
      }
      setLatestTicket(data.ticket);
      setTickets((t) => [data.ticket!, ...t]);
      setDescription("");
    } catch {
      setErrorMsg("Network error submitting support case. Please retry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEscalate = async (ticketId: string) => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/support/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "escalate", ticketId }),
      });
      const data = (await res.json()) as { ticket?: SupportTicketDto; error?: string };
      if (!res.ok || !data.ticket) {
        setErrorMsg(data.error ?? "Could not escalate ticket.");
        return;
      }
      setLatestTicket(data.ticket);
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? data.ticket! : t)));
    } catch {
      setErrorMsg("Network error escalating ticket.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f4f5]">
      <SubpageHeader activeSection="support" />

      <main className="mx-auto w-full max-w-[1060px] flex-1 px-6 py-10 space-y-8">
        <div className="rounded-3xl bg-[#02060c] p-8 text-white">
          <div className="flex flex-wrap gap-4 text-[13px] font-bold">
            <Link href="/orders" className="text-[#ff5200] hover:underline">
              ← Back to Orders
            </Link>
            <Link href="/support" className="text-white/75 hover:text-white">
              Help &amp; Support
            </Link>
          </div>
          <h1 className="mt-2 text-[30px] sm:text-[36px] font-bold">
            Order Resolution &amp; Policy Verification (Illustrative)
          </h1>
          <p className="mt-2 max-w-[700px] text-[15px] text-white/80">
            Policy-rule prototype demonstrating evidence-based refund eligibility and human escalation. Attach a packaging photo to test instant eligibility vs specialist routing.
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

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr]">
          <form onSubmit={handleSubmit} className="rounded-3xl bg-white p-7 shadow-sm space-y-5">
            <h2 className="text-[20px] font-bold text-[#02060c]">
              Log an Order Issue for Policy Check
            </h2>

            <div>
              <label htmlFor="resolve-order-id" className="text-[13px] font-bold text-[#02060c]">
                Order ID
              </label>
              <input
                id="resolve-order-id"
                type="text"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                required
                className="mt-1.5 h-11 w-full rounded-xl border border-[rgba(2,6,12,0.15)] px-3.5 text-[14px] font-bold focus:border-[#ff5200] focus:outline-none"
              />
            </div>

            <div>
              <span className="text-[13px] font-bold text-[#02060c]">Issue Category</span>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(
                  [
                    ["missing-item", "Missing or Wrong Item"],
                    ["damaged-food", "Damaged / Spilled Packaging"],
                    ["cancellation-fee", "Unexpected Cancellation Fee"],
                    ["late-eta", "Missed Promised ETA Window"],
                  ] as [SupportTicketDto["issueType"], string][]
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setIssueType(val)}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-bold cursor-pointer ${
                      issueType === val
                        ? "border-[#ff5200] bg-[#fff5f0] text-[#ff5200]"
                        : "border-[rgba(2,6,12,0.12)] text-[#02060c]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[13px] font-bold text-[#02060c]">
                Attach Photo / Seal Evidence (Optional)
              </span>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-[rgba(2,6,12,0.25)] bg-[#f8f8fa] px-4 py-3">
                <span className="text-[13px] font-medium text-[#535665]">
                  {hasPhotoEvidence && photoName
                    ? `Attached: ${photoName}`
                    : "No photo attached (attach photo for instant eligibility)"}
                </span>
                <div className="flex items-center gap-2">
                  {hasPhotoEvidence && (
                    <button
                      type="button"
                      onClick={() => {
                        setHasPhotoEvidence(false);
                        setPhotoName(null);
                      }}
                      className="rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-[12px] font-bold text-red-700 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                  <label className="rounded-lg bg-white px-3 py-1.5 text-[12px] font-bold text-[#02060c] border border-[rgba(2,6,12,0.15)] cursor-pointer">
                    Choose Photo
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setHasPhotoEvidence(true);
                          setPhotoName(f.name);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="resolve-details" className="text-[13px] font-bold text-[#02060c]">
                Details (Optional)
              </label>
              <textarea
                id="resolve-details"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe missing item, seal condition, or why cancellation occurred..."
                className="mt-1.5 w-full rounded-xl border border-[rgba(2,6,12,0.15)] p-3 text-[14px] focus:border-[#ff5200] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-12 w-full rounded-xl bg-[#02060c] text-[15px] font-bold text-white hover:bg-[#ff5200] cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Checking Policy & Evidence..." : "Check Eligibility & Log Case →"}
            </button>
          </form>

          <section className="space-y-5">
            {latestTicket && (
              <div className="rounded-3xl border-2 border-[#1ba672] bg-white p-6 shadow-md space-y-3">
                <span className="rounded-full bg-[#eafde8] px-3 py-1 text-[12px] font-bold text-[#0f8a65]">
                  {latestTicket.aiDecision}
                </span>
                <h3 className="text-[20px] font-bold text-[#02060c]">
                  Case #{latestTicket.id} • Est. ₹{latestTicket.refundAmount}
                </h3>
                <p className="text-[13px] leading-relaxed text-[#3d4152]">
                  <strong>Policy &amp; Evidence:</strong> {latestTicket.explanation}
                </p>
                {latestTicket.nextStep && (
                  <p className="text-[13px] text-[#535665]">
                    <strong>Next step:</strong> {latestTicket.nextStep}
                  </p>
                )}

                {latestTicket.timeline && (
                  <div className="border-t border-[#f0f0f5] pt-3">
                    <p className="text-[11px] font-bold uppercase text-[#686b78]">Case Timeline</p>
                    <ul className="mt-1.5 space-y-1 text-[12px] text-[#3d4152]">
                      {latestTicket.timeline.map((step) => (
                        <li key={step}>• {step}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {!latestTicket.escalated && (
                  <button
                    type="button"
                    onClick={() => handleEscalate(latestTicket.id)}
                    className="rounded-xl border border-[#02060c] px-4 py-2 text-[13px] font-bold text-[#02060c] hover:bg-[#f0f0f5] cursor-pointer"
                  >
                    Escalate to a human specialist
                  </button>
                )}
              </div>
            )}

            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="text-[18px] font-bold text-[#02060c]">
                Case History ({tickets.length})
              </h3>
              {tickets.length === 0 ? (
                <p className="mt-3 text-[14px] text-[#686b78]">
                  Submit an issue on the left to inspect policy eligibility, evidence checks, and human escalation.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="rounded-xl border border-[rgba(2,6,12,0.08)] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-bold text-[#02060c]">
                          #{t.id} ({t.orderId})
                        </span>
                        <span className="text-[12px] font-bold text-[#0f8a65]">
                          {t.aiDecision}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[12px] text-[#686b78]">{t.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function OrderResolutionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f4f5]" />}>
      <ResolveInner />
    </Suspense>
  );
}
