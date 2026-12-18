import { NextResponse } from "next/server";
import {
  generateOAuthState,
  generatePkcePair,
  getOrRegisterClientId,
  getSwiggyMcpBaseUrl,
  getSwiggyRedirectUri,
} from "@/lib/mcp/swiggyOAuth";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const redirectUri = getSwiggyRedirectUri(url.origin);
  const dcr = await getOrRegisterClientId(redirectUri);

  if (!dcr.ok) {
    const errUrl = new URL("/campus", url.origin);
    errUrl.searchParams.set("mcp_error", dcr.error);
    return NextResponse.redirect(errUrl);
  }

  const { codeVerifier, codeChallenge } = generatePkcePair();
  const state = generateOAuthState();

  const authUrl = new URL(`${getSwiggyMcpBaseUrl()}/auth/authorize`);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", dcr.clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("code_challenge", codeChallenge);
  authUrl.searchParams.set("code_challenge_method", "S256");
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("scope", "mcp:tools mcp:resources mcp:prompts");

  const res = NextResponse.redirect(authUrl.toString());
  const cookieOpts = {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 600,
  };
  res.cookies.set("swiggy_mcp_pkce_verifier", codeVerifier, cookieOpts);
  res.cookies.set("swiggy_mcp_oauth_state", state, cookieOpts);
  res.cookies.set("swiggy_mcp_client_id", dcr.clientId, cookieOpts);
  res.cookies.set("swiggy_mcp_redirect_uri", redirectUri, cookieOpts);
  return res;
}
