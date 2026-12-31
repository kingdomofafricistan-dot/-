# Africistan Connect X — Cloud Architecture

**Project status:** implementation blueprint, not a claim of deployed cloud functionality.

## Product target
A browser-first collaboration platform with real cross-device messaging, authenticated workspaces, multi-party audio/video meetings, screen sharing, file exchange, meeting scheduling, and later transcription/translation.

## Initial cloud stack
- **Cloudflare Workers:** public API edge, request validation, rate limiting, CORS, health checks, and short-lived meeting-token issuance.
- **LiveKit Cloud Build:** WebRTC SFU for multi-party audio/video, screen sharing, and room transport. Free Build quotas are hard caps; new operations may fail when allowances are exhausted.
- **Supabase Free:** PostgreSQL, Auth, Realtime, and Storage for accounts, profiles, workspaces, room metadata, messages, and file metadata. Free projects can pause after a week of inactivity and have limited storage/egress.
- **GitHub Pages:** static PWA delivery during the prototype stage. A later custom domain can point to a production frontend.

## Trust boundaries
1. Browser clients are untrusted. Never embed service-role keys, LiveKit API secrets, or database passwords in frontend JavaScript.
2. Supabase Auth identifies users. Server-side authorization must check workspace membership and room permissions before issuing meeting credentials.
3. LiveKit tokens are short-lived and room-scoped. The API secret remains only in Worker secrets.
4. File uploads use authenticated, scoped storage policies; never make private meeting files public by default.
5. Apply rate limits and input-size limits to all write endpoints.

## First implementation milestone
- [ ] Create Supabase project and configure Auth.
- [ ] Create database schema and Row Level Security policies.
- [ ] Create LiveKit Cloud project and API credentials.
- [ ] Deploy Worker and configure secrets.
- [ ] Connect PWA sign-in, room list, messages, and meeting join flow.
- [ ] Test with two physically separate devices and two accounts.
- [ ] Verify network failure, expired tokens, denied permissions, and mobile browser behavior.

## Free-tier reality
Free tiers are for development and controlled pilots, not guaranteed production capacity. Supabase Free currently includes 500 MB database, 1 GB file storage, 5 GB egress, and may pause after inactivity. LiveKit Build has fixed monthly allowances and hard caps. Cloudflare Realtime and Workers have separate quotas and billing. Review live dashboards before inviting users and configure usage alerts.

## Phone-server migration path
Keep the application stateless where possible. Later phone-based nodes may run auxiliary services (monitoring, TURN experiments, backups, or self-hosted components) behind authenticated tunnels. Do not make a personal phone the sole database or sole media relay; power, heat, battery, carrier NAT, and uptime make that fragile. Maintain cloud backups and a documented restore path.

## Honest launch criteria
The platform is not ready to be described as a Zoom competitor until cross-device messaging, real multi-party media, authorization, and mobile tests pass. Features that are only mockups or local previews must be labelled as such.
