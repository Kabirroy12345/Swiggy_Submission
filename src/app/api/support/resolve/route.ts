import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupportTicket, escalateSupportTicket, getSupportTickets } from "@/lib/server/store";

const ALLOWED_ISSUES = new Set(["missing-item", "damaged-food", "cancellation-fee", "late-eta"]);

const VISITOR_COOKIE_OPTS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
};

export async function GET() {
  const cookieStore = await cookies();
  const visitorId = cookieStore.get("swiggy_visitor")?.value;
  return NextResponse.json({ tickets: getSupportTickets(visitorId) });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existing ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  let body: {
    action?: "create" | "escalate";
    ticketId?: string;
    orderId?: string;
    issueType?: "missing-item" | "damaged-food" | "cancellation-fee" | "late-eta";
    description?: string;
    hasPhotoEvidence?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const withCookie = (res: NextResponse) => {
    if (!existing) res.cookies.set("swiggy_visitor", visitorId, VISITOR_COOKIE_OPTS);
    return res;
  };

  if (body.action === "escalate" && body.ticketId) {
    const ticket = escalateSupportTicket(body.ticketId, visitorId);
    if (!ticket) {
      return withCookie(NextResponse.json({ error: "Ticket not found." }, { status: 404 }));
    }
    return withCookie(NextResponse.json({ ok: true, ticket }));
  }

  if (!body.orderId?.trim() || !body.issueType || !ALLOWED_ISSUES.has(body.issueType)) {
    return withCookie(
      NextResponse.json({ error: "Valid Order ID and issue type are required." }, { status: 400 })
    );
  }

  const ticket = createSupportTicket({
    sessionId: visitorId,
    orderId: body.orderId.trim().slice(0, 40),
    issueType: body.issueType,
    description: (body.description?.trim() || "Reported via Swiggy Order Resolution").slice(0, 500),
    hasPhotoEvidence: Boolean(body.hasPhotoEvidence),
  });

  return withCookie(NextResponse.json({ ok: true, ticket }));
}
