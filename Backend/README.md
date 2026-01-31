# Startup Benefits API

Backend for the Startup Benefits and Partnerships Platform. Serves deals (offerings) and claim state for startup founders and early-stage teams.

## Setup

```bash
cd Backend
npm install
npm run seed
npm run dev
```

- **Port:** `3001` (override with `PORT`)
- **Data:** Stored in `Backend/data/` as JSON. Run `npm run seed` once to create initial offerings and claims.

## API

- `GET /api/deals` — List deals. Query: `category`, `search`, `lockedOnly`. Optional header: `X-Founder-Id` (default: `default`).
- `GET /api/deals/:id` — Get one deal.
- `POST /api/deals/:id/claim` — Claim a deal for the current founder (idempotent).
- `GET /api/me/claimed` — List claimed deals for the current founder.
- `GET /health` — Health check.

Response shape for deals matches the frontend `Deal` type: `id`, `title`, `company`, `logo`, `category`, `description`, `value`, `discount`, `isLocked`, `lockReason`, `features`, `claimInstructions`, `validUntil`, `claimed`, `claimStatus`.
dkslsdsk