import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { lockMealWindow, resetCampusDemoData, simulateFillMealWindow } from "@/lib/server/store";

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existing ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  let body: {
    action?: "simulate-fill" | "lock-window" | "reset-demo";
    windowId?: string;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const withCookie = (res: NextResponse) => {
    if (!existing) {
      res.cookies.set("swiggy_visitor", visitorId, {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      });
    }
    return res;
  };

  if (body.action === "simulate-fill") {
    const windows = simulateFillMealWindow(body.windowId || "mw-evening", visitorId);
    return withCookie(NextResponse.json({ ok: true, windows }));
  }

  if (body.action === "lock-window") {
    const windows = lockMealWindow(body.windowId || "mw-evening", visitorId);
    return withCookie(NextResponse.json({ ok: true, windows }));
  }

  if (body.action === "reset-demo") {
    const windows = resetCampusDemoData(visitorId);
    return withCookie(NextResponse.json({ ok: true, windows }));
  }

  return withCookie(NextResponse.json({ error: "Unknown demo action." }, { status: 400 }));
}
