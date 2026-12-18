import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getMealWindows, toggleMealWindowJoin } from "@/lib/server/store";

export async function GET() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get("swiggy_visitor")?.value ?? "default";
  return NextResponse.json({ windows: getMealWindows(visitorId) });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existing ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  const body = (await req.json()) as { windowId?: string };
  if (!body.windowId) {
    return NextResponse.json({ error: "windowId is required." }, { status: 400 });
  }

  const windows = toggleMealWindowJoin(body.windowId, visitorId);
  const res = NextResponse.json({ ok: true, windows });
  if (!existing) {
    res.cookies.set("swiggy_visitor", visitorId, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return res;
}
