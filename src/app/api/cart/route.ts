import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { clearCart, getCart, updateCartItem } from "@/lib/server/store";

const VISITOR_COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

async function getOrCreateVisitorId(): Promise<{ id: string; isNew: boolean }> {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  if (existing) return { id: existing, isNew: false };
  return { id: `vis_${crypto.randomBytes(8).toString("hex")}`, isNew: true };
}

export async function GET() {
  const { id, isNew } = await getOrCreateVisitorId();
  const items = getCart(id);
  const res = NextResponse.json({ items });
  if (isNew) {
    res.cookies.set("swiggy_visitor", id, VISITOR_COOKIE_OPTS);
  }
  return res;
}

export async function POST(req: Request) {
  const { id, isNew } = await getOrCreateVisitorId();
  let body: {
    item?: { id: string; source: "food" | "instamart" | "campus"; name: string; price: number; image?: string };
    delta?: number;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
  if (
    !body.item ||
    typeof body.delta !== "number" ||
    !Number.isFinite(body.delta) ||
    typeof body.item.price !== "number" ||
    !Number.isFinite(body.item.price) ||
    body.item.price <= 0 ||
    body.item.price > 10000
  ) {
    return NextResponse.json({ error: "Invalid cart update." }, { status: 400 });
  }
  const items = updateCartItem(id, { ...body.item, price: Math.round(body.item.price) }, body.delta);
  const res = NextResponse.json({ items });
  if (isNew) {
    res.cookies.set("swiggy_visitor", id, VISITOR_COOKIE_OPTS);
  }
  return res;
}

export async function DELETE(req: Request) {
  const { id } = await getOrCreateVisitorId();
  const url = new URL(req.url);
  const source = url.searchParams.get("source") as "food" | "instamart" | "campus" | null;
  const items = clearCart(id, source ?? undefined);
  return NextResponse.json({ items });
}
