import { createRemoteJWKSet, jwtVerify } from "jose";
import { AccessToken } from "livekit-server-sdk";

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...headers }
  });
}

function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = env.ALLOWED_ORIGIN || "";
  if (origin && origin !== allowed) return {};
  return {
    "access-control-allow-origin": origin || allowed,
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "authorization,content-type",
    "vary": "Origin"
  };
}

async function requireUser(request, env) {
  const header = request.headers.get("Authorization") || "";
  if (!header.startsWith("Bearer ")) throw new Error("Authentication required");
  if (!env.SUPABASE_URL) throw new Error("Server authentication is not configured");
  const issuer = env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1";
  const jwks = createRemoteJWKSet(new URL(issuer + "/.well-known/jwks.json"));
  const { payload } = await jwtVerify(header.slice(7), jwks, {
    issuer,
    audience: "authenticated"
  });
  if (!payload.sub) throw new Error("Invalid user identity");
  return { id: payload.sub, email: payload.email || null };
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "Africistan Connect API", version: "0.1.0" }, 200, headers);
    }

    if (url.pathname === "/api/meeting-token" && request.method === "POST") {
      try {
        const user = await requireUser(request, env);
        if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET || !env.LIVEKIT_URL) {
          return json({ error: "Meeting service is not configured yet" }, 503, headers);
        }

        const body = await request.json();
        const room = typeof body.room === "string" ? body.room.trim() : "";
        if (!/^[a-zA-Z0-9_-]{3,64}$/.test(room)) {
          return json({ error: "Invalid room name" }, 400, headers);
        }

        // TODO: Check Supabase workspace membership and room permissions here
        // before production use. Never trust a client-provided role.
        const token = new AccessToken(env.LIVEKIT_API_KEY, env.LIVEKIT_API_SECRET, {
          identity: user.id,
          ttl: "10m",
          metadata: JSON.stringify({ email: user.email })
        });
        token.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true, canPublishData: true });
        return json({ token: await token.toJwt(), serverUrl: env.LIVEKIT_URL }, 200, headers);
      } catch (error) {
        return json({ error: error.message || "Request failed" }, 401, headers);
      }
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
