import React from "react";
import Link from "next/link";
import { ALL_CITIES, DELIVERY_RESTAURANTS, FOOD_OPTIONS } from "@/data/swiggy";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import { StarRatingIcon } from "@/components/sites/swiggy/SwiggyIcons";

export default async function CityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const matched = ALL_CITIES.find((c) => c.slug === slug.toLowerCase());
  const cityName =
    matched?.name ??
    slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <SubpageHeader activeSection="restaurants" locationLabel={`${cityName}, India`} />

      <main className="mx-auto w-full max-w-[1140px] flex-1 px-6 py-10">
        <div className="rounded-3xl bg-[#ff5200] p-8 text-white">
          <p className="text-[13px] font-bold uppercase tracking-wider text-white/80">
            Swiggy Food Delivery
          </p>
          <h1 className="mt-2 text-[30px] sm:text-[38px] font-bold leading-tight">
            Order Food Online in {cityName}
          </h1>
          <p className="mt-2 max-w-[600px] text-[15px] text-white/90">
            Discover top-rated restaurants, popular cuisines, and lightning-fast delivery across {cityName}.
          </p>
        </div>

        <h2 className="mt-10 text-[22px] font-bold text-[#02060c]">
          Popular cuisines in {cityName}
        </h2>
        <div className="no-scrollbar mt-4 flex gap-5 overflow-x-auto pb-2">
          {FOOD_OPTIONS.slice(0, 12).map((item) => (
            <Link
              key={item.slug}
              href={`/restaurants?category=${item.slug}`}
              className="shrink-0 transition-transform hover:scale-105"
            >
              <img src={item.src} alt={item.label} className="h-[140px] w-[112px] object-contain" />
            </Link>
          ))}
        </div>

        <h2 className="mt-10 text-[22px] font-bold text-[#02060c]">
          Top restaurant chains in {cityName}
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY_RESTAURANTS.map((rest) => (
            <Link
              key={rest.id}
              href="/restaurants"
              className="group overflow-hidden rounded-2xl transition-transform hover:scale-[0.98]"
            >
              <div className="relative h-[170px] w-full overflow-hidden rounded-2xl bg-[#f4f4f5]">
                <img src={rest.image} alt={rest.name} className="h-full w-full object-contain p-3" />
                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent" />
                <span className="absolute bottom-2 left-3 text-[15px] font-bold text-white">
                  {rest.offer}
                </span>
              </div>
              <div className="mt-3">
                <h3 className="truncate text-[17px] font-bold text-[#02060c]">{rest.name}</h3>
                <div className="mt-1 flex items-center gap-1.5 text-[14px] font-bold text-[#02060c]">
                  <StarRatingIcon className="h-4 w-4" />
                  <span>{rest.rating}</span>
                  <span>•</span>
                  <span>{rest.deliveryTime}</span>
                </div>
                <p className="mt-1 truncate text-[13px] text-[rgba(2,6,12,0.6)]">{rest.cuisines}</p>
                <p className="truncate text-[13px] text-[rgba(2,6,12,0.6)]">{cityName}</p>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <SwiggyFooter />
    </div>
  );
}
