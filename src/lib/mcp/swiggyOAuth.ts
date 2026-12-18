import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export interface SwiggyOAuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
  scope?: string;
  clientId?: string;
}

interface OAuthStoreData {
  registeredClientId?: string;
  redirectUri?: string;
  sessions: Record<string, SwiggyOAuthTokens>;
}

const OAUTH_STORE_FILE = path.join(process.cwd(), ".swiggy-mcp-oauth.json");

export function getSwiggyMcpBaseUrl(): string {
  return (process.env.SWIGGY_MCP_BASE_URL || "https://mcp.swiggy.com").replace(/\/$/, "");
}

export function getSwiggyRedirectUri(origin?: string): string {
  if (process.env.SWIGGY_MCP_REDIRECT_URI) {
    return process.env.SWIGGY_MCP_REDIRECT_URI;
  }
  const base = origin || "http://localhost:3000";
  return `${base}/api/campus/mcp/callback`;
}

function readOAuthStore(): OAuthStoreData {
  try {
    if (fs.existsSync(OAUTH_STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(OAUTH_STORE_FILE, "utf8")) as Partial<OAuthStoreData>;
      return {
        registeredClientId: parsed.registeredClientId,
        redirectUri: parsed.redirectUri,
        sessions: parsed.sessions ?? {},
      };
    }
  } catch {
    // ignore corrupt cache
  }
  return { sessions: {} };
}

function writeOAuthStore(data: OAuthStoreData): void {
  try {
    fs.writeFileSync(OAUTH_STORE_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // ignore in read-only env
  }
}

export function generatePkcePair(): { codeVerifier: string; codeChallenge: string } {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto.createHash("sha256").update(codeVerifier).digest("base64url");
  return { codeVerifier, codeChallenge };
}

export function generateOAuthState(): string {
  return crypto.randomBytes(24).toString("base64url");
}

export async function getOrRegisterClientId(redirectUri: string): Promise<{
  ok: true;
  clientId: string;
} | {
  ok: false;
  error: string;
}> {
  if (process.env.SWIGGY_MCP_CLIENT_ID) {
    return { ok: true, clientId: process.env.SWIGGY_MCP_CLIENT_ID };
  }

  const store = readOAuthStore();
  if (store.registeredClientId && store.redirectUri === redirectUri) {
    return { ok: true, clientId: store.registeredClientId };
  }

  const baseUrl = getSwiggyMcpBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_name: "Swiggy Campus MealLoop",
        redirect_uris: [redirectUri],
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        ok: false,
        error: `Dynamic Client Registration failed (HTTP ${res.status}). Localhost redirect URIs may require allowlisting at https://mcp.swiggy.com/builders/access/ (${text.slice(0, 120)})`,
      };
    }

    const json = (await res.json()) as { client_id?: string };
    if (!json.client_id) {
      return { ok: false, error: "DCR response did not include client_id." };
    }

    store.registeredClientId = json.client_id;
    store.redirectUri = redirectUri;
    writeOAuthStore(store);
    return { ok: true, clientId: json.client_id };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error during Dynamic Client Registration",
    };
  }
}

export async function exchangeAuthorizationCode(params: {
  code: string;
  codeVerifier: string;
  redirectUri: string;
  clientId?: string;
}): Promise<{ ok: true; tokens: SwiggyOAuthTokens } | { ok: false; error: string }> {
  const baseUrl = getSwiggyMcpBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "authorization_code",
        code: params.code,
        code_verifier: params.codeVerifier,
        redirect_uri: params.redirectUri,
        ...(params.clientId ? { client_id: params.clientId } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      return { ok: false, error: `Token exchange failed (HTTP ${res.status})` };
    }

    const json = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    };

    if (!json.access_token) {
      return { ok: false, error: "Token response missing access_token" };
    }

    const expiresInSec = json.expires_in ?? 432000;
    return {
      ok: true,
      tokens: {
        accessToken: json.access_token,
        refreshToken: json.refresh_token,
        expiresAt: Date.now() + expiresInSec * 1000,
        scope: json.scope,
        clientId: params.clientId,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Network error exchanging authorization code",
    };
  }
}

export async function refreshSwiggyAccessToken(
  sessionId: string
): Promise<SwiggyOAuthTokens | null> {
  const store = readOAuthStore();
  const current = store.sessions[sessionId];
  if (!current?.refreshToken) return null;

  const baseUrl = getSwiggyMcpBaseUrl();
  try {
    const res = await fetch(`${baseUrl}/auth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        grant_type: "refresh_token",
        refresh_token: current.refreshToken,
        ...(current.clientId ? { client_id: current.clientId } : {}),
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) return null;

    const json = (await res.json()) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      scope?: string;
    };

    if (!json.access_token) return null;

    const updated: SwiggyOAuthTokens = {
      accessToken: json.access_token,
      refreshToken: json.refresh_token ?? current.refreshToken,
      expiresAt: Date.now() + (json.expires_in ?? 432000) * 1000,
      scope: json.scope ?? current.scope,
      clientId: current.clientId,
    };
    store.sessions[sessionId] = updated;
    writeOAuthStore(store);
    return updated;
  } catch {
    return null;
  }
}

export function saveMcpSession(tokens: SwiggyOAuthTokens): string {
  const store = readOAuthStore();
  const sid = `mcpsid_${crypto.randomBytes(16).toString("hex")}`;
  store.sessions[sid] = tokens;
  writeOAuthStore(store);
  return sid;
}

export function getMcpSession(sid: string | undefined): SwiggyOAuthTokens | null {
  if (!sid) return null;
  const store = readOAuthStore();
  return store.sessions[sid] ?? null;
}

export async function revokeMcpSession(sid: string | undefined): Promise<void> {
  if (!sid) return;
  const store = readOAuthStore();
  const tokens = store.sessions[sid];
  if (tokens?.accessToken) {
    try {
      await fetch(`${getSwiggyMcpBaseUrl()}/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${tokens.accessToken}`,
        },
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // best-effort remote revocation
    }
  }
  delete store.sessions[sid];
  writeOAuthStore(store);
}
