import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { addVerifiedReview, getVerifiedReviews } from "@/lib/server/store";

const ALLOWED_VERDICTS = new Set(["Too small", "Just right", "Very filling"]);

export async function GET() {
  return NextResponse.json({ reviews: getVerifiedReviews() });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const existing = cookieStore.get("swiggy_visitor")?.value;
  const visitorId = existing ?? `vis_${crypto.randomBytes(8).toString("hex")}`;

  let body: {
    orderId?: string;
    mealName?: string;
    author?: string;
    hostel?: string;
    rating?: number;
    portionVerdict?: "Too small" | "Just right" | "Very filling";
    comment?: string;
    photoAttached?: boolean;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (!body.orderId?.trim() || !body.mealName?.trim() || !body.comment?.trim()) {
    return NextResponse.json(
      { error: "orderId, mealName, and comment are required." },
      { status: 400 }
    );
  }

  const rawRating = Number(body.rating);
  const clampedRating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;
  const portionVerdict =
    body.portionVerdict && ALLOWED_VERDICTS.has(body.portionVerdict)
      ? body.portionVerdict
      : "Very filling";

  const { review, pointsAwarded } = addVerifiedReview(
    {
      orderId: body.orderId.trim(),
      mealName: body.mealName.trim(),
      author: (body.author?.trim() || "Verified Student").slice(0, 60),
      hostel: (body.hostel?.trim() || "Hostel 4").slice(0, 60),
      rating: clampedRating,
      portionVerdict,
      comment: body.comment.trim().slice(0, 400),
      photoAttached: Boolean(body.photoAttached),
    },
    visitorId
  );

  const res = NextResponse.json({ ok: true, review, pointsAwarded });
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
}
