const BT = { lat: 21.87, lon: 33.74 };
const MAX_RADIUS_NM = 250;
const CACHE_TTL = 45;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers }
  });
}
function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "https://kingdomofafricistan-dot.github.io").split(",").map(x => x.trim());
  if (origin && !allowed.includes(origin)) return null;
  return {
    "access-control-allow-origin": origin || allowed[0],
    "access-control-allow-methods": "GET,OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    "vary": "Origin"
  };
}
const rad = n => n * Math.PI / 180;
function distanceKm(aLat, aLon, bLat, bLon) {
  const dLat = rad(bLat - aLat), dLon = rad(bLon - aLon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(x));
}
function validCoord(v, min, max) { return Number.isFinite(v) && v >= min && v <= max; }
function normalizeAircraft(a) {
  if (!a || !validCoord(Number(a.lat), -90, 90) || !validCoord(Number(a.lon), -180, 180)) return null;
  return {
    hex: String(a.hex || "").toLowerCase(),
    flight: String(a.flight || "").trim(),
    lat: Number(a.lat), lon: Number(a.lon),
    alt_baro: a.alt_baro ?? null, alt_geom: a.alt_geom ?? null,
    gs: Number.isFinite(Number(a.gs)) ? Number(a.gs) : null,
    track: Number.isFinite(Number(a.track)) ? Number(a.track) : null,
    baro_rate: Number.isFinite(Number(a.baro_rate)) ? Number(a.baro_rate) : null,
    seen: Number.isFinite(Number(a.seen)) ? Number(a.seen) : null,
    seen_pos: Number.isFinite(Number(a.seen_pos)) ? Number(a.seen_pos) : null,
    r: a.r || null, t: a.t || null, category: a.category || null,
    squawk: a.squawk || null, emergency: a.emergency || null
  };
}
async function getAircraft(lat, lon, dist, ctx) {
  const keyLat = (Math.round(lat * 2) / 2).toFixed(1);
  const keyLon = (Math.round(lon * 2) / 2).toFixed(1);
  const cacheKey = new Request("https://radar-cache.internal/aircraft?lat=" + keyLat + "&lon=" + keyLon + "&dist=" + dist);
  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) return { response: cached, cached: true };
  const upstream = "https://api.adsb.lol/v2/lat/" + encodeURIComponent(keyLat) + "/lon/" + encodeURIComponent(keyLon) + "/dist/" + dist;
  const res = await fetch(upstream, { headers: { "accept": "application/json", "user-agent": "AfricistanRadar/2.0 (live ADS-B display)" }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error("ADS-B provider returned HTTP " + res.status);
  const raw = await res.json();
  const aircraft = (Array.isArray(raw.ac) ? raw.ac : []).map(normalizeAircraft).filter(Boolean);
  const payload = {
    source: "adsb.lol",
    source_time: raw.now ? new Date(Number(raw.now)).toISOString() : new Date().toISOString(),
    fetched_at: new Date().toISOString(),
    total: Number.isFinite(Number(raw.total)) ? Number(raw.total) : aircraft.length,
    aircraft
  };
  const response = new Response(JSON.stringify(payload), { headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=" + CACHE_TTL } });
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return { response, cached: false, payload };
}
async function recordNearEvents(env, aircraft) {
  if (!env.RADAR_DB) return;
  const now = new Date().toISOString();
  const stmt = env.RADAR_DB.prepare(
    "INSERT INTO radar_events (hex, callsign, latitude, longitude, distance_km, created_at) " +
    "SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (" +
    "SELECT 1 FROM radar_events WHERE hex = ? AND created_at >= datetime('now', '-30 minutes'))"
  );
  const jobs = aircraft.filter(a => a.seen_pos !== null && a.seen_pos <= 90)
    .map(a => ({ a, d: distanceKm(a.lat, a.lon, BT.lat, BT.lon) }))
    .filter(x => x.d <= 45)
    .map(({a,d}) => stmt.bind(a.hex, a.flight || null, a.lat, a.lon, Math.round(d * 10) / 10, now, a.hex).run());
  if (jobs.length) await Promise.all(jobs);
}
export default {
  async fetch(request, env, ctx) {
    const headers = cors(request, env);
    if (!headers) return json({ error: "Origin not allowed" }, 403);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (request.method !== "GET") return json({ error: "Method not allowed" }, 405, headers);
    if (url.pathname === "/api/health") {
      return json({ ok: true, service: "Africistan Radar API", version: "2.0.0", provider: "adsb.lol", database: !!env.RADAR_DB, max_radius_nm: MAX_RADIUS_NM }, 200, headers);
    }
    if (url.pathname === "/api/aircraft") {
      const lat = Number(url.searchParams.get("lat")), lon = Number(url.searchParams.get("lon"));
      const dist = Number(url.searchParams.get("dist") || MAX_RADIUS_NM);
      if (!validCoord(lat, -90, 90) || !validCoord(lon, -180, 180) || !Number.isInteger(dist) || dist < 1 || dist > MAX_RADIUS_NM) {
        return json({ error: "Valid lat/lon and integer dist from 1 to 250 are required." }, 400, headers);
      }
      try {
        const result = await getAircraft(lat, lon, dist, ctx);
        if (result.payload) ctx.waitUntil(recordNearEvents(env, result.payload.aircraft).catch(() => {}));
        const body = new Response(result.response.body, { status: 200, headers: { ...headers, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-radar-cache": result.cached ? "HIT" : "MISS" } });
        return body;
      } catch (e) {
        return json({ error: "Live ADS-B data is temporarily unavailable.", detail: e.message, source: "adsb.lol" }, 502, headers);
      }
    }
    if (url.pathname === "/api/events") {
      if (!env.RADAR_DB) return json({ events: [], database: false }, 200, headers);
      try {
        const result = await env.RADAR_DB.prepare("SELECT id, hex, callsign, latitude, longitude, distance_km, created_at FROM radar_events ORDER BY id DESC LIMIT 50").all();
        return json({ events: result.results || [], database: true }, 200, headers);
      } catch (e) {
        return json({ error: "Event history unavailable", detail: e.message }, 503, headers);
      }
    }
    return json({ error: "Not found" }, 404, headers);
  }
};