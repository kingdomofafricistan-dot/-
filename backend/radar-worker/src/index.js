const BT = { lat: 21.87, lon: 33.74 };
const MAX_RADIUS_NM = 250;
const CACHE_SECONDS = 90;
const DAILY_UPSTREAM_BUDGET = 400;

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
}
function cors(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "https://kingdomofafricistan-dot.github.io").split(",").map(x => x.trim());
  if (origin && !allowed.includes(origin)) return null;
  return { "access-control-allow-origin": origin || allowed[0], "access-control-allow-methods": "GET,OPTIONS", "access-control-allow-headers": "content-type", "access-control-max-age": "86400", "vary": "Origin" };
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
    hex: String(a.hex || "").toLowerCase(), flight: String(a.flight || "").trim(),
    lat: Number(a.lat), lon: Number(a.lon), alt_baro: a.alt_baro ?? null, alt_geom: a.alt_geom ?? null,
    gs: Number.isFinite(Number(a.gs)) ? Number(a.gs) : null,
    track: Number.isFinite(Number(a.track)) ? Number(a.track) : null,
    baro_rate: Number.isFinite(Number(a.baro_rate)) ? Number(a.baro_rate) : null,
    seen: Number.isFinite(Number(a.seen)) ? Number(a.seen) : null,
    seen_pos: Number.isFinite(Number(a.seen_pos)) ? Number(a.seen_pos) : null,
    r: a.r || null, t: a.t || null, category: a.category || null, squawk: a.squawk || null, emergency: a.emergency || null
  };
}
async function getAircraft(env, lat, lon, dist) {
  const keyLat = (Math.round(lat * 2) / 2).toFixed(1);
  const keyLon = (Math.round(lon * 2) / 2).toFixed(1);
  const cacheKey = keyLat + ":" + keyLon + ":" + dist;
  const now = Math.floor(Date.now() / 1000);
  const cached = await env.RADAR_DB.prepare("SELECT payload, fetched_at FROM radar_cache WHERE cache_key = ?").bind(cacheKey).first();
  if (cached && now - Number(cached.fetched_at) <= CACHE_SECONDS) {
    return { payload: JSON.parse(cached.payload), cached: true, stale: false };
  }
  const day = new Date().toISOString().slice(0, 10);
  const budget = await env.RADAR_DB.prepare(
    "INSERT INTO provider_usage (day, calls) VALUES (?, 1) " +
    "ON CONFLICT(day) DO UPDATE SET calls = calls + 1 WHERE calls < ? RETURNING calls"
  ).bind(day, DAILY_UPSTREAM_BUDGET).all();
  if (!budget.results || !budget.results.length) {
    if (cached && now - Number(cached.fetched_at) <= 600) {
      return { payload: JSON.parse(cached.payload), cached: true, stale: true };
    }
    const err = new Error("تم بلوغ سقف الاستعلام اليومي الوقائي لمصدر ADS-B.");
    err.status = 429;
    throw err;
  }
  const upstream = "https://api.adsb.lol/v2/lat/" + encodeURIComponent(keyLat) + "/lon/" + encodeURIComponent(keyLon) + "/dist/" + dist;
  const res = await fetch(upstream, { headers: { "accept": "application/json", "user-agent": "AfricistanRadar/2.0 (live ADS-B display)" }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) {
    const err = new Error("ADS-B provider returned HTTP " + res.status);
    err.status = 502;
    throw err;
  }
  const raw = await res.json();
  const aircraft = (Array.isArray(raw.ac) ? raw.ac : []).map(normalizeAircraft).filter(Boolean);
  const payload = {
    source: "adsb.lol", source_time: raw.now ? new Date(Number(raw.now)).toISOString() : new Date().toISOString(),
    fetched_at: new Date().toISOString(), total: Number.isFinite(Number(raw.total)) ? Number(raw.total) : aircraft.length,
    aircraft, stale: false
  };
  await env.RADAR_DB.prepare(
    "INSERT INTO radar_cache (cache_key, payload, fetched_at) VALUES (?, ?, ?) " +
    "ON CONFLICT(cache_key) DO UPDATE SET payload = excluded.payload, fetched_at = excluded.fetched_at"
  ).bind(cacheKey, JSON.stringify(payload), now).run();
  return { payload, cached: false, stale: false };
}
async function recordNearEvents(env, aircraft) {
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
      return json({ ok: true, service: "Africistan Radar API", version: "2.0.0", provider: "adsb.lol", database: !!env.RADAR_DB, max_radius_nm: MAX_RADIUS_NM, daily_upstream_budget: DAILY_UPSTREAM_BUDGET }, 200, headers);
    }
    if (url.pathname === "/api/aircraft") {
      const lat = Number(url.searchParams.get("lat")), lon = Number(url.searchParams.get("lon"));
      const dist = Number(url.searchParams.get("dist") || MAX_RADIUS_NM);
      if (!validCoord(lat, -90, 90) || !validCoord(lon, -180, 180) || !Number.isInteger(dist) || dist < 1 || dist > MAX_RADIUS_NM) {
        return json({ error: "Valid lat/lon and integer dist from 1 to 250 are required." }, 400, headers);
      }
      try {
        const result = await getAircraft(env, lat, lon, dist);
        ctx.waitUntil(recordNearEvents(env, result.payload.aircraft).catch(() => {}));
        return json({ ...result.payload, cached: result.cached, stale: result.stale }, 200, headers);
      } catch (e) {
        return json({ error: e.message || "Live ADS-B data is temporarily unavailable.", source: "adsb.lol" }, e.status || 502, headers);
      }
    }
    if (url.pathname === "/api/events") {
      try {
        const result = await env.RADAR_DB.prepare("SELECT id, hex, callsign, latitude, longitude, distance_km, created_at FROM radar_events ORDER BY id DESC LIMIT 50").all();
        return json({ events: result.results || [], database: true }, 200, headers);
      } catch (e) { return json({ error: "Event history unavailable", detail: e.message }, 503, headers); }
    }
    return json({ error: "Not found" }, 404, headers);
  }
};