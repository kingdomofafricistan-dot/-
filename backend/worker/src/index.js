const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}

function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean);
  if (origin && !allowed.includes(origin)) return null;
  const headers = {
    "access-control-allow-methods": "GET,POST,OPTIONS",
    "access-control-allow-headers": "authorization,content-type",
    "access-control-max-age": "600",
    "vary": "Origin"
  };
  if (origin) headers["access-control-allow-origin"] = origin;
  return headers;
}

function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function encodeJson(value) {
  return base64url(new TextEncoder().encode(JSON.stringify(value)));
}

async function signLiveKitToken(env, user, roomName) {
  const now = Math.floor(Date.now() / 1000);
  const header = encodeJson({ alg: "HS256", typ: "JWT" });
  const payload = encodeJson({
    iss: env.LIVEKIT_API_KEY,
    sub: user.id,
    name: user.email || "Africistan Connect member",
    nbf: now - 5,
    exp: now + 600,
    video: {
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true
    }
  });
  const unsigned = header + "." + payload;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.LIVEKIT_API_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(unsigned));
  return unsigned + "." + base64url(new Uint8Array(signature));
}

async function authenticateUser(request, env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    throw Object.assign(new Error("Authentication service is not configured"), { status: 503 });
  }
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ") || authorization.length < 20) {
    throw Object.assign(new Error("Authentication required"), { status: 401 });
  }

  // Ask Supabase Auth to validate the session token. This supports the project's
  // active signing-key configuration without exposing any signing secret here.
  const response = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", {
    headers: {
      apikey: env.SUPABASE_PUBLISHABLE_KEY,
      authorization,
      accept: "application/json"
    }
  });
  if (!response.ok) throw Object.assign(new Error("Invalid or expired session"), { status: 401 });
  const user = await response.json();
  if (!user || !UUID.test(user.id || "")) {
    throw Object.assign(new Error("Invalid user identity"), { status: 401 });
  }
  return { id: user.id, email: user.email || null };
}

async function authorizeRoom(request, env, user, workspaceId, roomId) {
  const url = new URL(env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/rooms");
  url.searchParams.set("select", "id,workspace_id,slug");
  url.searchParams.set("id", "eq." + roomId);
  url.searchParams.set("workspace_id", "eq." + workspaceId);
  const response = await fetch(url, {
    headers: {
      apikey: env.SUPABASE_PUBLISHABLE_KEY,
      authorization: request.headers.get("Authorization"),
      accept: "application/json"
    }
  });
  if (!response.ok) {
    throw Object.assign(new Error("Unable to verify room membership"), { status: 503 });
  }
  const rooms = await response.json();
  if (!Array.isArray(rooms) || rooms.length !== 1) {
    throw Object.assign(new Error("You are not authorized to join this room"), { status: 403 });
  }
  return rooms[0];
}

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (!headers) return json({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") {
      return json({
        ok: true,
        service: "Africistan Connect API",
        version: "0.2.0",
        authConfigured: Boolean(env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY),
        meetingsConfigured: Boolean(env.LIVEKIT_API_KEY && env.LIVEKIT_API_SECRET && env.LIVEKIT_URL)
      }, 200, headers);
    }

    if (url.pathname === "/api/meeting-token" && request.method === "POST") {
      try {
        const user = await authenticateUser(request, env);
        if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET || !env.LIVEKIT_URL) {
          return json({ error: "Meeting service is not configured yet" }, 503, headers);
        }
        const body = await request.json();
        const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : "";
        const roomId = typeof body.roomId === "string" ? body.roomId : "";
        if (!UUID.test(workspaceId) || !UUID.test(roomId)) {
          return json({ error: "Valid workspaceId and roomId are required" }, 400, headers);
        }

        // The Supabase query uses the caller's JWT, so database RLS—not a
        // client-supplied role—decides whether the user belongs to this room.
        const room = await authorizeRoom(request, env, user, workspaceId, roomId);
        const liveKitRoom = "afc-" + room.workspace_id + "-" + room.id;
        const token = await signLiveKitToken(env, user, liveKitRoom);
        return json({ token, serverUrl: env.LIVEKIT_URL, room: liveKitRoom }, 200, headers);
      } catch (error) {
        const status = error.status || 500;
        return json({ error: status === 500 ? "Request failed" : error.message }, status, headers);
      }
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
