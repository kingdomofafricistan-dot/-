# Africistan Radar 2.0

واجهة متابعة ADS-B حقيقية، منفصلة عن Africistan Connect.

## Architecture
- Frontend: served directly by the same Cloudflare Worker (source file: `/radar/index.html`).
- API: Cloudflare Worker `africistan-radar-api`.
- Database: Cloudflare D1 `africistan-radar-db`.
- Live provider: adsb.lol public ADS-B API.
- Public app and API: `https://africistan-radar-api.kingdomofafricistan.workers.dev/`.

## API
- `GET /api/health` — service status.
- `GET /api/aircraft?lat=21.87&lon=33.74&dist=250` — live aircraft within a maximum 250 NM radius.
- `GET /api/events` — recent proximity events stored in D1.

## Deployment
The Radar Worker is deployed separately from the Connect Worker. It serves the frontend at `/` and API at `/api/*`. Its D1 binding is `RADAR_DB`. The GitHub source is maintained under `radar/` and `backend/radar-worker/`.

## Honest coverage statement
The map can be navigated worldwide, but the current public provider endpoint returns aircraft only within a radius of up to 250 nautical miles around the requested point. This is not a simultaneous full-planet aircraft snapshot. For continuous worldwide coverage, a contracted global data feed or a network of owned/partner receivers is required.

The public adsb.lol API has a daily request quota and its coverage depends on volunteer receivers. The client deliberately limits automatic polling and never substitutes simulated aircraft when the provider fails. Data is provided under ODbL 1.0; public display must retain attribution and comply with share-alike obligations.

## Safety and data quality
- No inferred nationality, ownership, hostile intent, or destination from callsign or heading.
- Aircraft positions and identity fields may be missing or stale.
- A proximity event means only that a fresh reported position was within 45 km of Bir Tawil.
- This is an informational tracker, not an ATC system and cannot issue instructions or clearances.

## Continuous smoke test
GitHub Actions checks the deployed Worker health, D1 binding, live ADS-B response, and event-history endpoint whenever Radar source files change. It fails rather than accepting a simulated response.

Diagnostic note: the smoke test reports upstream HTTP status and Worker error details so provider connectivity failures are visible rather than masked.

Smoke-test reference region: Cairo (30.04, 31.23) to confirm non-empty live ADS-B traffic independently of the Bir Tawil area.

The live smoke test requires at least one fresh ADS-B aircraft in the Cairo test radius; an empty Bir Tawil radius remains a valid real-world result.

Provider diagnostics compare the public source and Worker proxy for the same Cairo coordinates.

The smoke test now fails unless the Worker returns at least one fresh aircraft from the live Cairo ADS-B query.

The CI suite also verifies that the HTML dashboard is served from the Worker root URL.
