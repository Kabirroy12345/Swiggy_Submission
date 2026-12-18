"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

export interface AuthUser {
  id: string;
  phone: string;
  name: string;
  email: string;
}

interface LoginDrawerProps {
  open: boolean;
  onClose: () => void;
  onAuthSuccess?: (user: AuthUser) => void;
}

export function LoginDrawer({ open, onClose, onAuthSuccess }: LoginDrawerProps) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    if (!otpSent) {
      if (phone.replace(/\D/g, "").length !== 10) {
        setErrorMsg("Please enter a valid 10-digit Indian phone number.");
        return;
      }
      if (mode === "signup" && !name.trim()) {
        setErrorMsg("Please enter your name to create an account.");
        return;
      }
    }
    setLoading(true);

    try {
      if (!otpSent) {
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, mode, name, email }),
        });
        const data = (await res.json()) as { error?: string; demoOtp?: string; message?: string };
        if (!res.ok) {
          setErrorMsg(data.error ?? "Failed to send OTP.");
          return;
        }
        setOtpSent(true);
        setInfoMsg(`${data.message}. Demo OTP: ${data.demoOtp ?? "123456"}`);
        return;
      }

      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp }),
      });
      const data = (await res.json()) as { error?: string; user?: AuthUser };
      if (!res.ok || !data.user) {
        setErrorMsg(data.error ?? "OTP verification failed.");
        return;
      }

      setInfoMsg(`Welcome, ${data.user.name}!`);
      onAuthSuccess?.(data.user);
      setTimeout(() => {
        setOtpSent(false);
        setOtp("");
        setErrorMsg(null);
        setInfoMsg(null);
        onClose();
      }, 600);
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "login" ? "Login" : "Sign up"}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        className="relative h-full w-full max-w-[560px] bg-white px-10 py-8 shadow-2xl overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close login drawer"
          className="mb-6 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#3d4152] hover:bg-[#f0f0f5] transition-colors cursor-pointer"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 className="text-[30px] font-semibold leading-tight text-[#02060c]">
              {mode === "login" ? "Login" : "Sign up"}
            </h2>
            <p className="mt-1.5 text-[14px] font-medium text-[#02060c]">
              or{" "}
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "signup" : "login");
                  setOtpSent(false);
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-semibold text-[#ff5200] hover:underline cursor-pointer"
              >
                {mode === "login" ? "create an account" : "login to your account"}
              </button>
            </p>
            <div className="mt-5 h-[2px] w-[30px] bg-[#02060c]" />
          </div>

          <div className="flex h-[100px] w-[100px] shrink-0 items-center justify-center rounded-full bg-[#f8f8fa] border border-[#f0f0f5]">
            <img
              src="/sites/swiggy/food/rolls.webp"
              alt="Swiggy Roll"
              className="h-20 w-20 object-contain"
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-8">
          <div className="border border-[#d4d5d9]">
            <div className="flex items-center h-[68px] px-5">
              <span className="shrink-0 whitespace-nowrap pr-3 text-[15px] font-semibold text-[#02060c] border-r border-[#e9e9eb] select-none">
                IN +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                disabled={otpSent}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Phone number"
                className="w-full bg-transparent pl-4 text-[16px] font-medium text-[#02060c] placeholder:text-[#93959f] focus:outline-none disabled:opacity-60"
                required
              />
            </div>

            {mode === "signup" && !otpSent && (
              <>
                <div className="border-t border-[#d4d5d9] px-5 h-[68px] flex items-center">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Name"
                    className="w-full bg-transparent text-[16px] font-medium text-[#02060c] placeholder:text-[#93959f] focus:outline-none"
                    required
                  />
                </div>
                <div className="border-t border-[#d4d5d9] px-5 h-[68px] flex items-center">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="w-full bg-transparent text-[16px] font-medium text-[#02060c] placeholder:text-[#93959f] focus:outline-none"
                  />
                </div>
              </>
            )}

            {otpSent && (
              <div className="border-t border-[#d4d5d9] px-5 h-[68px] flex items-center">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  placeholder="One time password (123456)"
                  autoFocus
                  className="w-full bg-transparent text-[16px] font-medium text-[#02060c] placeholder:text-[#93959f] focus:outline-none"
                  required
                />
              </div>
            )}
          </div>

          {errorMsg && (
            <p className="mt-3 text-[13px] font-semibold text-[#e43b4f]">{errorMsg}</p>
          )}
          {infoMsg && (
            <p className="mt-3 text-[13px] font-semibold text-[#1ba672]">{infoMsg}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-5 h-[50px] w-full bg-[#ff5200] text-[15px] font-bold uppercase tracking-wide text-white hover:bg-[#e64a00] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Please wait..." : otpSent ? "Verify OTP" : mode === "login" ? "LOGIN" : "CONTINUE"}
          </button>

          <p className="mt-2.5 text-[12px] font-medium leading-relaxed text-[#686b78]">
            By clicking on {mode === "login" ? "Login" : "Continue"}, I accept the{" "}
            <Link href="/terms-and-conditions" onClick={onClose} className="font-semibold text-[#02060c] hover:underline">
              Terms &amp; Conditions
            </Link>{" "}
            &amp;{" "}
            <Link href="/privacy-policy" onClick={onClose} className="font-semibold text-[#02060c] hover:underline">
              Privacy Policy
            </Link>
          </p>
        </form>

        <div className="my-7 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#e9e9eb]" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#93959f]">
            or connect live account
          </span>
          <div className="h-px flex-1 bg-[#e9e9eb]" />
        </div>

        <div className="rounded-xl border border-[#e9e9eb] bg-[#f8f8fa] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[14px] font-bold text-[#02060c]">
                Sign in with Swiggy (Live MCP)
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#686b78]">
                Verify your registered mobile number and OTP on Swiggy&apos;s official OAuth page to unlock live addresses, restaurants, and menus.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-[#eaf8f2] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#1ba672]">
              OAuth 2.1
            </span>
          </div>
          <a
            href="/api/campus/mcp/oauth/start"
            className="mt-3.5 flex h-[46px] w-full items-center justify-center rounded-lg border border-[#1ba672] bg-white text-[13px] font-bold text-[#1ba672] hover:bg-[#eaf8f2] transition-colors"
          >
            Continue with Swiggy Mobile OTP →
          </a>
        </div>
      </div>
    </div>
  );
}
