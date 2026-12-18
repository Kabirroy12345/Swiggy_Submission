import { NextResponse } from "next/server";
import { createOtp } from "@/lib/server/store";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      phone?: string;
      mode?: "login" | "signup";
      name?: string;
      email?: string;
    };
    const phone = (body.phone ?? "").replace(/\D/g, "");
    if (phone.length !== 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian phone number." },
        { status: 400 }
      );
    }

    const mode = body.mode === "signup" ? "signup" : "login";
    if (mode === "signup" && !body.name?.trim()) {
      return NextResponse.json({ error: "Name is required to create an account." }, { status: 400 });
    }

    const result = createOtp(phone, mode, body.name, body.email);
    return NextResponse.json({
      ok: true,
      message: `OTP sent to +91 ${phone}`,
      demoOtp: result.otp,
      existingUser: result.existingUser,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
