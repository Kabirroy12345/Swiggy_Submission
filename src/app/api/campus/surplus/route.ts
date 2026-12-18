import { NextResponse } from "next/server";
import { addSurplusMeal, getSurplusMeals } from "@/lib/server/store";

export async function GET() {
  return NextResponse.json({ surplusMeals: getSurplusMeals() });
}

export async function POST(req: Request) {
  let body: {
    restaurant?: string;
    mealName?: string;
    campusPrice?: number;
    originalPrice?: number;
    portionsLeft?: number;
    windowSlot?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const mealName = body.mealName?.trim();
  const campusPrice = Number(body.campusPrice);
  if (!mealName || !Number.isFinite(campusPrice) || campusPrice < 20 || campusPrice > 2000) {
    return NextResponse.json(
      { error: "Meal name and a valid campus price (₹20–₹2000) are required." },
      { status: 400 }
    );
  }

  const originalPrice =
    typeof body.originalPrice === "number" && body.originalPrice > campusPrice
      ? Math.round(body.originalPrice)
      : Math.max(Math.round(campusPrice * 1.8), campusPrice + 60);
  const discountPct = Math.max(10, Math.min(80, Math.round((1 - campusPrice / originalPrice) * 100)));

  const record = addSurplusMeal({
    restaurant: (body.restaurant?.trim() || "Annapurna Mess & Kitchen").slice(0, 80),
    mealName: mealName.slice(0, 120),
    originalPrice,
    campusPrice: Math.round(campusPrice),
    discountPct,
    portionsLeft: Math.min(50, Math.max(1, Number(body.portionsLeft) || 6)),
    windowSlot: (body.windowSlot?.trim() || "11:00 PM Late Night Window").slice(0, 60),
  });

  return NextResponse.json({ ok: true, surplusMeal: record, surplusMeals: getSurplusMeals() });
}
