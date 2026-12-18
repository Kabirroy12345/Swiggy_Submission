import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { exchangeAuthorizationCode, saveMcpSession } from "@/lib/mcp/swiggyOAuth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  const oauthErrorDesc = url.searchParams.get("error_description");

  const redirectToCampus = (param: string, value: string) => {
    const dest = new URL("/campus", url.origin);
    dest.searchParams.set(param, value);
    const res = NextResponse.redirect(dest);
    res.cookies.delete("swiggy_mcp_pkce_verifier");
    res.cookies.delete("swiggy_mcp_oauth_state");
    res.cookies.delete("swiggy_mcp_client_id");
    res.cookies.delete("swiggy_mcp_redirect_uri");
    return res;
  };

  if (oauthError) {
    return redirectToCampus(
      "mcp_error",
      oauthErrorDesc || `Swiggy OAuth error: ${oauthError}. Localhost redirect URIs may require allowlisting.`
    );
  }

  const cookieStore = await cookies();
  const expectedState = cookieStore.get("swiggy_mcp_oauth_state")?.value;
  const codeVerifier = cookieStore.get("swiggy_mcp_pkce_verifier")?.value;
  const clientId = cookieStore.get("swiggy_mcp_client_id")?.value;
  const redirectUri = cookieStore.get("swiggy_mcp_redirect_uri")?.value;

  if (!code || !state || !expectedState || state !== expectedState || !codeVerifier || !redirectUri) {
    return redirectToCampus(
      "mcp_error",
      "Invalid or expired OAuth state/PKCE session. Please try connecting again."
    );
  }

  const exchange = await exchangeAuthorizationCode({
    code,
    codeVerifier,
    redirectUri,
    clientId,
  });

  if (!exchange.ok) {
    return redirectToCampus("mcp_error", exchange.error);
  }

  const sid = saveMcpSession(exchange.tokens);
  const res = redirectToCampus("mcp", "connected");
  res.cookies.set("swiggy_mcp_sid", sid, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
