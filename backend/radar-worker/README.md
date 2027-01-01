# Africistan Radar 2.0

واجهة متابعة ADS-B حقيقية، منفصلة عن Africistan Connect.

## Architecture
- Frontend: `/radar/index.html` (GitHub Pages).
- API: Cloudflare Worker `africistan-radar-api`.
- Database: Cloudflare D1 `africistan-radar-db`.
- Live provider: adsb.lol public ADS-B API.
- API base: `https://africistan-radar-api.workers.dev`.

## API
- `GET /api/health` — service status.
- `GET /api/aircraft?lat=21.87&lon=33.74&dist=250` — live aircraft within a maximum 250 NM radius.
- `GET /api/events` — recent proximity events stored in D1.

## Deployment
The Worker is deployed separately from the Connect Worker. Its D1 binding is `RADAR_DB`.
Run `schema.sql` against the D1 database before relying on event history.

## Honest coverage statement
The map can be navigated worldwide, but the current public provider endpoint returns aircraft only within a radius of up to 250 nautical miles around the requested point. This is not a simultaneous full-planet aircraft snapshot. For continuous worldwide coverage, a contracted global data feed or a network of owned/partner receivers is required.

The public adsb.lol API has a daily request quota and its coverage depends on volunteer receivers. The client deliberately limits automatic polling and never substitutes simulated aircraft when the provider fails. Data is provided under ODbL 1.0; public display must retain attribution and comply with share-alike obligations.

## Safety and data quality
- No inferred nationality, ownership, hostile intent, or destination from callsign or heading.
- Aircraft positions and identity fields may be missing or stale.
- A proximity event means only that a fresh reported position was within 45 km of Bir Tawil.
- This is an informational tracker, not an ATC system and cannot issue instructions or clearances.