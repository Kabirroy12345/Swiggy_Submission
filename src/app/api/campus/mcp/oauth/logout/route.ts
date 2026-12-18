import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { revokeMcpSession } from "@/lib/mcp/swiggyOAuth";

export async function POST() {
  const cookieStore = await cookies();
  const sid = cookieStore.get("swiggy_mcp_sid")?.value;
  await revokeMcpSession(sid);
  const res = NextResponse.json({ ok: true, state: "demo" });
  res.cookies.delete("swiggy_mcp_sid");
  return res;
}
