const INDEX_HTML = "<!doctype html>\n<html lang=\"ar\" dir=\"rtl\">\n<head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#07100d\"><meta name=\"description\" content=\"رادار أفريقستان 2.0 — متابعة بيانات الطيران المدني الحية من مصادر ADS-B المفتوحة\">\n<title>رادار أفريقستان 2.0</title>\n<link rel=\"stylesheet\" href=\"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css\">\n<style>\n:root{color-scheme:dark;--bg:#07100d;--panel:#0c1713ee;--line:#d4af3745;--gold:#d4af37;--green:#22c55e;--red:#ef4444;--text:#e5eee8;--muted:#91a49a}\n*{box-sizing:border-box}html,body,#map{width:100%;height:100%;margin:0;background:var(--bg);color:var(--text);font-family:system-ui,-apple-system,\"Segoe UI\",sans-serif}body{overflow:hidden}#map{position:fixed;inset:0;z-index:1}\n.top{position:fixed;z-index:500;top:10px;left:10px;right:10px;display:flex;align-items:center;gap:9px;flex-wrap:wrap;padding:10px 12px;background:var(--panel);border:1px solid var(--line);border-radius:13px;box-shadow:0 10px 30px #0008;backdrop-filter:blur(12px)}\n.brand{display:flex;align-items:center;gap:8px;margin-left:auto;min-width:180px}.mark{width:34px;height:34px;border:1px solid var(--gold);border-radius:9px;display:grid;place-items:center;color:var(--gold);font-size:11px;font-weight:900}.brand b{display:block;font-size:13px;color:#f1d98d}.brand small{display:block;font-size:9px;color:var(--muted);margin-top:2px}\n.status{font-size:10px;color:var(--muted);display:flex;align-items:center;gap:6px}.dot{width:8px;height:8px;border-radius:50%;background:#64748b}.dot.live{background:var(--green);box-shadow:0 0 10px #22c55e88}.dot.err{background:var(--red)}\n.btn,input{font:inherit}.btn{border:1px solid var(--line);background:#d4af3717;color:#f1d98d;padding:8px 11px;border-radius:8px;font-size:10px;font-weight:750;cursor:pointer}.btn:hover{background:#d4af3730}.btn.primary{background:var(--gold);color:#111;border-color:var(--gold)}.search{width:min(230px,45vw);background:#0008;border:1px solid #ffffff25;border-radius:8px;padding:8px 10px;color:#fff;font-size:11px;outline:none}\n.panel{position:fixed;z-index:450;top:88px;left:10px;bottom:10px;width:min(340px,calc(100vw - 20px));max-height:calc(100dvh - 98px);overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 35px #0009;backdrop-filter:blur(12px);transition:transform .2s}\n.panel-head{padding:13px;border-bottom:1px solid #ffffff14;display:flex;align-items:center;justify-content:space-between;gap:8px}.panel-head b{font-size:12px;color:#f1d98d}.panel-head small{font-size:9px;color:var(--muted)}\n.summary{display:grid;grid-template-columns:repeat(2,1fr);gap:7px;padding:10px}.metric{background:#0005;border:1px solid #ffffff12;border-radius:9px;padding:9px}.metric small{display:block;color:var(--muted);font-size:9px}.metric strong{display:block;color:#f1d98d;font-size:16px;margin-top:4px}\n.section{padding:11px 12px;border-top:1px solid #ffffff12}.section h3{font-size:10px;color:#f1d98d;margin:0 0 9px}\n.list{display:grid;gap:6px}.aircraft{width:100%;text-align:right;border:1px solid #ffffff15;background:#ffffff06;border-radius:9px;padding:9px;color:var(--text);cursor:pointer}.aircraft:hover,.aircraft.selected{border-color:var(--gold);background:#d4af3715}.aircraft .line{display:flex;justify-content:space-between;gap:8px}.aircraft b{font-size:11px}.aircraft small{font-size:9px;color:var(--muted)}\n.details{display:none;padding:11px;border-top:1px solid #ffffff18}.details.show{display:block}.detail-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.detail{background:#0005;border-radius:7px;padding:7px}.detail small{display:block;color:var(--muted);font-size:8px}.detail b{display:block;font-size:11px;margin-top:3px;direction:ltr;text-align:right}\n.notice{margin:10px;padding:9px 10px;border:1px solid #d4af3744;border-radius:9px;color:#cbd5cf;font-size:9px;line-height:1.7}.notice.error{border-color:#ef444477;color:#fecaca}.notice.good{border-color:#22c55e66;color:#bbf7d0}\n.footer{padding:10px 12px;color:#8b9a91;font-size:8px;line-height:1.6;border-top:1px solid #ffffff12}.leaflet-control-attribution{font-size:9px!important}\n.pilot{width:24px;height:24px;border-radius:50%;border:1px solid #07100d;background:#d4af37;color:#08100c;display:grid;place-items:center;font-size:13px;font-weight:900;box-shadow:0 0 10px #d4af3766}\n.pilot.stale{background:#94a3b8}.pilot.near{background:#ef4444;color:white}\n.legend{position:fixed;z-index:400;right:10px;bottom:20px;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:8px 10px;font-size:9px;color:var(--muted);display:grid;gap:5px}.legend span{display:flex;align-items:center;gap:6px}.swatch{width:8px;height:8px;border-radius:50%;background:var(--gold)}\n@media(max-width:650px){.top{top:6px;left:6px;right:6px;padding:8px;gap:6px}.brand{min-width:unset;flex:1}.brand small{display:none}.brand b{font-size:11px}.mark{width:30px;height:30px}.status{width:100%;order:3}.search{width:100%;order:4}.top .btn{padding:7px 8px;font-size:9px}.panel{top:auto;left:6px;right:6px;bottom:6px;width:auto;max-height:42dvh;border-radius:13px}.panel.collapsed{transform:translateY(calc(100% - 44px))}.panel-head{padding:9px 12px}.summary{grid-template-columns:repeat(4,1fr);padding:7px}.metric{padding:6px}.metric strong{font-size:13px}.section{padding:8px 10px}.list{grid-template-columns:repeat(2,minmax(0,1fr))}.aircraft{padding:7px}.details{padding:8px}.legend{bottom:calc(42dvh + 14px);right:7px}}\n</style>\n</head>\n<body>\n<div id=\"map\" aria-label=\"خريطة رصد الطائرات\"></div>\n<header class=\"top\">\n <div class=\"brand\"><div class=\"mark\">AFR</div><div><b>رادار أفريقستان 2.0</b><small>منظومة متابعة الطيران المدني • تغطية عالمية قابلة للتصفح</small></div></div>\n <div class=\"status\"><i class=\"dot\" id=\"dot\"></i><span id=\"status\">بانتظار تحديد منطقة الرصد</span><span id=\"updated\"></span></div>\n <input class=\"search\" id=\"search\" placeholder=\"بحث بالنداء أو ICAO24...\" autocomplete=\"off\">\n <button class=\"btn\" id=\"refresh\">تحديث البيانات</button><button class=\"btn\" id=\"bt\">بئر طويل</button>\n</header>\n<aside class=\"panel\" id=\"panel\">\n <div class=\"panel-head\"><div><b>لوحة الرصد</b><br><small id=\"scope\">قرّب الخريطة لاختيار منطقة الرصد</small></div><button class=\"btn\" id=\"collapse\">طيّ</button></div>\n <div class=\"summary\">\n  <div class=\"metric\"><small>الطائرات المرصودة</small><strong id=\"count\">—</strong></div>\n  <div class=\"metric\"><small>قريبة من بئر طويل</small><strong id=\"nearCount\">0</strong></div>\n  <div class=\"metric\"><small>مصدر البيانات</small><strong style=\"font-size:11px\">ADS-B</strong></div>\n  <div class=\"metric\"><small>نطاق الاستعلام</small><strong>250 NM</strong></div>\n </div>\n <div class=\"notice\" id=\"notice\">الخريطة عالمية. قرّب إلى منطقة جغرافية لطلب بيانات الطائرات الحية. لا توجد أي بيانات محاكاة.</div>\n <div class=\"section\"><h3>الطائرات في النطاق الحالي</h3><div class=\"list\" id=\"aircraftList\"><small style=\"color:var(--muted)\">لم تُحمّل بيانات بعد.</small></div></div>\n <div class=\"details\" id=\"details\"><h3 id=\"dTitle\" style=\"color:#f1d98d;font-size:12px;margin:0 0 8px\">تفاصيل الطائرة</h3><div class=\"detail-grid\" id=\"detailGrid\"></div></div>\n <div class=\"section\"><h3>آخر تنبيهات بئر طويل</h3><div id=\"events\" style=\"font-size:9px;color:var(--muted)\">لا توجد تنبيهات مسجلة.</div></div>\n <div class=\"footer\">مصدر الرصد: <a href=\"https://www.adsb.lol/docs/open-data/api\" target=\"_blank\" rel=\"noopener\" style=\"color:#d4af37\">adsb.lol</a> — بيانات ADS-B مفتوحة بترخيص ODbL 1.0. التغطية تعتمد على أجهزة الاستقبال المتعاونة وقد تكون غير مكتملة. هذا النظام للمتابعة المعلوماتية وليس للتحكم في الحركة الجوية.</div>\n</aside>\n<div class=\"legend\"><span><i class=\"swatch\"></i> بيانات حديثة</span><span><i class=\"swatch\" style=\"background:#94a3b8\"></i> بيانات قديمة نسبيًا</span><span><i class=\"swatch\" style=\"background:#ef4444\"></i> قرب جغرافي من بئر طويل</span></div>\n<script src=\"https://unpkg.com/leaflet@1.9.4/dist/leaflet.js\"></script>\n<script>\n(()=>{\n\"use strict\";\nconst API=location.origin;\nconst BT=[21.87,33.74], $=id=>document.getElementById(id);\nconst map=L.map(\"map\",{zoomControl:false,worldCopyJump:true}).setView([22,10],3);\nL.control.zoom({position:\"bottomright\"}).addTo(map);\nL.tileLayer(\"https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png\",{maxZoom:18,attribution:'&copy; OpenStreetMap &copy; CARTO'}).addTo(map);\nconst planes=L.layerGroup().addTo(map);\nL.circle(BT,{radius:45000,color:\"#22c55e\",weight:1,dashArray:\"5 6\",fillOpacity:.04}).addTo(map);\nL.circleMarker(BT,{radius:6,color:\"#07100d\",weight:2,fillColor:\"#22c55e\",fillOpacity:1}).addTo(map).bindTooltip(\"بئر طويل\");\nlet fleet=[],selected=null,lastQuery=null,lastRequestAt=0,timer=null,requestBusy=false,events=[];\nconst rad=x=>x*Math.PI/180;\nfunction distanceKm(a,b){const R=6371,dLat=rad(b[0]-a[0]),dLon=rad(b[1]-a[1]),x=Math.sin(dLat/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dLon/2)**2;return 2*R*Math.asin(Math.sqrt(x))}\nfunction fmt(v,unit=\"\"){return v===null||v===undefined||v===\"\"?\"غير متاح\":String(v)+unit}\nfunction ageText(sec){if(!Number.isFinite(sec))return\"غير معروف\";return sec<60?Math.round(sec)+\" ثانية\":Math.round(sec/60)+\" دقيقة\"}\nfunction isNear(p){return Number.isFinite(p.seen_pos)&&p.seen_pos<=90&&distanceKm([p.lat,p.lon],BT)<=45}\nfunction markerIcon(p){const near=isNear(p),stale=(p.seen_pos??p.seen??999)>30;return L.divIcon({className:\"\",iconSize:[24,24],iconAnchor:[12,12],html:'<div class=\"pilot '+(near?\"near\":stale?\"stale\":\"\")+'\">✈</div>'})}\nfunction setStatus(kind,msg){$(\"dot\").className=\"dot\"+(kind===\"live\"?\" live\":kind===\"err\"?\" err\":\"\");$(\"status\").textContent=msg}\nfunction draw(){\n planes.clearLayers();\n const q=$(\"search\").value.trim().toLowerCase();\n const visible=fleet.filter(p=>!q||String(p.flight||\"\").toLowerCase().includes(q)||String(p.hex||\"\").toLowerCase().includes(q));\n visible.forEach(p=>{if(!Number.isFinite(p.lat)||!Number.isFinite(p.lon))return;const m=L.marker([p.lat,p.lon],{icon:markerIcon(p)}).addTo(planes);m.on(\"click\",()=>showDetails(p));});\n $(\"count\").textContent=visible.length;\n $(\"nearCount\").textContent=visible.filter(isNear).length;\n $(\"aircraftList\").innerHTML=visible.length?visible.slice(0,80).map(p=>'<button class=\"aircraft '+(selected&&selected.hex===p.hex?\"selected\":\"\")+'\" data-hex=\"'+p.hex+'\"><span class=\"line\"><b>'+escapeHtml((p.flight||p.hex||\"بدون نداء\").trim())+'</b><small>'+escapeHtml((p.hex||\"\").toUpperCase())+'</small></span><span class=\"line\" style=\"margin-top:5px\"><small>'+fmt(p.alt_baro===\"ground\"?\"أرضي\":p.alt_baro,\" ft\")+'</small><small>'+fmt(p.gs,\" kt\")+'</small></span></button>').join(\"\"):'<small style=\"color:var(--muted)\">لا توجد طائرات مرصودة في الاستعلام الحالي.</small>';\n document.querySelectorAll(\"[data-hex]\").forEach(b=>b.addEventListener(\"click\",()=>{const p=fleet.find(x=>x.hex===b.dataset.hex);if(p){map.setView([p.lat,p.lon],Math.max(7,map.getZoom()));showDetails(p)}}));\n}\nfunction escapeHtml(s){return String(s).replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]))}\nfunction showDetails(p){selected=p;$(\"details\").classList.add(\"show\");$(\"dTitle\").textContent=(p.flight||p.hex||\"طائرة\").trim()+\" • \"+String(p.hex||\"\").toUpperCase();const rows=[[\"ICAO24\",p.hex],[\"التسجيل\",p.r],[\"نوع الطائرة\",p.t],[\"الارتفاع\",p.alt_baro===\"ground\"?\"على الأرض\":fmt(p.alt_baro,\" ft\")],[\"السرعة الأرضية\",fmt(p.gs,\" kt\")],[\"الاتجاه\",fmt(p.track,\"°\")],[\"معدل الصعود\",fmt(p.baro_rate,\" ft/min\")],[\"آخر رصد للموقع\",ageText(p.seen_pos)],[\"المسافة من بئر طويل\",distanceKm([p.lat,p.lon],BT).toFixed(1)+\" كم\"]];$(\"detailGrid\").innerHTML=rows.map(([k,v])=>'<div class=\"detail\"><small>'+k+'</small><b>'+escapeHtml(fmt(v))+'</b></div>').join(\"\");draw()}\nasync function refresh(force=false){\n if(requestBusy)return;\n if(map.getZoom()<4){setStatus(\"idle\",\"قرّب الخريطة إلى مستوى 4 أو أكثر\");$(\"scope\").textContent=\"يلزم تقريب الخريطة\";return}\n const c=map.getCenter(),lat=Number(c.lat.toFixed(2)),lon=Number(c.lng.toFixed(2)),dist=250;\n if(!force&&lastQuery&&Math.abs(lastQuery.lat-lat)<1.1&&Math.abs(lastQuery.lon-lon)<1.1&&Date.now()-lastRequestAt<240000)return;\n if(Date.now()-lastRequestAt<60000&&!force){$(\"notice\").textContent=\"حماية من تجاوز حدود المصدر: انتظر دقيقة بين طلبات المناطق الجديدة.\";return}\n requestBusy=true;lastRequestAt=Date.now();lastQuery={lat,lon};$(\"scope\").textContent=lat.toFixed(2)+\", \"+lon.toFixed(2)+\" • نصف قطر 250 ميل بحري\";setStatus(\"idle\",\"جارٍ جلب بيانات ADS-B الحية…\");$(\"notice\").className=\"notice\";$(\"notice\").textContent=\"نتصل بمصدر البيانات الحقيقي. قد لا تظهر طائرات إذا لم توجد أجهزة استقبال تغطي هذه المنطقة.\";\n try{\n  const u=API+\"/api/aircraft?lat=\"+lat+\"&lon=\"+lon+\"&dist=\"+dist;\n  const r=await fetch(u,{headers:{Accept:\"application/json\"},cache:\"no-store\"});\n  const d=await r.json();if(!r.ok)throw new Error(d.error||\"HTTP \"+r.status);\n  fleet=Array.isArray(d.aircraft)?d.aircraft:[];draw();\n  const ts=d.source_time?new Date(d.source_time).toLocaleTimeString(\"ar-EG\",{hour:\"2-digit\",minute:\"2-digit\",second:\"2-digit\"}):\"\";\n  $(\"updated\").textContent=ts?\"• \"+ts:\"\";\n  if(d.stale){setStatus(\"err\",\"بيانات مخزنة مؤقتًا\");$(\"notice\").className=\"notice error\";$(\"notice\").textContent=\"المصدر تجاوز سقف الطلبات مؤقتًا؛ نعرض آخر بيانات محفوظة مع توضيح أنها ليست مباشرة. وقت المصدر: \"+(ts||\"غير متاح\")+\".\"}\n  else{setStatus(\"live\",\"بيانات مباشرة • \"+fleet.length+\" طائرة\");$(\"notice\").className=\"notice good\";$(\"notice\").textContent=\"تم استلام بيانات حقيقية من \"+d.source+\". آخر تحديث المصدر: \"+(ts||\"غير متاح\")+\". المعروض ضمن دائرة 250 ميلًا بحريًا من مركز الخريطة.\"}\n  if(selected){const fresh=fleet.find(p=>p.hex===selected.hex);if(fresh)showDetails(fresh);else{$(\"details\").classList.remove(\"show\");selected=null}}\n  await loadEvents();\n }catch(e){setStatus(\"err\",\"تعذر جلب البيانات الحية\");$(\"notice\").className=\"notice error\";$(\"notice\").textContent=\"لم تصل بيانات حقيقية: \"+e.message+\". لا توجد محاكاة بديلة. جرّب لاحقًا أو غيّر المنطقة.\"}\n finally{requestBusy=false}\n}\nasync function loadEvents(){try{const r=await fetch(API+\"/api/events\",{cache:\"no-store\"});if(!r.ok)return;const d=await r.json();events=d.events||[];$(\"events\").innerHTML=events.length?events.slice(0,8).map(e=>'<div style=\"padding:6px 0;border-bottom:1px solid #ffffff12\"><b style=\"color:#fca5a5\">'+escapeHtml(e.callsign||e.hex)+'</b> • '+escapeHtml(e.distance_km)+' كم من بئر طويل<br><small>'+escapeHtml(new Date(e.created_at).toLocaleString(\"ar-EG\"))+'</small></div>').join(\"\"):\"لا توجد تنبيهات مسجلة.\"; }catch(_){}}\nfunction schedule(){clearTimeout(timer);timer=setTimeout(()=>refresh(false),1200)}\n$(\"refresh\").addEventListener(\"click\",()=>refresh(true));$(\"bt\").addEventListener(\"click\",()=>{map.setView(BT,7);refresh(true)});$(\"search\").addEventListener(\"input\",draw);$(\"search\").addEventListener(\"keydown\",e=>{if(e.key===\"Enter\"){const p=fleet.find(x=>(x.flight||\"\").toLowerCase().includes(e.target.value.toLowerCase())||(x.hex||\"\").toLowerCase()===e.target.value.toLowerCase());if(p){map.setView([p.lat,p.lon],8);showDetails(p)}}});\n$(\"collapse\").addEventListener(\"click\",()=>{$(\"panel\").classList.toggle(\"collapsed\");$(\"collapse\").textContent=$(\"panel\").classList.contains(\"collapsed\")?\"فتح\":\"طيّ\"});\nmap.on(\"moveend zoomend\",schedule);\nsetInterval(()=>{if(map.getZoom()>=4)refresh(false)},300000);\nsetStatus(\"idle\",\"الخريطة العالمية جاهزة\");loadEvents();\n})();\n</script>\n</body></html>";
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
    "SELECT 1 FROM radar_events WHERE hex = ? AND datetime(created_at) >= datetime('now', '-30 minutes'))"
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
    if (url.pathname === "/" || url.pathname === "/radar" || url.pathname === "/radar/") return new Response(INDEX_HTML, { status: 200, headers: { ...headers, "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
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