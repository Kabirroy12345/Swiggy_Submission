"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AuthUser, LoginDrawer } from "./LoginDrawer";
import { SwiggyMarkOrange, SearchIcon, OrangeChevronDownIcon } from "./SwiggyIcons";

interface SubpageHeaderProps {
  activeSection?: "restaurants" | "instamart" | "dineout" | "corporate" | "support" | "search" | "orders";
  locationLabel?: string;
}

export function SubpageHeader({
  activeSection,
  locationLabel = "Bangalore, Karnataka, India",
}: SubpageHeaderProps) {
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: AuthUser | null }) => {
        if (d.user) setUser(d.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    setUser(null);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-20 bg-white shadow-[0_15px_40px_-20px_rgba(40,44,63,0.15)]">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <Link
              href="/"
              aria-label="Swiggy Home"
              className="flex items-center gap-2 shrink-0 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200] rounded-lg"
            >
              <SwiggyMarkOrange className="h-10 w-10" />
            </Link>

            <Link
              href="/campus"
              className="hidden lg:flex items-center gap-2 text-[14px] hover:opacity-80"
              title="Change campus drop point"
            >
              <span className="font-bold text-[#02060c] border-b-2 border-[#02060c] pb-0.5">
                Campus
              </span>
              <span className="max-w-[180px] truncate font-medium text-[#686b78]">
                {locationLabel}
              </span>
            </Link>
          </div>

          <nav className="flex shrink-0 items-center gap-3 md:gap-4 lg:gap-6 text-[14px] lg:text-[15px] font-semibold text-[#3d4152]">
            <Link
              href="/search"
              className={`inline-flex items-center gap-1.5 hover:text-[#ff5200] ${
                activeSection === "search" ? "text-[#ff5200]" : ""
              }`}
            >
              <SearchIcon className="h-4 w-4" color="currentColor" />
              <span>Search</span>
            </Link>
            <Link
              href="/restaurants"
              className={`hidden sm:inline-flex items-center gap-1.5 hover:text-[#ff5200] ${
                activeSection === "restaurants" ? "text-[#ff5200]" : ""
              }`}
            >
              Restaurants
            </Link>
            <Link
              href="/instamart"
              className={`hidden sm:inline-flex items-center gap-1.5 hover:text-[#ff5200] ${
                activeSection === "instamart" ? "text-[#ff5200]" : ""
              }`}
            >
              Instamart
            </Link>
            <Link
              href="/campus"
              className="hidden sm:inline-flex items-center gap-1 rounded-full bg-[#fff5f0] px-3 py-1 text-[13px] font-bold text-[#ff5200] hover:bg-[#ffe8dc] transition-colors"
            >
              Campus
            </Link>
            <Link
              href="/dineout"
              className={`hidden md:inline-flex items-center gap-1.5 hover:text-[#ff5200] ${
                activeSection === "dineout" ? "text-[#ff5200]" : ""
              }`}
            >
              Dineout
            </Link>
            <Link
              href="/orders"
              className={`hidden lg:inline-flex items-center gap-1.5 hover:text-[#ff5200] ${
                activeSection === "orders" ? "text-[#ff5200]" : ""
              }`}
            >
              Orders
            </Link>

            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[rgba(2,6,12,0.15)] px-3 py-1.5 text-[13px] font-bold text-[#02060c] hover:border-[#ff5200] cursor-pointer"
                >
                  <span className="max-w-[90px] lg:max-w-[120px] truncate">{user.name}</span>
                  <OrangeChevronDownIcon className="h-3 w-3 shrink-0" />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[rgba(2,6,12,0.1)] bg-white p-1.5 shadow-xl">
                    <Link
                      href="/orders"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2 text-[14px] font-semibold text-[#02060c] hover:bg-[#f0f0f5]"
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
                className="rounded-lg bg-[#02060c] px-4 py-2 text-[14px] font-bold text-white hover:bg-[#ff5200] transition-colors cursor-pointer"
              >
                Sign in
              </button>
            )}
          </nav>
        </div>
      </header>

      <LoginDrawer
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onAuthSuccess={(u) => setUser(u)}
      />
    </>
  );
}
