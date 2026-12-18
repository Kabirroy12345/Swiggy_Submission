import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { deleteSession, getUserBySession } from "@/lib/server/store";

export async function GET() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("swiggy_session")?.value;
  const user = getUserBySession(sessionId);
  return NextResponse.json({ user });
}

export async function DELETE() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get("swiggy_session")?.value;
  deleteSession(sessionId);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("swiggy_session");
  return res;
}
