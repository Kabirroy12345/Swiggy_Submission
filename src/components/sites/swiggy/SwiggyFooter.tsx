"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ALL_CITIES, SWIGGY_ASSETS } from "@/data/swiggy";
import { ChevronDownIcon } from "./SwiggyIcons";

export function SwiggyFooter() {
  const [citiesOpen, setCitiesOpen] = useState(false);

  return (
    <footer className="bg-[#f0f0f5] text-[#02060c]">
      <div className="mx-auto max-w-[1060px] px-6 pt-12 pb-10">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-[240px_1fr_1fr_1fr_1fr]">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <Link href="/" className="inline-block">
              <img
                src={SWIGGY_ASSETS.footerLogo}
                alt="Swiggy"
                className="h-[48px] w-auto"
              />
            </Link>
            <p className="mt-2 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              © 2026 Swiggy Limited
            </p>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-[18px] font-bold text-[#02060c]">Company</h3>
            <ul className="mt-4 space-y-3 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              <li>
                <Link href="/about" className="hover:text-[#02060c]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/corporate" className="hover:text-[#02060c]">
                  Swiggy Corporate
                </Link>
              </li>
              <li>
                <Link href="/careers" className="hover:text-[#02060c]">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/team" className="hover:text-[#02060c]">
                  Team
                </Link>
              </li>
              <li>
                <Link href="/swiggy-super" className="hover:text-[#02060c]">
                  Swiggy One
                </Link>
              </li>
              <li>
                <Link href="/instamart" className="hover:text-[#02060c]">
                  Swiggy Instamart
                </Link>
              </li>
              <li>
                <Link href="/campus" className="hover:text-[#02060c] font-semibold text-[#ff5200]">
                  Swiggy Campus
                </Link>
              </li>
              <li>
                <Link href="/campus/partner-dashboard" className="hover:text-[#02060c]">
                  Campus Partner Ops
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact us + Legal */}
          <div>
            <h3 className="text-[18px] font-bold text-[#02060c]">Contact us</h3>
            <ul className="mt-4 space-y-3 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              <li>
                <Link href="/support" className="hover:text-[#02060c]">
                  Help &amp; Support
                </Link>
              </li>
              <li>
                <a
                  href="https://partner-with-us.swiggy.com/onboard#/swiggy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#02060c]"
                >
                  Partner With Us
                </a>
              </li>
              <li>
                <a
                  href="https://ride.swiggy.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#02060c]"
                >
                  Ride With Us
                </a>
              </li>
            </ul>

            <h3 className="mt-10 text-[18px] font-bold text-[#02060c]">Legal</h3>
            <ul className="mt-4 space-y-3 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              <li>
                <Link href="/terms-and-conditions" className="hover:text-[#02060c]">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/cookie-policy" className="hover:text-[#02060c]">
                  Cookie Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#02060c]">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Available in */}
          <div className="relative">
            <h3 className="text-[18px] font-bold text-[#02060c]">Available in:</h3>
            <ul className="mt-4 space-y-3 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              {["Bangalore", "Gurgaon", "Hyderabad", "Delhi", "Mumbai", "Pune"].map((city) => (
                <li key={city}>
                  <Link href={`/city/${city.toLowerCase()}`} className="hover:text-[#02060c]">
                    {city}
                  </Link>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setCitiesOpen((v) => !v)}
              className="mt-4 inline-flex items-center gap-4 rounded-lg border border-[rgba(2,6,12,0.15)] bg-transparent px-3 py-1.5 text-[14px] font-medium text-[rgba(2,6,12,0.6)] hover:border-[rgba(2,6,12,0.35)] cursor-pointer"
            >
              <span>685 cities</span>
              <ChevronDownIcon className={`h-3 w-3 transition-transform ${citiesOpen ? "rotate-180" : ""}`} />
            </button>

            {citiesOpen && (
              <div className="mt-2 max-h-56 w-52 overflow-y-auto rounded-xl border border-[rgba(2,6,12,0.12)] bg-white p-2 shadow-lg">
                {ALL_CITIES.map((city) => (
                  <Link
                    key={city.slug}
                    href={`/city/${city.slug}`}
                    onClick={() => setCitiesOpen(false)}
                    className="block rounded-md px-3 py-1.5 text-[13px] font-medium text-[#02060c] hover:bg-[#f0f0f5]"
                  >
                    {city.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Life at Swiggy + Social Links */}
          <div>
            <h3 className="text-[18px] font-bold text-[#02060c]">Life at Swiggy</h3>
            <ul className="mt-4 space-y-3 text-[15px] font-medium text-[rgba(2,6,12,0.6)]">
              <li>
                <a
                  href="https://blog.swiggy.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#02060c]"
                >
                  Explore With Swiggy
                </a>
              </li>
              <li>
                <a
                  href="https://blog.swiggy.com/category/swiggy-restaurant-awards/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#02060c]"
                >
                  Swiggy News
                </a>
              </li>
              <li>
                <a
                  href="https://blog.swiggy.com/category/snackables/campaigns/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#02060c]"
                >
                  Snackables
                </a>
              </li>
            </ul>

            <h3 className="mt-10 text-[18px] font-bold text-[#02060c]">Social Links</h3>
            <div className="mt-4 flex items-center gap-4">
              <a
                href="https://www.linkedin.com/company/swiggy-in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="opacity-80 hover:opacity-100"
              >
                <img src={SWIGGY_ASSETS.socials.linkedin} alt="Linkedin" className="h-[18px] w-[18px]" />
              </a>
              <a
                href="https://www.instagram.com/swiggyindia/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="opacity-80 hover:opacity-100"
              >
                <img src={SWIGGY_ASSETS.socials.instagram} alt="Instagram" className="h-[18px] w-[18px]" />
              </a>
              <a
                href="https://www.facebook.com/swiggy.in/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="opacity-80 hover:opacity-100"
              >
                <img src={SWIGGY_ASSETS.socials.facebook} alt="Facebook" className="h-[18px] w-[18px]" />
              </a>
              <a
                href="https://in.pinterest.com/swiggyindia/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Pinterest"
                className="opacity-80 hover:opacity-100"
              >
                <img src={SWIGGY_ASSETS.socials.pinterest} alt="Pinterest" className="h-[18px] w-[18px]" />
              </a>
              <a
                href="https://twitter.com/Swiggy?ref_src=twsrc%5Egoogle%7Ctwcamp%5Eserp%7Ctwgr%5Eauthor"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="opacity-80 hover:opacity-100"
              >
                <img src={SWIGGY_ASSETS.socials.twitter} alt="Twitter" className="h-[18px] w-[18px]" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom app download bar */}
        <div className="mt-12 border-t border-[rgba(2,6,12,0.18)] pt-8 flex flex-col items-center justify-center gap-6 md:flex-row">
          <p className="text-center text-[20px] sm:text-[22px] font-bold tracking-tight text-[rgba(2,6,12,0.75)]">
            For better experience, download the Swiggy app now
          </p>
          <div className="flex items-center gap-5">
            <a
              href="https://itunes.apple.com/in/app/id989540920?referrer=utm_source%3Dswiggy%26utm_medium%3Dhomepage"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={SWIGGY_ASSETS.badgeAppStore}
                alt="Download on the App Store"
                className="h-[58px] w-auto"
              />
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=in.swiggy.android&referrer=utm_source%3Dswiggy%26utm_medium%3Dheader"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={SWIGGY_ASSETS.badgeGooglePlay}
                alt="Get it on Google Play"
                className="h-[58px] w-auto"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
