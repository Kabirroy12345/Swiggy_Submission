import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  addGroupCartItem,
  getOrCreateGroupCart,
  placeGroupCartOrder,
  toggleGroupMemberPaid,
} from "@/lib/server/store";

const VISITOR_COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code") || "HOSTEL4";
  const windowId = searchParams.get("window") || undefined;
  return NextResponse.json({ room: getOrCreateGroupCart(code, windowId) });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existing ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  let body: {
    code?: string;
    windowId?: string;
    action?: "add" | "toggle-paid" | "place-order" | "cutoff-lock";
    memberName?: string;
    restaurant?: string;
    itemName?: string;
    price?: number;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const code = body.code || "HOSTEL4";
  const withCookie = (res: NextResponse) => {
    if (!existing) res.cookies.set("swiggy_visitor", visitorId, VISITOR_COOKIE_OPTS);
    return res;
  };

  if (body.action === "toggle-paid" && body.memberName?.trim()) {
    return withCookie(NextResponse.json({ room: toggleGroupMemberPaid(code, body.memberName.trim()) }));
  }
  if (body.action === "place-order") {
    const result = placeGroupCartOrder(code, visitorId, false);
    if (result.error) {
      return withCookie(NextResponse.json({ error: result.error }, { status: 400 }));
    }
    return withCookie(NextResponse.json({ room: result.room }));
  }
  if (body.action === "cutoff-lock") {
    const result = placeGroupCartOrder(code, visitorId, true);
    if (result.error) {
      return withCookie(NextResponse.json({ error: result.error }, { status: 400 }));
    }
    return withCookie(NextResponse.json({ room: result.room }));
  }
  if (
    body.action === "add" &&
    body.memberName?.trim() &&
    body.itemName?.trim() &&
    typeof body.price === "number" &&
    Number.isFinite(body.price) &&
    body.price >= 20 &&
    body.price <= 5000
  ) {
    return withCookie(
      NextResponse.json({
        room: addGroupCartItem(code, {
          memberName: body.memberName.trim().slice(0, 60),
          restaurant: (body.restaurant?.trim() || "Campus Kitchen").slice(0, 80),
          itemName: body.itemName.trim().slice(0, 100),
          price: Math.round(body.price),
          quantity: 1,
        }),
      })
    );
  }

  return withCookie(
    NextResponse.json(
      { error: "Invalid group cart action or price (must be between ₹20 and ₹5000)." },
      { status: 400 }
    )
  );
}
