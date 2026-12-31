# Africistan Connect API — Cloudflare Worker

Starter API only. It is not deployed and meeting tokens will not work until the cloud services are configured.

## Requirements
- Cloudflare account with Workers access.
- Supabase project using asymmetric JWT signing (JWKS endpoint enabled).
- LiveKit Cloud project.

## Local setup
```bash
npm install
npx wrangler secret put SUPABASE_URL
npx wrangler secret put LIVEKIT_API_KEY
npx wrangler secret put LIVEKIT_API_SECRET
npx wrangler secret put LIVEKIT_URL
npm run dev
```

Set `ALLOWED_ORIGIN` in `wrangler.toml` to the exact frontend origin. Confirm the deployed Pages origin before changing it.

## Endpoints
- `GET /health` — public health check.
- `POST /api/meeting-token` — validates a Supabase access token and returns a short-lived LiveKit token.

## Before production
The meeting-token endpoint currently contains an explicit TODO for workspace membership authorization. Add and test that authorization check before enabling meetings for real users. Configure strict rate limits, observability, and usage alerts. Do not put secrets in the repository or frontend.
