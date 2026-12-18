"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CAMPUS_COLLEGES,
  CAMPUS_MEALS,
  CampusMeal,
  computeAllInclusivePrice,
} from "@/data/campus";
import { SubpageHeader } from "@/components/sites/swiggy/SubpageHeader";
import { SwiggyFooter } from "@/components/sites/swiggy/SwiggyFooter";
import {
  FoodTypeIcon,
  LocationPinIcon,
  SearchIcon,
  StarRatingIcon,
} from "@/components/sites/swiggy/SwiggyIcons";

type CampusMode = "all" | "budget-150" | "mess-off" | "breakfast" | "exam-night";
type DietFilter = "all" | "veg" | "jain";

interface CampusProfileDto {
  collegeId: string;
  collegeName: string;
  hostel: string;
  gateId: string;
  gateLabel: string;
  monthlyBudget: number;
  monthlySpent: number;
  rewardPoints: number;
  rewardStreak: number;
}

interface MealWindowDto {
  id: string;
  label: string;
  time: string;
  cutoff: string;
  cutoffMinutesLeft: number;
  maxWaitMins?: number;
  dropPoint: string;
  participants: number;
  baseDeliveryFee: number;
  pooledDeliveryFee: number;
  locked: boolean;
  joined: boolean;
}

interface VerifiedReviewDto {
  id: string;
  mealName: string;
  rating: number;
  portionVerdict?: string;
  comment: string;
  photoAttached?: boolean;
}

interface SurplusMealDto {
  id: string;
  restaurant: string;
  mealName: string;
  originalPrice: number;
  campusPrice: number;
  discountPct: number;
  portionsLeft: number;
  windowSlot: string;
}

interface LiveRestaurantDto {
  id: string;
  name: string;
  areaName?: string;
  avgRating?: number | string;
  costForTwo?: string;
  cuisines?: string[];
  imageUrl?: string;
  cloudinaryImageId?: string;
  slaString?: string;
  deliveryTime?: string;
}

interface LiveDishDto {
  id: string;
  name: string;
  price: number;
  inStock?: number;
  isVeg?: boolean;
  description?: string;
  imageUrl?: string;
}

const NL_STOP_WORDS = new Set([
  "a", "an", "the", "for", "my", "me", "i", "want", "need", "something", "good",
  "before", "after", "during", "session", "meal", "food", "eat", "order", "dish",
  "under", "below", "less", "than", "rs", "inr", "rupees", "budget", "cheap",
  "filling", "heavy", "high", "protein", "quick", "fast", "study", "exam", "late",
  "night", "midnight", "dinner", "evening", "breakfast", "morning", "lunch", "mess",
  "off", "veg", "vegetarian", "jain", "no", "without", "free", "dairy", "gluten",
  "nuts", "nut", "soy", "please", "with", "and", "or", "in", "on", "to", "at",
]);

interface ParsedMealIntent {
  maxBudget: number | null;
  diet: DietFilter | null;
  modes: CampusMeal["modes"][number][];
  wantsFilling: boolean;
  excludedAllergens: string[];
  keywords: string[];
  hasIntent: boolean;
}

function parseMealIntent(raw: string): ParsedMealIntent {
  const q = raw.trim().toLowerCase();
  if (!q) {
    return {
      maxBudget: null,
      diet: null,
      modes: [],
      wantsFilling: false,
      excludedAllergens: [],
      keywords: [],
      hasIntent: false,
    };
  }

  let maxBudget: number | null = null;
  const budgetMatch =
    q.match(/(?:under|below|<=|max|within)\s*₹?\s*(\d{2,4})/) ?? q.match(/₹\s*(\d{2,4})/);
  if (budgetMatch) {
    maxBudget = Number(budgetMatch[1]);
  } else if (/\bcheap\b|\bbudget\b/.test(q)) {
    maxBudget = 150;
  }

  let diet: DietFilter | null = null;
  if (/\bjain\b/.test(q)) diet = "jain";
  else if (/\bveg\b|\bvegetarian\b/.test(q) && !/\bnon[\s-]?veg\b/.test(q)) diet = "veg";

  const modes: CampusMeal["modes"][number][] = [];
  if (/\bbreakfast\b|\bmorning\b/.test(q)) modes.push("breakfast");
  if (/\bstudy\b|\bexam\b|\blate\b|\bnight\b|\bmidnight\b/.test(q)) modes.push("exam-night");
  if (/\bdinner\b|\bevening\b|\bmess\b/.test(q)) modes.push("mess-off");

  const wantsFilling = /\bfilling\b|\bheavy\b|\bprotein\b|\bhungry\b/.test(q);

  const excludedAllergens: string[] = [];
  if (/(?:no|without)\s+dairy|dairy[\s-]?free/.test(q)) excludedAllergens.push("dairy");
  if (/(?:no|without)\s+gluten|gluten[\s-]?free/.test(q)) excludedAllergens.push("gluten");
  if (/(?:no|without)\s+nuts?|nut[\s-]?free/.test(q)) excludedAllergens.push("nuts");
  if (/(?:no|without)\s+soy|soy[\s-]?free/.test(q)) excludedAllergens.push("soy");

  const tokens = q
    .replace(/₹/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t) && !NL_STOP_WORDS.has(t));

  const hasIntent =
    maxBudget !== null ||
    diet !== null ||
    modes.length > 0 ||
    wantsFilling ||
    excludedAllergens.length > 0;

  return { maxBudget, diet, modes, wantsFilling, excludedAllergens, keywords: tokens, hasIntent };
}

function formatCountdown(baseMinutes: number, elapsedSeconds: number): string {
  const totalSec = Math.max(0, baseMinutes * 60 - elapsedSeconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${String(secs).padStart(2, "0")}s left`;
}

const FALLBACK_LIVE_THUMBS = [
  "/sites/swiggy/food/biryani.webp",
  "/sites/swiggy/food/north-indian.webp",
  "/sites/swiggy/food/rolls.webp",
  "/sites/swiggy/food/dosa.webp",
  "/sites/swiggy/food/pizzas.webp",
  "/sites/swiggy/food/burgers.webp",
  "/sites/swiggy/food/momos.webp",
  "/sites/swiggy/food/paratha.webp",
];

function CampusPageInner() {
  const searchParams = useSearchParams();
  const [collegeId, setCollegeId] = useState("manit-bhopal");
  const [hostel, setHostel] = useState("Hostel 4");
  const [gateId, setGateId] = useState("hostel-4-gate");
  const [useBatchDrop, setUseBatchDrop] = useState(true);
  const [lateNightSafety, setLateNightSafety] = useState("Staffed Main Gate");
  const [mode, setMode] = useState<CampusMode>("all");
  const [diet, setDiet] = useState<DietFilter>("all");
  const [budgetTarget, setBudgetTarget] = useState<number | null>(null);
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [monthlyBudget, setMonthlyBudget] = useState(3000);
  const [monthlySpent, setMonthlySpent] = useState(1840);
  const [rewardPoints, setRewardPoints] = useState(140);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [windows, setWindows] = useState<MealWindowDto[]>([]);
  const [windowsLoaded, setWindowsLoaded] = useState(false);
  const [selectedWindowId, setSelectedWindowId] = useState("mw-evening");
  const [reviews, setReviews] = useState<VerifiedReviewDto[]>([]);
  const [surplusMeals, setSurplusMeals] = useState<SurplusMealDto[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const [swiggyLinked, setSwiggyLinked] = useState(false);
  const [mcpToolCount, setMcpToolCount] = useState(0);
  const [mcpBanner, setMcpBanner] = useState<{ type: "error" | "success"; text: string } | null>(
    () => {
      const err = searchParams.get("mcp_error");
      const connected = searchParams.get("mcp");
      if (err) {
        return {
          type: "error",
          text: `Swiggy MCP connection failed: ${err}. Staying in Illustrative Demo Mode.`,
        };
      }
      if (connected === "connected") {
        return {
          type: "success",
          text: "Swiggy Food MCP connected! Live addresses, restaurants, and menus are now active.",
        };
      }
      return null;
    }
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [liveAddresses, setLiveAddresses] = useState<
    { id: string; addressCategory?: string; addressLine?: string }[]
  >([]);
  const [selectedLiveAddressId, setSelectedLiveAddressId] = useState("");
  const [liveRestaurants, setLiveRestaurants] = useState<LiveRestaurantDto[]>([]);
  const [liveMenuRestaurant, setLiveMenuRestaurant] = useState<{
    id: string;
    name: string;
    areaName?: string;
    avgRating?: number | string;
    costForTwo?: string;
  } | null>(null);
  const [liveMenuDishes, setLiveMenuDishes] = useState<LiveDishDto[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);

  const [orderConfirmed, setOrderConfirmed] = useState<{ id: string; pickupCode: string } | null>(
    null
  );
  const [placing, setPlacing] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const college = useMemo(
    () => CAMPUS_COLLEGES.find((c) => c.id === collegeId) ?? CAMPUS_COLLEGES[0],
    [collegeId]
  );

  const gateOptions = useMemo(
    () => [
      ...college.gates,
      {
        id: "nearby-landmark",
        label: "Nearby Landmark (PG / Day Scholar)",
        etaOffsetMins: 5,
        note: "Landmark handoff",
      },
    ],
    [college]
  );

  const gate = useMemo(
    () => gateOptions.find((g) => g.id === gateId) ?? gateOptions[0],
    [gateOptions, gateId]
  );

  const activeWindow = useMemo(
    () => windows.find((w) => w.id === selectedWindowId) ?? windows[0],
    [windows, selectedWindowId]
  );

  const searchLiveRestaurants = useCallback(async (addressId: string, query: string) => {
    if (!addressId) return;
    setLiveLoading(true);
    setLiveMenuRestaurant(null);
    setLiveMenuDishes([]);
    try {
      const res = await fetch("/api/campus/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          server: "food",
          tool: "search_restaurants",
          arguments: { addressId, query: query.trim() || "thali" },
        }),
      });
      const restRes = (await res.json()) as {
        live?: boolean;
        error?: string;
        data?: { restaurants?: LiveRestaurantDto[] };
      };
      if (restRes.live) {
        setLiveRestaurants((restRes.data?.restaurants ?? []).slice(0, 8));
      } else if (restRes.error) {
        setActionError(restRes.error);
      }
    } catch {
      setActionError("Could not load live Swiggy restaurants. Please retry.");
    } finally {
      setLiveLoading(false);
    }
  }, []);

  const fetchLiveMenu = async (rest: LiveRestaurantDto) => {
    if (!selectedLiveAddressId) return;
    setLiveLoading(true);
    setActionError(null);
    try {
      const res = await fetch("/api/campus/mcp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          server: "food",
          tool: "get_restaurant_menu",
          arguments: { addressId: selectedLiveAddressId, restaurantId: rest.id },
        }),
      });
      const menuRes = (await res.json()) as {
        live?: boolean;
        error?: string;
        data?: {
          categories?: {
            items?: LiveDishDto[];
            subcategories?: { items?: LiveDishDto[] }[];
          }[];
        };
      };
      if (menuRes.live) {
        const items = (menuRes.data?.categories ?? []).flatMap((c) => [
          ...(c.items ?? []),
          ...(c.subcategories ?? []).flatMap((s) => s.items ?? []),
        ]);
        setLiveMenuRestaurant({
          id: rest.id,
          name: rest.name,
          areaName: rest.areaName,
          avgRating: rest.avgRating,
          costForTwo: rest.costForTwo,
        });
        setLiveMenuDishes(items.slice(0, 12));
      } else if (menuRes.error) {
        setActionError(menuRes.error);
      }
    } catch {
      setActionError("Could not load live restaurant menu. Please retry.");
    } finally {
      setLiveLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/campus/profile", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { profile?: CampusProfileDto }) => {
        if (!d.profile) return;
        setCollegeId(d.profile.collegeId);
        setHostel(d.profile.hostel);
        setGateId(d.profile.gateId);
        setMonthlyBudget(d.profile.monthlyBudget);
        setMonthlySpent(d.profile.monthlySpent);
        setRewardPoints(d.profile.rewardPoints ?? 140);
      })
      .catch(() => {});

    fetch("/api/campus/windows", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { windows?: MealWindowDto[] }) => {
        if (d.windows) setWindows(d.windows);
      })
      .catch(() => {})
      .finally(() => setWindowsLoaded(true));

    fetch("/api/campus/reviews", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { reviews?: VerifiedReviewDto[] }) => {
        if (d.reviews) setReviews(d.reviews);
      })
      .catch(() => {});

    fetch("/api/campus/surplus", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { surplusMeals?: SurplusMealDto[] }) => {
        if (d.surplusMeals) setSurplusMeals(d.surplusMeals);
      })
      .catch(() => {});

    fetch("/api/cart", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { items?: { id: string; source: string; quantity: number }[] }) => {
        const map: Record<string, number> = {};
        for (const item of d.items ?? []) {
          if (item.source === "campus") map[item.id] = item.quantity;
        }
        setCart(map);
      })
      .catch(() => {});

    fetch("/api/campus/mcp", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { connected?: boolean; state?: string; discoveredTools?: string[] }) => {
        if (d.connected && d.state === "live") {
          setSwiggyLinked(true);
          setMcpToolCount(d.discoveredTools?.length ?? 0);
          fetch("/api/campus/mcp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ server: "food", tool: "get_addresses", arguments: {} }),
          })
            .then((r) => r.json())
            .then(
              (addrRes: {
                live?: boolean;
                data?: { addresses?: { id: string; addressCategory?: string; addressLine?: string }[] };
              }) => {
                const list = addrRes.data?.addresses ?? [];
                if (addrRes.live && list.length > 0) {
                  setLiveAddresses(list);
                  setSelectedLiveAddressId(list[0].id);
                  searchLiveRestaurants(list[0].id, "thali");
                }
              }
            )
            .catch(() => {});
        }
      })
      .catch(() => {});
  }, [searchLiveRestaurants]);

  const saveProfile = async (patch: Partial<CampusProfileDto>) => {
    setActionError(null);
    try {
      const res = await fetch("/api/campus/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Profile save failed");
      const data = (await res.json()) as { profile?: CampusProfileDto };
      if (data.profile) {
        setMonthlySpent(data.profile.monthlySpent);
        setRewardPoints(data.profile.rewardPoints);
      }
    } catch {
      setActionError("Could not save campus preferences. Please try again.");
    }
  };

  const handleCollegeChange = async (nextId: string) => {
    const nextCol = CAMPUS_COLLEGES.find((c) => c.id === nextId) ?? CAMPUS_COLLEGES[0];
    setCollegeId(nextId);
    setHostel(nextCol.hostels[0]);
    setGateId(nextCol.gates[0].id);
    await saveProfile({
      collegeId: nextCol.id,
      collegeName: nextCol.name,
      hostel: nextCol.hostels[0],
      gateId: nextCol.gates[0].id,
      gateLabel: nextCol.gates[0].label,
    });
  };

  const handleJoinWindow = async (windowId: string) => {
    setSelectedWindowId(windowId);
    setUseBatchDrop(true);
    setActionError(null);
    try {
      const res = await fetch("/api/campus/windows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ windowId }),
      });
      if (!res.ok) throw new Error("Join failed");
      const data = (await res.json()) as { windows?: MealWindowDto[] };
      if (data.windows) setWindows(data.windows);
    } catch {
      setActionError("Could not update meal window participation. Please retry.");
    }
  };

  const handleDemoAction = async (action: "simulate-fill" | "lock-window" | "reset-demo") => {
    setDemoBusy(true);
    setActionError(null);
    try {
      const res = await fetch("/api/campus/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, windowId: selectedWindowId }),
      });
      if (!res.ok) throw new Error("Demo action failed");
      const data = (await res.json()) as { windows?: MealWindowDto[] };
      if (data.windows) setWindows(data.windows);
      if (action === "reset-demo") {
        setCart({});
        setOrderConfirmed(null);
        setElapsedSeconds(0);
        const prof = await fetch("/api/campus/profile", { cache: "no-store" }).then((r) => r.json());
        if (prof.profile) {
          setCollegeId(prof.profile.collegeId);
          setHostel(prof.profile.hostel);
          setGateId(prof.profile.gateId);
          setMonthlySpent(prof.profile.monthlySpent);
          setRewardPoints(prof.profile.rewardPoints);
        }
      }
    } catch {
      setActionError("Could not run demo simulation. Please retry.");
    } finally {
      setDemoBusy(false);
    }
  };

  const handleDisconnectSwiggy = async () => {
    await fetch("/api/campus/mcp/oauth/logout", { method: "POST" });
    setSwiggyLinked(false);
    setMcpToolCount(0);
    setLiveAddresses([]);
    setLiveRestaurants([]);
    setLiveMenuRestaurant(null);
    setLiveMenuDishes([]);
  };

  const activeDeliveryFee = useBatchDrop && activeWindow ? activeWindow.pooledDeliveryFee : 30;

  const allInForMeal = useCallback(
    (meal: CampusMeal) => {
      const base = computeAllInclusivePrice(meal, useBatchDrop);
      if (!useBatchDrop) return base;
      return Math.max(0, meal.basePrice + meal.taxesAndFees + activeDeliveryFee - meal.couponSavings);
    },
    [useBatchDrop, activeDeliveryFee]
  );

  const parsedIntent = useMemo(() => parseMealIntent(searchQuery), [searchQuery]);

  const visibleMealsWithReasons = useMemo(() => {
    const activeAllergens = Array.from(
      new Set([...excludedAllergens, ...parsedIntent.excludedAllergens])
    );

    return CAMPUS_MEALS.map((m) => {
      const allIn = allInForMeal(m);
      const reasons: string[] = [];

      if (mode !== "all" && !m.modes.includes(mode)) return null;
      if (diet === "veg" && !m.veg) return null;
      if (diet === "jain" && !m.jainFriendly) return null;
      if (budgetTarget !== null && allIn > budgetTarget) return null;

      if (activeAllergens.length > 0 && m.allergens?.length) {
        const lowerAllergens = m.allergens.map((a) => a.toLowerCase());
        const hitsExcluded = activeAllergens.some((ex) =>
          lowerAllergens.some((a) => a.includes(ex))
        );
        if (hitsExcluded) return null;
      }

      if (parsedIntent.maxBudget !== null) {
        if (allIn > parsedIntent.maxBudget) return null;
        reasons.push(`Fits ≤₹${parsedIntent.maxBudget} all-in`);
      }
      if (parsedIntent.diet === "veg" && !m.veg) return null;
      if (parsedIntent.diet === "jain" && !m.jainFriendly) return null;
      if (parsedIntent.diet) reasons.push(parsedIntent.diet === "jain" ? "Jain-friendly" : "Pure Veg");

      if (parsedIntent.modes.length > 0) {
        const matchesMode = parsedIntent.modes.some((pm) => m.modes.includes(pm));
        if (!matchesMode) return null;
        if (parsedIntent.modes.includes("exam-night")) reasons.push("Study / Late-Night window");
        else if (parsedIntent.modes.includes("breakfast")) reasons.push("Breakfast ready");
        else if (parsedIntent.modes.includes("mess-off")) reasons.push("Mess-Off dinner pick");
      }

      if (parsedIntent.wantsFilling) {
        if (m.portionEnoughCount < 35) return null;
        reasons.push(`Filling (${m.portionEnoughCount} students)`);
      }

      if (parsedIntent.keywords.length > 0) {
        const haystack = `${m.name} ${m.restaurant} ${m.cuisine} ${m.portionSize}`.toLowerCase();
        const matchesAllKeywords = parsedIntent.keywords.every((kw) => haystack.includes(kw));
        if (!matchesAllKeywords) return null;
        reasons.push(`Matches "${parsedIntent.keywords.join(" ")}"`);
      }

      if (activeAllergens.length > 0) {
        reasons.push(`No ${activeAllergens.join("/")}`);
      }

      return { meal: m, allIn, reasons };
    }).filter((x): x is { meal: CampusMeal; allIn: number; reasons: string[] } => x !== null);
  }, [mode, diet, budgetTarget, excludedAllergens, parsedIntent, allInForMeal]);

  const updateCart = async (
    id: string,
    name: string,
    price: number,
    image: string,
    delta: number
  ) => {
    setOrderConfirmed(null);
    setActionError(null);
    setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + delta) }));
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: { id, source: "campus", name, price, image },
          delta,
        }),
      });
      if (!res.ok) throw new Error("Cart update failed");
    } catch {
      setActionError("Could not update your cart. Please retry.");
    }
  };

  const handleCheckout = async () => {
    setPlacing(true);
    setActionError(null);
    try {
      const slotLabel =
        useBatchDrop && activeWindow
          ? `${activeWindow.time} ${activeWindow.label}`
          : "Instant Gate Delivery";
      const gateText =
        selectedWindowId === "mw-latenight"
          ? `${college.name} • ${gate.label} (${lateNightSafety})`
          : `${college.name} • ${gate.label}`;
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "campus",
          campusGate: gateText,
          deliverySlot: slotLabel,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        order?: { id: string; totalAmount: number; pickupCode?: string };
      };
      if (!res.ok || !data.order) {
        setActionError(data.error ?? "Could not place order. Please try again.");
        return;
      }
      setCart({});
      setOrderConfirmed({
        id: data.order.id,
        pickupCode: data.order.pickupCode ?? "SWG-1042",
      });
      setMonthlySpent((s) => s + data.order!.totalAmount);
      setRewardPoints((p) => p + 15);
    } catch {
      setActionError("Network error while placing order. Please retry.");
    } finally {
      setPlacing(false);
    }
  };

  const toggleAllergen = (a: string) => {
    setExcludedAllergens((prev) =>
      prev.includes(a) ? prev.filter((item) => item !== a) : [...prev, a]
    );
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const spendPct = Math.min(100, Math.round((monthlySpent / monthlyBudget) * 100));

  return (
    <div className="min-h-screen flex flex-col bg-white text-[rgba(2,6,12,0.92)]">
      <SubpageHeader locationLabel={`${college.name} · ${gate.label}`} />

      {/* SWIGGY HERO */}
      <section className="bg-[#ff5200] text-white">
        <div className="mx-auto max-w-[1120px] px-6 pt-9 pb-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold tracking-tight text-white">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      swiggyLinked ? "bg-[#6ef0b4]" : "bg-white/90"
                    }`}
                  />
                  {swiggyLinked
                    ? `Live Swiggy MCP · ${mcpToolCount || 20} tools`
                    : "Illustrative Demo Data"}
                </span>
              </div>
              <h1 className="text-[32px] sm:text-[40px] font-bold leading-[1.15] tracking-[-0.5px]">
                Eat smarter on campus.
              </h1>
              <p className="mt-2 text-[15px] font-medium text-white/90">
                Pool hostel deliveries, see upfront all-in prices, and split group orders cleanly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href={`/campus/group?window=${selectedWindowId}`}
                className="rounded-[12px] bg-black px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1a1a1a] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Group Order &amp; Split
              </Link>
              <Link
                href="/campus/partner-dashboard"
                className="rounded-[12px] bg-white/15 px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-white/25 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Partner &amp; Rider Ops
              </Link>
              {swiggyLinked ? (
                <button
                  type="button"
                  onClick={handleDisconnectSwiggy}
                  className="inline-flex items-center gap-1.5 rounded-[12px] bg-white px-4 py-2.5 text-[14px] font-semibold text-[#0f8a65] hover:bg-white/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Swiggy Linked ✓
                </button>
              ) : (
                <a
                  href="/api/campus/mcp/oauth/start"
                  className="rounded-[12px] border border-white/85 px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Link Swiggy Account
                </a>
              )}
            </div>
          </div>

          {/* Swiggy-Style White Location Bar */}
          <div className="mt-7 grid grid-cols-1 gap-3 rounded-[16px] bg-white p-4 text-[#02060c] shadow-[0_8px_24px_rgba(2,6,12,0.12)] md:grid-cols-3 md:gap-0 md:divide-x md:divide-[rgba(2,6,12,0.08)]">
            <div className="md:pr-4">
              <label
                htmlFor="campus-college-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[rgba(2,6,12,0.5)]"
              >
                College
              </label>
              <select
                id="campus-college-select"
                value={collegeId}
                onChange={(e) => handleCollegeChange(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[rgba(2,6,12,0.12)] bg-white px-3 py-2 text-[14px] font-semibold text-[#02060c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200]"
              >
                {CAMPUS_COLLEGES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:px-4">
              <label
                htmlFor="campus-hostel-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[rgba(2,6,12,0.5)]"
              >
                Hostel / PG
              </label>
              <select
                id="campus-hostel-select"
                value={hostel}
                onChange={(e) => {
                  setHostel(e.target.value);
                  saveProfile({ hostel: e.target.value });
                }}
                className="mt-1 w-full rounded-lg border border-[rgba(2,6,12,0.12)] bg-white px-3 py-2 text-[14px] font-semibold text-[#02060c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200]"
              >
                {college.hostels.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
                <option value="Off-Campus PG / Day Scholar">Off-Campus PG / Day Scholar</option>
              </select>
            </div>

            <div className="md:pl-4">
              <label
                htmlFor="campus-gate-select"
                className="block text-[11px] font-semibold uppercase tracking-wider text-[rgba(2,6,12,0.5)]"
              >
                Drop Gate
              </label>
              <select
                id="campus-gate-select"
                value={gateId}
                onChange={(e) => {
                  const g = gateOptions.find((x) => x.id === e.target.value) ?? gateOptions[0];
                  setGateId(g.id);
                  saveProfile({ gateId: g.id, gateLabel: g.label });
                }}
                className="mt-1 w-full rounded-lg border border-[rgba(2,6,12,0.12)] bg-white px-3 py-2 text-[14px] font-semibold text-[#02060c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200]"
              >
                {gateOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 flex items-center gap-1 text-[12px] font-medium text-[#1ba672]">
                <LocationPinIcon className="h-3.5 w-3.5" />
                <span>Est. arrival {18 + gate.etaOffsetMins}–{25 + gate.etaOffsetMins} mins</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1120px] flex-1 px-6 py-10 space-y-12">
        {mcpBanner && (
          <div
            role="alert"
            className={`flex flex-wrap items-center justify-between gap-3 rounded-[14px] border px-5 py-3.5 text-[14px] font-medium ${
              mcpBanner.type === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-[#1ba672]/40 bg-[#eafde8] text-[#0f8a65]"
            }`}
          >
            <span>{mcpBanner.text}</span>
            <button
              type="button"
              onClick={() => setMcpBanner(null)}
              className="text-[12px] font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {actionError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-red-200 bg-red-50 px-5 py-3.5 text-[14px] font-medium text-red-800"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-[12px] font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {orderConfirmed && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[#1ba672]/50 bg-[#eafde8] px-6 py-4 text-[#0f8a65]">
            <div>
              <p className="text-[15px] font-bold">
                Order #{orderConfirmed.id} confirmed for {gate.label}
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-[#0f8a65]/90">
                Gate Pickup Code: <strong className="font-mono font-bold">{orderConfirmed.pickupCode}</strong> • +15 Student Rewards pts earned
              </p>
            </div>
            <Link
              href="/orders"
              className="rounded-[10px] bg-[#1ba672] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#159062] transition-colors"
            >
              Track Order →
            </Link>
          </div>
        )}

        {/* LIVE SWIGGY RESTAURANTS — Shown prominently right after Campus Swiggy login */}
        {swiggyLinked && (
          <section className="space-y-6 pb-8 border-b border-[rgba(2,6,12,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eafde8] px-2.5 py-0.5 text-[11px] font-semibold text-[#0f8a65]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1ba672]" />
                    Live Swiggy Account
                  </span>
                </div>
                <h2 className="mt-1 text-[22px] sm:text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
                  Top restaurants near your saved address
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label htmlFor="live-address-select" className="sr-only">
                  Saved Swiggy Address
                </label>
                <select
                  id="live-address-select"
                  value={selectedLiveAddressId}
                  onChange={(e) => {
                    setSelectedLiveAddressId(e.target.value);
                    searchLiveRestaurants(e.target.value, searchQuery || "thali");
                  }}
                  className="h-10 max-w-[300px] rounded-[12px] border border-[rgba(2,6,12,0.14)] bg-white px-3 text-[13px] font-medium text-[#02060c]"
                >
                  {liveAddresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.addressCategory ?? "Saved"} — {a.addressLine?.slice(0, 48)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={liveLoading}
                  onClick={() => searchLiveRestaurants(selectedLiveAddressId, searchQuery || "thali")}
                  className="h-10 rounded-[12px] bg-[#ff5200] px-4 text-[13px] font-semibold text-white hover:bg-[#e64a00] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {liveLoading ? "Loading..." : "Refresh"}
                </button>
              </div>
            </div>

            {liveRestaurants.length > 0 && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {liveRestaurants.map((lr, idx) => {
                  const thumbSrc =
                    lr.imageUrl ||
                    (lr.cloudinaryImageId
                      ? `https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto,w_660/${lr.cloudinaryImageId}`
                      : FALLBACK_LIVE_THUMBS[idx % FALLBACK_LIVE_THUMBS.length]);
                  const isActiveRest = liveMenuRestaurant?.id === lr.id;

                  return (
                    <button
                      key={lr.id}
                      type="button"
                      onClick={() => fetchLiveMenu(lr)}
                      className={`group flex flex-col text-left transition-transform duration-200 hover:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200] rounded-[16px] ${
                        isActiveRest ? "ring-2 ring-[#ff5200] ring-offset-2" : ""
                      }`}
                    >
                      <div className="relative h-[168px] w-full overflow-hidden rounded-[16px] bg-[#f4f4f5]">
                        <img
                          src={thumbSrc}
                          alt={lr.name}
                          className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${
                            lr.imageUrl || lr.cloudinaryImageId
                              ? "object-cover"
                              : "object-contain p-5"
                          }`}
                        />
                        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
                        <span className="absolute bottom-2.5 left-3 text-[15px] font-extrabold tracking-tight text-white">
                          {lr.costForTwo || "LIVE MENU"}
                        </span>
                      </div>
                      <div className="mt-2.5 px-1">
                        <h3 className="truncate text-[17px] font-bold leading-snug text-[rgba(2,6,12,0.92)]">
                          {lr.name}
                        </h3>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[14px] font-semibold text-[rgba(2,6,12,0.85)]">
                          <StarRatingIcon className="h-4 w-4 shrink-0" />
                          <span>{lr.avgRating ?? "4.2"}</span>
                          <span>•</span>
                          <span>{lr.slaString || lr.deliveryTime || "25–30 mins"}</span>
                        </div>
                        {lr.cuisines && lr.cuisines.length > 0 && (
                          <p className="mt-0.5 truncate text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                            {lr.cuisines.join(", ")}
                          </p>
                        )}
                        <p className="truncate text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                          {lr.areaName || "Nearby"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Swiggy-Authentic Live Restaurant Menu Sheet */}
            {liveMenuRestaurant && liveMenuDishes.length > 0 && (
              <div className="rounded-[20px] border border-[rgba(2,6,12,0.1)] bg-white p-6 shadow-[0_8px_28px_rgba(2,6,12,0.06)]">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[rgba(2,6,12,0.08)]">
                  <div>
                    <h3 className="text-[20px] font-bold tracking-[-0.3px] text-[#02060c]">
                      {liveMenuRestaurant.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-2 text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#02060c]">
                        <StarRatingIcon className="h-3.5 w-3.5" />
                        {liveMenuRestaurant.avgRating ?? "4.2"}
                      </span>
                      {liveMenuRestaurant.costForTwo && <span>• {liveMenuRestaurant.costForTwo}</span>}
                      {liveMenuRestaurant.areaName && <span>• {liveMenuRestaurant.areaName}</span>}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLiveMenuRestaurant(null)}
                    className="rounded-full border border-[rgba(2,6,12,0.14)] px-3.5 py-1.5 text-[13px] font-semibold text-[rgba(2,6,12,0.75)] hover:bg-[#f4f4f5] cursor-pointer"
                  >
                    Close Menu
                  </button>
                </div>

                <div className="divide-y divide-[rgba(2,6,12,0.08)]">
                  {liveMenuDishes.map((dish) => {
                    const liveItemId = `mcp-${dish.id}`;
                    const qty = cart[liveItemId] ?? 0;
                    const dishAllIn = Math.max(20, Math.round(dish.price + activeDeliveryFee));
                    return (
                      <div
                        key={dish.id}
                        className="flex items-start justify-between gap-6 py-5"
                      >
                        <div className="min-w-0 flex-1">
                          <FoodTypeIcon veg={dish.isVeg !== false} className="h-4 w-4" />
                          <p className="mt-1.5 text-[17px] font-bold leading-snug text-[rgba(2,6,12,0.82)]">
                            {dish.name}
                          </p>
                          <p className="mt-1 text-[15px] font-semibold text-[rgba(2,6,12,0.92)]">
                            ₹{dish.price}
                            <span className="ml-2 text-[12px] font-medium text-[#1ba672]">
                              ₹{dishAllIn} with pooled window
                            </span>
                          </p>
                          {dish.description && (
                            <p className="mt-2 line-clamp-2 text-[14px] font-medium leading-relaxed text-[rgba(2,6,12,0.55)]">
                              {dish.description}
                            </p>
                          )}
                        </div>

                        <div className="flex w-[132px] shrink-0 flex-col items-center">
                          {dish.imageUrl ? (
                            <img
                              src={dish.imageUrl}
                              alt={dish.name}
                              className="h-[116px] w-[132px] rounded-[12px] object-cover bg-[#f4f4f5]"
                            />
                          ) : (
                            <div className="flex h-[84px] w-[132px] items-center justify-center rounded-[12px] bg-[#f8f8fa] text-[12px] font-medium text-[rgba(2,6,12,0.4)]">
                              Swiggy Dish
                            </div>
                          )}

                          <div className={dish.imageUrl ? "-mt-4 relative z-10" : "mt-2"}>
                            {qty === 0 ? (
                              <button
                                type="button"
                                onClick={() =>
                                  updateCart(
                                    liveItemId,
                                    `${dish.name} (${liveMenuRestaurant.name})`,
                                    dishAllIn,
                                    dish.imageUrl ?? "/sites/swiggy/food/biryani.webp",
                                    1
                                  )
                                }
                                className="w-[104px] rounded-[8px] border border-[rgba(2,6,12,0.14)] bg-white py-1.5 text-[14px] font-bold uppercase tracking-wide text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.1)] hover:bg-[#f4f4f5] transition-colors cursor-pointer"
                              >
                                ADD
                              </button>
                            ) : (
                              <div className="flex w-[104px] items-center justify-between rounded-[8px] border border-[rgba(2,6,12,0.14)] bg-white px-2.5 py-1.5 text-[14px] font-bold text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.1)]">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCart(
                                      liveItemId,
                                      `${dish.name} (${liveMenuRestaurant.name})`,
                                      dishAllIn,
                                      dish.imageUrl ?? "/sites/swiggy/food/biryani.webp",
                                      -1
                                    )
                                  }
                                  className="px-1 cursor-pointer"
                                >
                                  −
                                </button>
                                <span>{qty}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateCart(
                                      liveItemId,
                                      `${dish.name} (${liveMenuRestaurant.name})`,
                                      dishAllIn,
                                      dish.imageUrl ?? "/sites/swiggy/food/biryani.webp",
                                      1
                                    )
                                  }
                                  className="px-1 cursor-pointer"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* SCHEDULED MEAL WINDOWS */}
        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
                Scheduled Meal Windows
              </h2>
              <p className="mt-0.5 text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                More students joining drops the delivery fee for everyone (₹30 → ₹15 → ₹0)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUseBatchDrop((b) => !b)}
              className={`rounded-[18px] border px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors ${
                useBatchDrop
                  ? "border-[#1ba672] bg-[#eafde8] text-[#0f8a65]"
                  : "border-[rgba(2,6,12,0.15)] bg-white text-[rgba(2,6,12,0.75)]"
              }`}
            >
              {useBatchDrop ? "Pooled Window Drop ✓" : "Instant Delivery (₹30)"}
            </button>
          </div>

          {!windowsLoaded ? (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-44 animate-pulse rounded-[16px] bg-[#f4f4f5]" />
              ))}
            </div>
          ) : windows.length === 0 ? (
            <p className="mt-5 rounded-[16px] border border-dashed border-[rgba(2,6,12,0.15)] p-6 text-center text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
              No active meal windows right now. Click &ldquo;Reset Demo&rdquo; below to reload daily windows.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {windows.map((w) => {
                const isSelected = selectedWindowId === w.id && useBatchDrop;
                const nextTierNeeded =
                  w.participants < 10
                    ? 10 - w.participants
                    : w.participants < 15
                      ? 15 - w.participants
                      : 0;
                return (
                  <div
                    key={w.id}
                    onClick={() => {
                      setSelectedWindowId(w.id);
                      setUseBatchDrop(true);
                    }}
                    className={`flex flex-col justify-between rounded-[16px] border bg-white p-5 transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#ff5200] shadow-[0_4px_16px_rgba(255,82,0,0.1)]"
                        : "border-[rgba(2,6,12,0.1)] hover:border-[rgba(2,6,12,0.2)]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[19px] font-bold tracking-[-0.3px] text-[#02060c]">
                          {w.time}
                        </span>
                        <span className="text-[12px] font-semibold text-[#ff5200]">
                          {w.participants} joined
                        </span>
                      </div>
                      <p className="mt-1 text-[15px] font-semibold text-[rgba(2,6,12,0.85)]">
                        {w.label}
                      </p>
                      <p className="mt-1 text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
                        {w.locked
                          ? "Locked · Kitchen preparing"
                          : `${w.cutoff} · ${formatCountdown(w.cutoffMinutesLeft, elapsedSeconds)}`}
                      </p>
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        <span className="rounded-md bg-[#f4f4f5] px-2 py-0.5 text-[11px] font-medium text-[rgba(2,6,12,0.65)]">
                          Cold-Food Guard ≤{w.maxWaitMins ?? 30}m
                        </span>
                        {nextTierNeeded > 0 && !w.locked && (
                          <span className="rounded-md bg-[#eafde8] px-2 py-0.5 text-[11px] font-semibold text-[#0f8a65]">
                            {nextTierNeeded} more → {w.participants < 10 ? "₹15" : "₹0"} fee
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-[rgba(2,6,12,0.06)] pt-3.5">
                      <span className="text-[14px] font-bold text-[#1ba672]">
                        {w.pooledDeliveryFee === 0
                          ? "Free delivery"
                          : `₹${w.pooledDeliveryFee} delivery`}
                      </span>
                      {!w.locked ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleJoinWindow(w.id);
                          }}
                          className={`rounded-[10px] px-3.5 py-1.5 text-[13px] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5200] ${
                            w.joined
                              ? "bg-[#1ba672] text-white"
                              : "bg-[#02060c] text-white hover:bg-[#ff5200]"
                          }`}
                        >
                          {w.joined ? "Joined ✓" : "Join"}
                        </button>
                      ) : (
                        <span className="rounded-[10px] bg-[#f4f4f5] px-3 py-1 text-[12px] font-semibold text-[rgba(2,6,12,0.55)]">
                          Locked
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtle Prototype Simulation Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-[#f8f8fa] px-4 py-2.5 text-[12px]">
            <span className="font-medium text-[rgba(2,6,12,0.6)]">
              Demo Pool Simulator (active window: <strong className="font-semibold text-[#02060c]">{activeWindow?.label ?? "Evening"}</strong>)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={demoBusy}
                onClick={() => handleDemoAction("simulate-fill")}
                className="rounded-lg border border-[#ff5200]/30 bg-white px-3 py-1 font-semibold text-[#ff5200] hover:bg-[#fff5f0] cursor-pointer disabled:opacity-50"
              >
                + Simulate Students Joining
              </button>
              <button
                type="button"
                disabled={demoBusy}
                onClick={() => handleDemoAction("lock-window")}
                className="rounded-lg border border-[rgba(2,6,12,0.12)] bg-white px-3 py-1 font-semibold text-[rgba(2,6,12,0.75)] hover:bg-[#f0f0f5] cursor-pointer disabled:opacity-50"
              >
                Toggle Cutoff Lock
              </button>
              <button
                type="button"
                disabled={demoBusy}
                onClick={() => handleDemoAction("reset-demo")}
                className="rounded-lg border border-[rgba(2,6,12,0.12)] bg-white px-3 py-1 font-medium text-[rgba(2,6,12,0.6)] hover:text-[#02060c] cursor-pointer disabled:opacity-50"
              >
                Reset Demo
              </button>
            </div>
          </div>

          {selectedWindowId === "mw-latenight" && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-[rgba(2,6,12,0.1)] bg-[#f8f8fa] px-5 py-3.5">
              <div>
                <p className="text-[14px] font-bold text-[#02060c]">
                  Late-Night Safety Handoff (11:00 PM Window)
                </p>
                <p className="text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
                  Choose a staffed, well-lit campus handoff option for post-curfew drops
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["Staffed Main Gate", "Hostel Guard Desk", "Lit Landmark Handoff"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setLateNightSafety(opt)}
                    className={`rounded-[18px] px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer ${
                      lateNightSafety === opt
                        ? "bg-[#02060c] text-white"
                        : "border border-[rgba(2,6,12,0.14)] bg-white text-[rgba(2,6,12,0.75)]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SURPLUS MEALS PUBLISHED FROM PARTNER DASHBOARD */}
        {surplusMeals.length > 0 && (
          <section className="rounded-[16px] border border-[#1ba672]/25 bg-[#f4fdf7] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[18px] font-bold text-[#02060c]">
                Partner Surplus Flash Deals
              </h2>
              <span className="text-[12px] font-semibold text-[#0f8a65]">
                Live from Partner Ops · Limited portions
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {surplusMeals.map((sm) => {
                const qty = cart[sm.id] ?? 0;
                return (
                  <div
                    key={sm.id}
                    className="flex items-center justify-between gap-4 rounded-[14px] bg-white p-4 border border-[rgba(2,6,12,0.08)]"
                  >
                    <div>
                      <span className="rounded bg-[#eafde8] px-2 py-0.5 text-[11px] font-semibold text-[#0f8a65]">
                        {sm.discountPct}% OFF · {sm.portionsLeft} left
                      </span>
                      <p className="mt-1 font-bold text-[15px] text-[rgba(2,6,12,0.9)]">
                        {sm.mealName}
                      </p>
                      <p className="text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
                        {sm.restaurant} · {sm.windowSlot}
                      </p>
                      <p className="mt-1 text-[15px] font-semibold text-[#02060c]">
                        ₹{sm.campusPrice}{" "}
                        <span className="text-[13px] font-normal text-[rgba(2,6,12,0.45)] line-through">
                          ₹{sm.originalPrice}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        updateCart(
                          sm.id,
                          sm.mealName,
                          sm.campusPrice,
                          "/sites/swiggy/food/north-indian.webp",
                          1
                        )
                      }
                      className="rounded-[8px] border border-[rgba(2,6,12,0.14)] bg-white px-4 py-1.5 text-[13px] font-bold text-[#1ba672] shadow-[0_2px_6px_rgba(2,6,12,0.08)] hover:bg-[#f4f4f5] cursor-pointer"
                    >
                      {qty > 0 ? `ADDED (${qty})` : "ADD"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* MEAL DISCOVERY & AI INTENT FINDER */}
        <section className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.4px] text-[#02060c]">
                Campus Meal Picks
              </h2>
              <p className="mt-0.5 text-[14px] font-medium text-[rgba(2,6,12,0.6)]">
                Upfront all-inclusive prices · Ask naturally like &ldquo;filling dinner under ₹150 before my study session&rdquo;
              </p>
            </div>

            {/* Swiggy-style Filter Row */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setBudgetTarget(null)}
                className={`rounded-[18px] border px-3.5 py-1.5 text-[13px] cursor-pointer transition-colors ${
                  budgetTarget === null
                    ? "border-[#02060c] bg-[#f0f0f5] font-semibold text-[#02060c]"
                    : "border-[rgba(2,6,12,0.14)] bg-white font-medium text-[rgba(2,6,12,0.75)] hover:border-[rgba(2,6,12,0.3)]"
                }`}
              >
                All Budgets
              </button>
              {[120, 150, 180].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBudgetTarget(amt)}
                  className={`rounded-[18px] border px-3.5 py-1.5 text-[13px] cursor-pointer transition-colors ${
                    budgetTarget === amt
                      ? "border-[#02060c] bg-[#f0f0f5] font-semibold text-[#02060c]"
                      : "border-[rgba(2,6,12,0.14)] bg-white font-medium text-[rgba(2,6,12,0.75)] hover:border-[rgba(2,6,12,0.3)]"
                  }`}
                >
                  Under ₹{amt}
                </button>
              ))}
              {(["all", "veg", "jain"] as DietFilter[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiet(d)}
                  className={`rounded-[18px] border px-3.5 py-1.5 text-[13px] capitalize cursor-pointer transition-colors ${
                    diet === d
                      ? "border-[#1ba672] bg-[#eafde8] font-semibold text-[#0f8a65]"
                      : "border-[rgba(2,6,12,0.14)] bg-white font-medium text-[rgba(2,6,12,0.75)] hover:border-[rgba(2,6,12,0.3)]"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Swiggy Search Bar + Mode Chips */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <label htmlFor="campus-meal-search" className="sr-only">
                AI Meal Finder Search
              </label>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2" />
              <input
                id="campus-meal-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search dishes or ask "filling dinner under ₹150 before my study session"'
                className="h-12 w-full rounded-[12px] border border-[rgba(2,6,12,0.15)] bg-white pl-10 pr-4 text-[14px] font-medium text-[#02060c] placeholder:text-[rgba(2,6,12,0.45)] focus:border-[#ff5200] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "All"],
                  ["budget-150", "Under ₹150"],
                  ["mess-off", "Mess-Off"],
                  ["breakfast", "Breakfast"],
                  ["exam-night", "Late Night"],
                ] as [CampusMode, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  className={`rounded-[18px] px-4 py-2 text-[13px] font-semibold cursor-pointer transition-colors ${
                    mode === key
                      ? "bg-[#ff5200] text-white"
                      : "border border-[rgba(2,6,12,0.12)] bg-white text-[rgba(2,6,12,0.75)] hover:border-[rgba(2,6,12,0.3)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Allergen Exclusions & Detected Intent Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[12px]">
              <span className="font-medium text-[rgba(2,6,12,0.55)]">Exclude allergens:</span>
              {["dairy", "gluten", "nuts", "soy"].map((al) => {
                const active = excludedAllergens.includes(al);
                return (
                  <button
                    key={al}
                    type="button"
                    onClick={() => toggleAllergen(al)}
                    className={`rounded-[16px] px-3 py-1 text-[12px] font-medium capitalize cursor-pointer transition-colors ${
                      active
                        ? "bg-red-600 text-white font-semibold"
                        : "border border-[rgba(2,6,12,0.12)] bg-white text-[rgba(2,6,12,0.7)] hover:border-[rgba(2,6,12,0.25)]"
                    }`}
                  >
                    {active ? `No ${al} ✓` : `No ${al}`}
                  </button>
                );
              })}
            </div>

            {parsedIntent.hasIntent && (
              <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-semibold text-[#0f8a65]">
                <span>AI Intent Parsed:</span>
                {parsedIntent.maxBudget && (
                  <span className="rounded-full bg-[#eafde8] px-2.5 py-0.5">
                    ≤ ₹{parsedIntent.maxBudget}
                  </span>
                )}
                {parsedIntent.wantsFilling && (
                  <span className="rounded-full bg-[#eafde8] px-2.5 py-0.5">Filling portion</span>
                )}
                {parsedIntent.modes.map((pm) => (
                  <span key={pm} className="rounded-full bg-[#eafde8] px-2.5 py-0.5">
                    {pm}
                  </span>
                ))}
                {parsedIntent.diet && (
                  <span className="rounded-full bg-[#eafde8] px-2.5 py-0.5">{parsedIntent.diet}</span>
                )}
              </div>
            )}
          </div>

          {visibleMealsWithReasons.length === 0 ? (
            <div className="rounded-[16px] border border-dashed border-[rgba(2,6,12,0.15)] bg-[#f8f8fa] p-8 text-center">
              <p className="text-[15px] font-semibold text-[#02060c]">
                No campus meals matched your current filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setBudgetTarget(null);
                  setDiet("all");
                  setMode("all");
                  setExcludedAllergens([]);
                }}
                className="mt-3 rounded-[10px] bg-[#ff5200] px-4 py-2 text-[13px] font-semibold text-white cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {visibleMealsWithReasons.map(({ meal, allIn: allInPrice, reasons }) => {
                const qty = cart[meal.id] ?? 0;
                const normalizedMeal = meal.name.trim().toLowerCase();
                const liveRev = reviews.find((r) => {
                  const revName = r.mealName.trim().toLowerCase();
                  return revName === normalizedMeal || revName.startsWith(`${normalizedMeal} (`);
                });

                return (
                  <div
                    key={meal.id}
                    className="flex items-start justify-between gap-5 rounded-[16px] border border-[rgba(2,6,12,0.08)] bg-white p-5 transition-shadow hover:shadow-[0_6px_20px_rgba(2,6,12,0.06)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <FoodTypeIcon veg={meal.veg} className="h-4 w-4 shrink-0" />
                        <span className="text-[12px] font-semibold text-[#0f8a65]">
                          {meal.portionEnoughCount} students said filling
                        </span>
                      </div>

                      <h3 className="mt-1.5 text-[17px] font-bold leading-snug tracking-[-0.2px] text-[rgba(2,6,12,0.88)]">
                        {meal.name}
                      </h3>

                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-[16px] font-bold text-[#02060c]">₹{allInPrice}</span>
                        <span className="text-[12px] font-medium text-[rgba(2,6,12,0.55)]">
                          all-inclusive (taxes &amp; delivery)
                        </span>
                      </div>

                      <p className="mt-1.5 text-[13px] font-medium text-[rgba(2,6,12,0.6)]">
                        {meal.restaurant} · {meal.portionSize} · Packaging {meal.packagingScore}★
                      </p>

                      {reasons.length > 0 && (
                        <p className="mt-1.5 text-[12px] font-semibold text-[#0f8a65]">
                          Why this matches: {reasons.join(" · ")}
                        </p>
                      )}

                      <p className="mt-2 text-[13px] font-medium text-[rgba(2,6,12,0.65)] line-clamp-2">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#02060c] mr-1.5">
                          <StarRatingIcon className="h-3.5 w-3.5" />
                          {liveRev ? liveRev.rating : meal.studentReview.rating}
                        </span>
                        &ldquo;{liveRev ? liveRev.comment : meal.studentReview.comment}&rdquo;
                      </p>
                    </div>

                    {/* Swiggy-authentic dish thumbnail + overlapping white ADD button */}
                    <div className="flex w-[124px] shrink-0 flex-col items-center">
                      <div className="flex h-[112px] w-[124px] items-center justify-center rounded-[14px] bg-[#f8f8fa] p-2">
                        <img
                          src={meal.image}
                          alt={meal.name}
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div className="-mt-4 relative z-10">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateCart(meal.id, meal.name, allInPrice, meal.image, 1)}
                            className="w-[100px] rounded-[8px] border border-[rgba(2,6,12,0.14)] bg-white py-1.5 text-[14px] font-bold uppercase tracking-wide text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.1)] hover:bg-[#f4f4f5] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1ba672]"
                          >
                            ADD
                          </button>
                        ) : (
                          <div className="flex w-[100px] items-center justify-between rounded-[8px] border border-[rgba(2,6,12,0.14)] bg-white px-2.5 py-1.5 text-[14px] font-bold text-[#1ba672] shadow-[0_3px_8px_rgba(2,6,12,0.1)]">
                            <button
                              type="button"
                              aria-label={`Remove one ${meal.name}`}
                              onClick={() => updateCart(meal.id, meal.name, allInPrice, meal.image, -1)}
                              className="px-1 cursor-pointer"
                            >
                              −
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              aria-label={`Add one more ${meal.name}`}
                              onClick={() => updateCart(meal.id, meal.name, allInPrice, meal.image, 1)}
                              className="px-1 cursor-pointer"
                            >
                              +
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* CLEAN SUMMARY FOOTER STRIP */}
        <section className="grid grid-cols-1 gap-6 rounded-[16px] bg-[#f8f8fa] p-6 md:grid-cols-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-wide text-[rgba(2,6,12,0.55)]">
              Monthly Food Spend
            </p>
            <p className="mt-1 text-[17px] font-bold text-[#02060c]">
              ₹{monthlySpent} / ₹{monthlyBudget} ({spendPct}%)
            </p>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e2e2e7]">
              <div className="h-full rounded-full bg-[#1ba672]" style={{ width: `${spendPct}%` }} />
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#ff5200]">
                Student Rewards
              </p>
              <p className="mt-1 text-[17px] font-bold text-[#02060c]">
                {rewardPoints} points earned
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateCart(
                  CAMPUS_MEALS[0].id,
                  CAMPUS_MEALS[0].name,
                  allInForMeal(CAMPUS_MEALS[0]),
                  CAMPUS_MEALS[0].image,
                  1
                )
              }
              className="mt-2 w-fit text-[13px] font-semibold text-[#ff5200] hover:underline cursor-pointer"
            >
              Order my usual (₹{allInForMeal(CAMPUS_MEALS[0])}) →
            </button>
          </div>

          <div className="flex flex-col justify-between md:items-end">
            <div className="md:text-right">
              <p className="text-[12px] font-semibold uppercase tracking-wide text-[#0f8a65]">
                More on Campus
              </p>
              <p className="mt-1 text-[14px] font-medium text-[rgba(2,6,12,0.65)]">
                Partner Ops, Order Resolve &amp; Group Dining
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-3.5 text-[13px] font-semibold md:justify-end">
              <Link href="/campus/partner-dashboard" className="text-[#02060c] hover:text-[#ff5200]">
                Partner Ops
              </Link>
              <Link href="/campus/resolve" className="text-[#02060c] hover:text-[#ff5200]">
                Resolve Issue
              </Link>
              <Link href="/dineout?budget=600" className="text-[#0f8a65] hover:underline">
                Group Dining ≤₹600
              </Link>
              <Link href="/orders" className="text-[#02060c] hover:text-[#ff5200]">
                My Orders
              </Link>
            </div>
          </div>
        </section>

        {totalItems > 0 && (
          <div className="sticky bottom-6 mx-auto flex max-w-[580px] flex-wrap items-center justify-between gap-4 rounded-[14px] bg-[#1ba672] px-6 py-3.5 text-white shadow-[0_12px_32px_rgba(27,166,114,0.3)]">
            <div>
              <p className="text-[15px] font-bold">
                {totalItems} {totalItems === 1 ? "item" : "items"} in cart
              </p>
              <p className="text-[12px] font-medium text-white/90">
                {gate.label} ·{" "}
                {useBatchDrop && activeWindow
                  ? `${activeWindow.time} ${activeWindow.label}`
                  : "Instant"}
              </p>
            </div>
            <button
              type="button"
              disabled={placing}
              onClick={handleCheckout}
              className="rounded-[10px] bg-white px-5 py-2 text-[14px] font-bold text-[#0f8a65] hover:bg-white/90 cursor-pointer disabled:opacity-70"
            >
              {placing ? "Placing..." : "Place Order →"}
            </button>
          </div>
        )}
      </main>

      <SwiggyFooter />
    </div>
  );
}

export default function SwiggyCampusPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <CampusPageInner />
    </Suspense>
  );
}
