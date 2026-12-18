import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createDineoutBooking, getDineoutBookings } from "@/lib/server/store";

export async function GET() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get("swiggy_visitor")?.value;
  if (!visitorId) return NextResponse.json({ bookings: [] });
  return NextResponse.json({ bookings: getDineoutBookings(visitorId) });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existingVisitor = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existingVisitor ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  const body = (await req.json()) as {
    restaurantId?: string;
    restaurantName?: string;
    guests?: number;
    slot?: string;
    date?: string;
  };
  if (!body.restaurantId || !body.restaurantName || !body.guests || !body.slot) {
    return NextResponse.json({ error: "Missing booking details." }, { status: 400 });
  }

  const booking = createDineoutBooking(visitorId, {
    restaurantId: body.restaurantId,
    restaurantName: body.restaurantName,
    guests: body.guests,
    slot: body.slot,
    date: body.date,
  });

  const res = NextResponse.json({ ok: true, booking });
  if (!existingVisitor) {
    res.cookies.set("swiggy_visitor", visitorId, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return res;
}
