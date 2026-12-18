import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  callSwiggyMcpTool,
  discoverSwiggyTools,
  initializeSwiggyMcpSession,
  SwiggyMcpServer,
} from "@/lib/mcp/swiggyMcpClient";
import { getMcpSession, getSwiggyMcpBaseUrl, refreshSwiggyAccessToken } from "@/lib/mcp/swiggyOAuth";

const ALLOWED_MCP_SERVERS = new Set<SwiggyMcpServer>(["food", "im", "dineout", "scenes"]);

async function resolveMcpAuth(): Promise<{ accessToken?: string; sessionId?: string }> {
  const cookieStore = await cookies();
  const sid = cookieStore.get("swiggy_mcp_sid")?.value;
  if (sid) {
    let session = getMcpSession(sid);
    if (session && Date.now() >= session.expiresAt - 60_000) {
      session = await refreshSwiggyAccessToken(sid);
    }
    if (session?.accessToken) {
      return { accessToken: session.accessToken, sessionId: sid };
    }
  }
  if (process.env.SWIGGY_MCP_TOKEN) {
    return { accessToken: process.env.SWIGGY_MCP_TOKEN };
  }
  return {};
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const includeSchemas = url.searchParams.get("includeSchemas") === "1";
  const { accessToken, sessionId } = await resolveMcpAuth();
  if (!accessToken) {
    return NextResponse.json({
      state: "demo",
      connected: false,
      server: null,
      discoveredTools: [],
      lastSuccessAt: null,
      note: "Demo Mode — Not authenticated with Swiggy MCP. Local illustrative data active.",
    });
  }

  const foodServerUrl = `${getSwiggyMcpBaseUrl()}/food`;
  const init = await initializeSwiggyMcpSession("food", accessToken, sessionId);
  if (!init.ok) {
    return NextResponse.json({
      state: "demo",
      connected: false,
      server: foodServerUrl,
      discoveredTools: [],
      lastSuccessAt: null,
      note: `Demo Mode fallback (${init.error}).`,
    });
  }

  const toolsRes = await discoverSwiggyTools("food", accessToken, sessionId);
  const discoveredTools = toolsRes.ok ? toolsRes.tools.map((t) => t.name) : [];

  return NextResponse.json({
    state: "live",
    connected: true,
    server: foodServerUrl,
    serverInfo: init.init.serverInfo ?? null,
    protocolVersion: init.init.protocolVersion,
    discoveredTools,
    ...(includeSchemas && toolsRes.ok ? { toolSchemas: toolsRes.tools } : {}),
    lastSuccessAt: new Date().toISOString(),
    note: "Live MCP — Authenticated & connected to Swiggy Food MCP.",
  });
}

export async function POST(req: Request) {
  let body: {
    server?: string;
    tool?: string;
    arguments?: Record<string, unknown>;
  };
  try {
    body = (await req.json()) as {
      server?: string;
      tool?: string;
      arguments?: Record<string, unknown>;
    };
  } catch {
    return NextResponse.json({ live: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const requestedServer = (body.server ?? "food") as SwiggyMcpServer;
  if (!ALLOWED_MCP_SERVERS.has(requestedServer)) {
    return NextResponse.json({ live: false, error: "Unsupported MCP server." }, { status: 400 });
  }
  const tool = typeof body.tool === "string" ? body.tool.trim() : "";
  if (!tool) {
    return NextResponse.json({ live: false, error: "Tool name is required." }, { status: 400 });
  }

  const { accessToken, sessionId } = await resolveMcpAuth();
  const result = await callSwiggyMcpTool(
    requestedServer,
    tool,
    body.arguments ?? {},
    accessToken,
    sessionId
  );
  return NextResponse.json(result);
}
