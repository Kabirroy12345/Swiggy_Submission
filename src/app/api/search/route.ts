import { NextResponse } from "next/server";
import {
  DELIVERY_RESTAURANTS,
  DINEOUT_RESTAURANTS,
  FOOD_OPTIONS,
  INSTAMART_CATEGORIES,
} from "@/data/swiggy";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();

  const restaurants = DELIVERY_RESTAURANTS.filter(
    (r) => !q || r.name.toLowerCase().includes(q) || r.cuisines.toLowerCase().includes(q)
  );
  const dineout = DINEOUT_RESTAURANTS.filter(
    (r) => !q || r.name.toLowerCase().includes(q) || r.cuisines.toLowerCase().includes(q)
  );
  const cuisines = FOOD_OPTIONS.filter((f) => !q || f.label.toLowerCase().includes(q));
  const groceries = INSTAMART_CATEGORIES.filter((c) => !q || c.label.toLowerCase().includes(q));

  return NextResponse.json({
    query: q,
    restaurants,
    dineout,
    cuisines,
    groceries,
  });
}
