CREATE TABLE IF NOT EXISTS radar_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  hex TEXT NOT NULL,
  callsign TEXT,
  latitude REAL NOT NULL,
  longitude REAL NOT NULL,
  distance_km REAL NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_radar_events_hex_created
ON radar_events (hex, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_radar_events_created
ON radar_events (created_at DESC);