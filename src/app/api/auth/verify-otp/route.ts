import { NextResponse } from "next/server";
import { verifyOtpAndCreateSession } from "@/lib/server/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { phone?: string; otp?: string };
    const phone = (body.phone ?? "").replace(/\D/g, "");
    const otp = (body.otp ?? "").trim();

    if (phone.length !== 10 || otp.length < 4) {
      return NextResponse.json(
        { error: "Valid phone number and 6-digit OTP are required." },
        { status: 400 }
      );
    }

    const result = verifyOtpAndCreateSession(phone, otp);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true, user: result.user });
    res.cookies.set("swiggy_session", result.sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
