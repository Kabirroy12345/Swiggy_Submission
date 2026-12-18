import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createOrder, getOrders, getUserBySession } from "@/lib/server/store";

export async function GET() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get("swiggy_visitor")?.value;
  if (!visitorId) return NextResponse.json({ orders: [] });
  return NextResponse.json({ orders: getOrders(visitorId) });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const visitorId =
    cookieStore.get("swiggy_visitor")?.value ?? `vis_${crypto.randomBytes(8).toString("hex")}`;
  const sessionId = cookieStore.get("swiggy_session")?.value;
  const user = getUserBySession(sessionId);

  const body = (await req.json()) as {
    source?: "food" | "instamart" | "campus";
    campusGate?: string;
    deliverySlot?: string;
  };
  const source =
    body.source === "instamart"
      ? "instamart"
      : body.source === "campus"
        ? "campus"
        : "food";
  const order = createOrder(visitorId, source, user?.phone, {
    campusGate: body.campusGate,
    deliverySlot: body.deliverySlot,
  });
  if (!order) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }
  return NextResponse.json({ ok: true, order });
}
