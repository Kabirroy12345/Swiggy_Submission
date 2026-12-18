import { getSwiggyMcpBaseUrl, refreshSwiggyAccessToken } from "./swiggyOAuth";

export type SwiggyMcpServer = "food" | "im" | "dineout" | "scenes";

export interface McpToolSchema {
  type?: string;
  properties?: Record<string, { type?: string; description?: string }>;
  required?: string[];
}

export interface McpToolDefinition {
  name: string;
  description?: string;
  inputSchema?: McpToolSchema;
}

export interface McpInitializeResult {
  protocolVersion: string;
  serverInfo?: { name?: string; version?: string };
  capabilities?: Record<string, unknown>;
}

export interface McpCallResult<T = unknown> {
  live: boolean;
  server: SwiggyMcpServer;
  tool: string;
  data?: T;
  error?: string;
  statusCode?: number;
  timestamp: string;
}

const TOOL_CACHE = new Map<string, { tools: McpToolDefinition[]; cachedAt: number }>();
const MCP_SESSION_ID_CACHE = new Map<string, string>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function serverUrl(server: SwiggyMcpServer): string {
  return `${getSwiggyMcpBaseUrl()}/${server}`;
}

function logMcpEvent(level: "info" | "warn" | "error", event: string, meta: Record<string, unknown>) {
  // Structured logging strictly excluding Authorization headers, tokens, or verifiers
  const entry = {
    ts: new Date().toISOString(),
    component: "swiggy-mcp-client",
    level,
    event,
    ...meta,
  };
  if (level === "error") console.error(JSON.stringify(entry));
  else if (level === "warn") console.warn(JSON.stringify(entry));
  else console.info(JSON.stringify(entry));
}

function parseSseOrJson(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return {};
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    return JSON.parse(trimmed);
  }
  const lines = trimmed.split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].trim();
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (payload && payload !== "[DONE]") {
        return JSON.parse(payload);
      }
    }
  }
  throw new Error("Unable to parse MCP response");
}

async function rpcPost<T>(
  server: SwiggyMcpServer,
  method: string,
  params: Record<string, unknown> | undefined,
  accessToken: string,
  options?: { isNotification?: boolean; sessionId?: string; allowRefresh?: boolean }
): Promise<{ ok: true; result?: T } | { ok: false; error: string; statusCode?: number }> {
  const url = serverUrl(server);
  let token = accessToken;
  let refreshed = false;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const payload: Record<string, unknown> = {
        jsonrpc: "2.0",
        method,
        ...(options?.isNotification ? {} : { id: Date.now() + attempt }),
        ...(params ? { params } : {}),
      };

      const sessionCacheKey = `${server}:${options?.sessionId ?? "env"}`;
      const mcpSessionHeader = MCP_SESSION_ID_CACHE.get(sessionCacheKey);

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
          Authorization: `Bearer ${token}`,
          ...(mcpSessionHeader ? { "Mcp-Session-Id": mcpSessionHeader } : {}),
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000),
      });

      const returnedMcpSessionId = res.headers.get("mcp-session-id");
      if (returnedMcpSessionId) {
        MCP_SESSION_ID_CACHE.set(sessionCacheKey, returnedMcpSessionId);
      }

      if (res.status === 401 && !refreshed && options?.allowRefresh && options.sessionId) {
        refreshed = true;
        const nextTokens = await refreshSwiggyAccessToken(options.sessionId);
        if (nextTokens?.accessToken) {
          token = nextTokens.accessToken;
          logMcpEvent("info", "token_refreshed", { server, method });
          continue;
        }
      }

      if (res.status >= 500 && attempt < 2) {
        logMcpEvent("warn", "transient_server_error", { server, method, status: res.status, attempt });
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
        continue;
      }

      if (!res.ok) {
        return {
          ok: false,
          statusCode: res.status,
          error:
            res.status === 401
              ? "Swiggy MCP authentication failed or token expired (HTTP 401)."
              : `Swiggy MCP HTTP ${res.status}`,
        };
      }

      if (options?.isNotification) {
        return { ok: true };
      }

      const raw = await res.text();
      const rpc = parseSseOrJson(raw) as {
        error?: { code?: number; message?: string };
        result?: T;
      };

      if (rpc.error) {
        return {
          ok: false,
          error: rpc.error.message ?? `MCP RPC error (${rpc.error.code ?? "unknown"})`,
        };
      }

      return { ok: true, result: rpc.result };
    } catch (err) {
      if (attempt < 2) {
        await new Promise((r) => setTimeout(r, 300 * (attempt + 1)));
        continue;
      }
      logMcpEvent("error", "rpc_network_failure", {
        server,
        method,
        message: err instanceof Error ? err.message : "Unknown error",
      });
      return {
        ok: false,
        error: err instanceof Error ? err.message : "Network error calling Swiggy MCP",
      };
    }
  }

  return { ok: false, error: "Max retries exceeded" };
}

export async function initializeSwiggyMcpSession(
  server: SwiggyMcpServer,
  accessToken: string,
  sessionId?: string
): Promise<{ ok: true; init: McpInitializeResult } | { ok: false; error: string; statusCode?: number }> {
  const initRes = await rpcPost<McpInitializeResult>(
    server,
    "initialize",
    {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "swiggy-campus-mealloop", version: "1.0.0" },
    },
    accessToken,
    { sessionId, allowRefresh: true }
  );

  if (!initRes.ok || !initRes.result) {
    return {
      ok: false,
      error: initRes.ok ? "Empty initialize response" : initRes.error,
      statusCode: initRes.ok ? undefined : initRes.statusCode,
    };
  }

  await rpcPost(server, "notifications/initialized", undefined, accessToken, {
    isNotification: true,
    sessionId,
  });

  logMcpEvent("info", "mcp_initialized", {
    server,
    protocolVersion: initRes.result.protocolVersion,
    serverName: initRes.result.serverInfo?.name,
  });

  return { ok: true, init: initRes.result };
}

export async function discoverSwiggyTools(
  server: SwiggyMcpServer,
  accessToken: string,
  sessionId?: string
): Promise<{ ok: true; tools: McpToolDefinition[] } | { ok: false; error: string }> {
  const cacheKey = `${server}:${sessionId ?? "env"}`;
  const cached = TOOL_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.cachedAt < CACHE_TTL_MS) {
    return { ok: true, tools: cached.tools };
  }

  const listRes = await rpcPost<{ tools?: McpToolDefinition[] }>(
    server,
    "tools/list",
    {},
    accessToken,
    { sessionId, allowRefresh: true }
  );

  if (!listRes.ok) {
    return { ok: false, error: listRes.error };
  }

  const tools = listRes.result?.tools ?? [];
  TOOL_CACHE.set(cacheKey, { tools, cachedAt: Date.now() });
  logMcpEvent("info", "tools_discovered", { server, count: tools.length });
  return { ok: true, tools };
}

function validateArgsAgainstSchema(
  args: Record<string, unknown>,
  schema?: McpToolSchema
): string | null {
  if (!schema) return null;
  for (const reqKey of schema.required ?? []) {
    if (args[reqKey] === undefined || args[reqKey] === null || args[reqKey] === "") {
      return `Missing required MCP tool argument: "${reqKey}"`;
    }
  }
  if (schema.properties) {
    for (const [k, v] of Object.entries(args)) {
      const prop = schema.properties[k];
      if (!prop?.type || v === undefined || v === null) continue;
      if (prop.type === "string" && typeof v !== "string") {
        return `Invalid type for "${k}": expected string`;
      }
      if ((prop.type === "number" || prop.type === "integer") && typeof v !== "number") {
        return `Invalid type for "${k}": expected number`;
      }
      if (prop.type === "boolean" && typeof v !== "boolean") {
        return `Invalid type for "${k}": expected boolean`;
      }
      if (prop.type === "array" && !Array.isArray(v)) {
        return `Invalid type for "${k}": expected array`;
      }
    }
  }
  return null;
}

export async function callSwiggyMcpTool<T = unknown>(
  server: SwiggyMcpServer,
  toolName: string,
  args: Record<string, unknown>,
  accessToken?: string,
  sessionId?: string
): Promise<McpCallResult<T>> {
  const timestamp = new Date().toISOString();
  if (!accessToken) {
    return {
      live: false,
      server,
      tool: toolName,
      error: "Not authenticated with Swiggy MCP. Complete OAuth 2.1 login first.",
      timestamp,
    };
  }

  // Dynamically discover tools & validate inputSchema before execution
  const discovered = await discoverSwiggyTools(server, accessToken, sessionId);
  if (!discovered.ok) {
    return {
      live: false,
      server,
      tool: toolName,
      error: discovered.error,
      timestamp,
    };
  }

  const toolDef = discovered.tools.find((t) => t.name === toolName);
  if (!toolDef) {
    return {
      live: false,
      server,
      tool: toolName,
      error: `Tool "${toolName}" is not exposed by Swiggy ${server} MCP for this account.`,
      timestamp,
    };
  }

  const validationError = validateArgsAgainstSchema(args, toolDef.inputSchema);
  if (validationError) {
    return {
      live: false,
      server,
      tool: toolName,
      error: validationError,
      timestamp,
    };
  }

  const callRes = await rpcPost<{
    isError?: boolean;
    structuredContent?: T;
    content?: { text?: string }[];
  }>(
    server,
    "tools/call",
    { name: toolName, arguments: args },
    accessToken,
    { sessionId, allowRefresh: true }
  );

  if (!callRes.ok) {
    return {
      live: false,
      server,
      tool: toolName,
      error: callRes.error,
      statusCode: callRes.statusCode,
      timestamp,
    };
  }

  if (callRes.result?.isError) {
    return {
      live: false,
      server,
      tool: toolName,
      error: callRes.result.content?.[0]?.text ?? "Swiggy MCP tool returned an error",
      timestamp,
    };
  }

  let data = callRes.result?.structuredContent;
  if (data === undefined && callRes.result?.content?.[0]?.text) {
    try {
      data = JSON.parse(callRes.result.content[0].text) as T;
    } catch {
      data = callRes.result.content[0].text as unknown as T;
    }
  }

  logMcpEvent("info", "tool_call_success", { server, tool: toolName });
  return {
    live: true,
    server,
    tool: toolName,
    data,
    timestamp,
  };
}
