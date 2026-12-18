import React from "react";
import Link from "next/link";
import { SubpageHeader } from "./SubpageHeader";
import { SwiggyFooter } from "./SwiggyFooter";

interface SwiggyInfoSection {
  heading: string;
  body: string;
}

interface SwiggyInfoPageProps {
  badge: string;
  title: string;
  subtitle: string;
  sections: SwiggyInfoSection[];
  ctaLabel?: string;
  ctaHref?: string;
}

export function SwiggyInfoPage({
  badge,
  title,
  subtitle,
  sections,
  ctaLabel = "Explore Swiggy",
  ctaHref = "/",
}: SwiggyInfoPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader />

      <main className="flex-1">
        <section className="bg-[#ff5200] py-14 text-white">
          <div className="mx-auto max-w-[960px] px-6">
            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-[12px] font-bold uppercase tracking-wider">
              {badge}
            </span>
            <h1 className="mt-3 text-[34px] sm:text-[44px] font-bold leading-tight">
              {title}
            </h1>
            <p className="mt-3 max-w-[680px] text-[16px] text-white/90">{subtitle}</p>
          </div>
        </section>

        <section className="mx-auto max-w-[960px] px-6 py-12 space-y-8">
          {sections.map((sec) => (
            <div key={sec.heading} className="rounded-2xl border border-[rgba(2,6,12,0.08)] p-6">
              <h2 className="text-[20px] font-bold text-[#02060c]">{sec.heading}</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[rgba(2,6,12,0.7)]">
                {sec.body}
              </p>
            </div>
          ))}

          <div>
            <Link
              href={ctaHref}
              className="inline-flex items-center rounded-xl bg-[#ff5200] px-6 py-3 text-[15px] font-bold text-white hover:bg-[#e64a00] transition-colors"
            >
              {ctaLabel} →
            </Link>
          </div>
        </section>
      </main>

      <SwiggyFooter />
    </div>
  );
}
