"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ALL_CITIES,
  DINEOUT_RESTAURANTS,
  FOOD_OPTIONS,
  INITIAL_CITIES,
  INSTAMART_CATEGORIES,
  LOCATION_SUGGESTIONS,
  SWIGGY_ASSETS,
} from "@/data/swiggy";
import { AuthUser, LoginDrawer } from "./LoginDrawer";
import { SwiggyFooter } from "./SwiggyFooter";
import {
  CarouselArrowIcon,
  ChevronDownIcon,
  LocationPinIcon,
  OrangeChevronDownIcon,
  SearchIcon,
  StarRatingIcon,
  TopRightArrowIcon,
} from "./SwiggyIcons";

export function SwiggyHomeClient() {
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [locationQuery, setLocationQuery] = useState("");
  const [locationOpen, setLocationOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [showAllCities, setShowAllCities] = useState(false);
  const locationBoxRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: AuthUser | null }) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (locationBoxRef.current && !locationBoxRef.current.contains(e.target as Node)) {
        setLocationOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    setUserMenuOpen(false);
  };

  const foodCarouselRef = useRef<HTMLDivElement>(null);
  const instamartCarouselRef = useRef<HTMLDivElement>(null);
  const dineoutCarouselRef = useRef<HTMLDivElement>(null);

  const filteredLocations = LOCATION_SUGGESTIONS.filter(
    (loc) =>
      loc.title.toLowerCase().includes(locationQuery.toLowerCase()) ||
      loc.subtitle.toLowerCase().includes(locationQuery.toLowerCase())
  );

  const visibleCities = showAllCities ? ALL_CITIES : INITIAL_CITIES;

  const scrollCarousel = (ref: React.RefObject<HTMLDivElement | null>, dir: "left" | "right") => {
    if (!ref.current) return;
    const offset = dir === "left" ? -520 : 520;
    ref.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-white text-[#02060c]">
      {/* HERO & TOP NAV */}
      <section className="relative bg-[#ff5200] text-white overflow-x-clip">
        {/* Header */}
        <header className="relative z-20 mx-auto flex max-w-[1220px] items-center justify-between px-6 pt-8 pb-4">
          <Link href="/" className="shrink-0" aria-label="Swiggy Home">
            <img
              src={SWIGGY_ASSETS.logoWhite}
              alt="Swiggy"
              className="h-[44px] sm:h-[48px] w-auto"
            />
          </Link>

          <nav className="flex items-center gap-3 lg:gap-6">
            <Link
              href="/campus"
              className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-[14px] font-bold text-white hover:bg-white/25 transition-colors"
            >
              <span>Swiggy Campus</span>
              <span className="rounded-full bg-black px-1.5 py-0.5 text-[10px] uppercase">New</span>
            </Link>
            <Link
              href="/corporate"
              className="hidden lg:inline-block whitespace-nowrap text-[15px] font-semibold leading-[21px] tracking-[-0.4px] text-white hover:opacity-90"
            >
              Swiggy Corporate
            </Link>
            <a
              href="https://partner.swiggy.com/login#/swiggy"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-block whitespace-nowrap text-[15px] font-semibold leading-[21px] tracking-[-0.4px] text-white hover:opacity-90"
            >
              Partner with us
            </a>
            <a
              href="#app-download-banner"
              className="hidden sm:inline-flex shrink-0 whitespace-nowrap h-[48px] items-center gap-1.5 rounded-[12px] border border-white px-4 text-[14px] lg:text-[15px] font-semibold leading-[21px] text-white hover:bg-white/10 transition-colors"
            >
              <span>Get the App</span>
              <TopRightArrowIcon className="h-4 w-4 shrink-0" />
            </a>
            {user ? (
              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((o) => !o)}
                  className="h-[48px] inline-flex items-center gap-2 rounded-[16px] bg-black px-5 text-[14px] font-bold text-white hover:bg-[#1a1a1a] transition-colors cursor-pointer"
                >
                  <span className="max-w-[110px] truncate">{user.name}</span>
                  <ChevronDownIcon className="h-3.5 w-3.5 shrink-0" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[rgba(2,6,12,0.1)] bg-white p-1.5 text-[#02060c] shadow-xl z-40">
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[14px] font-semibold hover:bg-[#f0f0f5]"
                    >
                      Orders &amp; Bookings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="block w-full rounded-lg px-3 py-2 text-left text-[14px] font-semibold text-[#e43b4f] hover:bg-[#fff5f5] cursor-pointer"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLoginOpen(true)}
                className="h-[48px] sm:h-[50px] shrink-0 whitespace-nowrap rounded-[16px] bg-black px-6 sm:px-8 text-[15px] font-bold leading-[22px] tracking-[-0.4px] text-white hover:bg-[#1a1a1a] transition-colors cursor-pointer"
              >
                Sign in
              </button>
            )}
          </nav>
        </header>

        {/* Hero Decorative Images */}
        <img
          src={SWIGGY_ASSETS.heroLeftVeggies}
          alt=""
          className="pointer-events-none hidden lg:block absolute left-0 top-[76px] h-[450px] w-[250px] object-contain object-left select-none"
        />
        <img
          src={SWIGGY_ASSETS.heroRightSushi}
          alt=""
          className="pointer-events-none hidden lg:block absolute right-0 top-[76px] h-[450px] w-[250px] object-contain object-right select-none"
        />

        {/* Hero Headline + Search */}
        <div className="relative z-10 mx-auto max-w-[1060px] px-6 pt-10 pb-14">
          <h1 className="mx-auto max-w-[740px] text-center text-[32px] sm:text-[42px] lg:text-[48px] font-bold leading-[1.18] tracking-[-0.5px] text-white">
            Order food &amp; groceries. Discover best restaurants. Swiggy it!
          </h1>

          {/* Location + Search Row */}
          <div className="mx-auto mt-7 flex max-w-[780px] flex-col sm:flex-row items-stretch gap-4">
            {/* Location Input */}
            <div ref={locationBoxRef} className="relative sm:w-[300px]">
              <div className="flex h-[58px] items-center gap-2.5 rounded-[16px] bg-white px-4 text-[#02060c] shadow-sm">
                <LocationPinIcon className="h-[22px] w-[18px] shrink-0" />
                <input
                  type="text"
                  value={locationQuery}
                  onFocus={() => setLocationOpen(true)}
                  onChange={(e) => {
                    setLocationQuery(e.target.value);
                    setLocationOpen(true);
                  }}
                  placeholder="Enter your delivery location"
                  aria-label="Enter your delivery location"
                  className="w-full bg-transparent text-[15px] font-semibold text-[#02060c] placeholder:text-[rgba(2,6,12,0.55)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setLocationOpen((o) => !o)}
                  aria-label="Toggle location suggestions"
                  className="shrink-0 cursor-pointer"
                >
                  <ChevronDownIcon className="h-4 w-4" />
                </button>
              </div>

              {locationOpen && (
                <div className="absolute left-0 right-0 top-[64px] z-30 rounded-[16px] border border-[rgba(2,6,12,0.1)] bg-white p-2 text-[#02060c] shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setLocationQuery("Bangalore, Karnataka");
                      setLocationOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-[14px] font-bold text-[#ff5200] hover:bg-[#fff5f0] cursor-pointer"
                  >
                    <LocationPinIcon className="h-4 w-4 shrink-0" />
                    <span>Use my current location</span>
                  </button>
                  <div className="my-1 border-t border-[#f0f0f5]" />
                  <div className="max-h-60 overflow-y-auto">
                    {filteredLocations.map((loc) => (
                      <button
                        key={loc.title}
                        type="button"
                        onClick={() => {
                          setLocationQuery(loc.title);
                          setLocationOpen(false);
                          router.push(`/city/${loc.city.toLowerCase()}`);
                        }}
                        className="block w-full rounded-xl px-3 py-2.5 text-left hover:bg-[#f0f0f5] cursor-pointer"
                      >
                        <div className="text-[14px] font-semibold text-[#02060c]">{loc.title}</div>
                        <div className="text-[12px] text-[rgba(2,6,12,0.55)]">{loc.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Search Trigger */}
            <Link
              href="/search"
              className="flex h-[58px] flex-1 items-center justify-between rounded-[16px] bg-white px-5 text-[15px] font-semibold text-[rgba(2,6,12,0.55)] shadow-sm hover:bg-[#fcfcfd]"
            >
              <span className="truncate">Search for restaurant, item or more</span>
              <SearchIcon className="h-5 w-5 shrink-0" />
            </Link>
          </div>

          {/* 3 Vertical Promotional Service Cards */}
          <div className="mx-auto mt-10 grid max-w-[1020px] grid-cols-1 gap-6 md:grid-cols-3">
            <Link
              href="/restaurants"
              className="block overflow-hidden rounded-[28px] transition-transform duration-200 hover:-translate-y-1"
            >
              <img
                src={SWIGGY_ASSETS.cardFoodDelivery}
                alt="Food Delivery from Restaurants - Upto 60% Off"
                className="w-full h-auto block"
              />
            </Link>
            <Link
              href="/instamart"
              className="block overflow-hidden rounded-[28px] transition-transform duration-200 hover:-translate-y-1"
            >
              <img
                src={SWIGGY_ASSETS.cardInstamart}
                alt="Instamart Instant Grocery - Upto 60% Off"
                className="w-full h-auto block"
              />
            </Link>
            <Link
              href="/dineout"
              className="block overflow-hidden rounded-[28px] transition-transform duration-200 hover:-translate-y-1"
            >
              <img
                src={SWIGGY_ASSETS.cardDineout}
                alt="Dineout Eat Out & Save More - Upto 50% Off"
                className="w-full h-auto block"
              />
            </Link>
          </div>

          {/* Swiggy Campus Strip */}
          <div className="mx-auto mt-6 max-w-[1020px] rounded-[24px] bg-white px-6 py-5 text-[#02060c] shadow-md flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="rounded-full bg-[#ff5200] px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                Swiggy Campus
              </span>
              <p className="mt-1.5 text-[18px] font-bold text-[#02060c]">
                Meals around your hostel schedule, gate drops &amp; group splits
              </p>
            </div>
            <Link
              href="/campus"
              className="shrink-0 rounded-xl bg-[#ff5200] px-5 py-3 text-[14px] font-bold text-white hover:bg-[#e64a00] transition-colors"
            >
              Explore Campus →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: Order our best food options */}
      <section className="mx-auto max-w-[1040px] px-6 pt-16 pb-8">
        <div className="flex items-center justify-between">
          <h2 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
            Order our best food options
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollCarousel(foodCarouselRef, "left")}
              aria-label="Previous food options"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="left" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(foodCarouselRef, "right")}
              aria-label="Next food options"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="right" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={foodCarouselRef}
          className="no-scrollbar mt-5 grid grid-flow-col grid-rows-2 auto-cols-[144px] gap-x-8 gap-y-4 overflow-x-auto scroll-smooth pb-2"
        >
          {FOOD_OPTIONS.map((item) => (
            <Link
              key={item.slug}
              href={`/restaurants?category=${item.slug}`}
              className="group flex flex-col items-center focus:outline-none"
            >
              <img
                src={item.src}
                alt={item.label}
                className="h-[180px] w-[144px] object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION: Shop groceries on Instamart */}
      <section className="mx-auto max-w-[1040px] px-6 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
            Shop groceries on Instamart
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollCarousel(instamartCarouselRef, "left")}
              aria-label="Previous grocery categories"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="left" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(instamartCarouselRef, "right")}
              aria-label="Next grocery categories"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="right" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={instamartCarouselRef}
          className="no-scrollbar mt-6 flex gap-8 overflow-x-auto scroll-smooth pb-2"
        >
          {INSTAMART_CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/instamart?category=${cat.slug}`}
              className="group flex w-[144px] shrink-0 flex-col items-center"
            >
              <div className="h-[180px] w-[144px] overflow-hidden rounded-[20px]">
                <img
                  src={cat.src}
                  alt={cat.label}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <span className="mt-2.5 text-center text-[17px] font-bold leading-snug text-[rgba(2,6,12,0.75)]">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION: Discover best restaurants on Dineout */}
      <section className="mx-auto max-w-[1040px] px-6 py-10">
        <div className="flex items-center justify-between">
          <h2 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
            Discover best restaurants on Dineout
          </h2>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => scrollCarousel(dineoutCarouselRef, "left")}
              aria-label="Previous dineout restaurants"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="left" className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(dineoutCarouselRef, "right")}
              aria-label="Next dineout restaurants"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e2e2e7] text-[#02060c] hover:bg-[#d4d4dc] transition-colors cursor-pointer"
            >
              <CarouselArrowIcon direction="right" className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={dineoutCarouselRef}
          className="no-scrollbar mt-6 flex gap-5 overflow-x-auto scroll-smooth pb-3"
        >
          {DINEOUT_RESTAURANTS.map((rest) => (
            <Link
              key={rest.id}
              href={`/restaurants/${rest.id}/dineout`}
              className="group w-[326px] shrink-0 overflow-hidden rounded-[16px] border border-[rgba(2,6,12,0.08)] bg-white shadow-[0_2px_12px_rgba(2,6,12,0.06)] transition-shadow hover:shadow-[0_6px_20px_rgba(2,6,12,0.1)]"
            >
              <div className="relative h-[188px] w-full overflow-hidden bg-[#f0f0f5]">
                <img
                  src={rest.image}
                  alt={rest.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2">
                  <h3 className="truncate text-[18px] font-bold text-white">
                    {rest.name}
                  </h3>
                  <div className="flex shrink-0 items-center gap-1 text-[14px] font-bold text-white">
                    <StarRatingIcon className="h-4 w-4" />
                    <span>{rest.rating}</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-[rgba(2,6,12,0.62)]">
                  <span className="truncate">{rest.cuisines}</span>
                  <span className="shrink-0">{rest.costForTwo}</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[13px] font-medium text-[rgba(2,6,12,0.62)]">
                  <span className="truncate">{rest.location}</span>
                  <span className="shrink-0">{rest.distance}</span>
                </div>

                <div className="mt-2 flex items-center justify-between rounded-[8px] bg-[#1ba672] px-2.5 py-1.5 text-[13px] font-bold text-white">
                  <span className="flex items-center gap-1.5 truncate">
                    <img
                      src={SWIGGY_ASSETS.dineoutOfferIcon}
                      alt=""
                      className="h-4 w-4 shrink-0 object-contain"
                    />
                    <span className="truncate">{rest.primaryOffer}</span>
                  </span>
                  <span className="shrink-0 pl-2">+ {rest.moreOffersCount} more</span>
                </div>

                <div className="rounded-[8px] bg-[#d9f3e8] px-2.5 py-1.5 text-[13px] font-semibold text-[#1ba672]">
                  {rest.bankOffer}
                </div>

                <p className="pt-0.5 text-[12px] font-medium text-[#5148b2]">
                  {rest.extraOffer}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION: Get the Swiggy App Banner */}
      <section id="app-download-banner" className="mx-auto max-w-[1040px] px-6 py-10">
        <img
          src={SWIGGY_ASSETS.appDownloadBanner}
          alt="Get the Swiggy App now! For best offers and discounts curated specially for you."
          className="w-full h-auto block"
        />
      </section>

      {/* SECTION: Cities with food delivery */}
      <section className="mx-auto max-w-[1040px] px-6 pt-4 pb-16">
        <h2 className="text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
          Cities with food delivery
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleCities.map((city) => (
            <Link
              key={city.slug}
              href={`/city/${city.slug}`}
              className="flex items-center justify-center rounded-[12px] border border-[rgba(2,6,12,0.1)] px-4 py-3.5 text-center text-[14px] font-semibold text-[rgba(2,6,12,0.75)] hover:border-[rgba(2,6,12,0.3)] hover:text-[#02060c] transition-colors"
            >
              Order food online in {city.name}
            </Link>
          ))}

          <button
            type="button"
            onClick={() => setShowAllCities((v) => !v)}
            className="flex items-center justify-center gap-2 rounded-[12px] border border-[rgba(2,6,12,0.1)] px-4 py-3.5 text-center text-[14px] font-bold text-[#ff5200] hover:border-[#ff5200] transition-colors cursor-pointer"
          >
            <span>{showAllCities ? "Show Less" : "Show More"}</span>
            <OrangeChevronDownIcon
              className={`h-3.5 w-3.5 transition-transform ${showAllCities ? "rotate-180" : ""}`}
            />
          </button>
        </div>
      </section>

      <SwiggyFooter />
      <LoginDrawer
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
