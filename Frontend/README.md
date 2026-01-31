
 # Startup Benefits

Monorepo containing a small Backend API and a Frontend SPA for browsing and claiming startup offers (deals).

Overview
- Backend: Fastify API that serves offerings (deals), claims, and simple JWT-based authentication. Data is file-backed by default (JSON) and can optionally be persisted to MongoDB.
- Frontend: React / Vite (TypeScript) app that consumes the Backend API.

Repository layout
- `Backend/` – Node.js Fastify API, scripts, and data files.
- `Frontend/` – Frontend app (Vite/React/TypeScript).

Backend

Prereqs
- Node.js >= 18
- (Optional) MongoDB if you want persistent DB storage

Install

```powershell
cd Backend
npm install
```

Environment
- Create a `.env` file (or set env vars) in `Backend/`:

```
JWT_SECRET=your_jwt_secret_here
MONGO_URL=mongodb://localhost:27017       # optional
MONGO_DB=startup_benefits                  # optional
PORT=3001
NODE_ENV=development
```

Notes
- If `MONGO_URL` is set, the Backend will attempt to load collections from MongoDB into an in-memory cache on startup and persist future changes to both files and the DB.
- The server falls back to JSON files in `Backend/data/` when MongoDB is not configured or not reachable.
- JWTs are signed with `JWT_SECRET`. In development, a fallback secret is used when `JWT_SECRET` is not set — replace it in production.

Seeding

To populate initial offerings and claims (file-backed):

```powershell
cd Backend
npm run seed
```

To seed MongoDB directly: run the seed script (above) then start the server with `MONGO_URL` set; the server will load the files and write them to MongoDB on startup.

Run (development)

```powershell
cd Backend
$env:JWT_SECRET='dev_secret'; npm run dev
```

Run (production)

```powershell
cd Backend
setx JWT_SECRET "your_secret"
npm start
```

Frontend

Prereqs
- Node.js >= 18

Install & run (development)

```powershell
cd Frontend
npm install
npm run dev
```

Configuration
- The frontend expects the Backend API at the configured API host. By default the app will use the relative `/api` routes when served from the same origin; set environment variables in the frontend project if you host the API elsewhere.

Auth and API usage
- Register: `POST /api/auth/register` — returns `{ token, user }`.
- Login: `POST /api/auth/login` — returns `{ token, user }`.
- Use `Authorization: Bearer <token>` header for protected endpoints (claiming a deal, listing your claims).

Development notes
- The Backend uses simple scrypt password hashing and issues JWT tokens for authentication.
- Data layer keeps file-backed JSON for easy editing; MongoDB is optional for persistence.

Troubleshooting
- If you see data missing on startup, run `npm run seed` in `Backend` to populate `Backend/data/`.
- Ensure `MONGO_URL` is reachable and `JWT_SECRET` is set when deploying to production.

Contributing
- Open a PR with a brief description of your change and relevant tests or manual verification steps.

License
- MIT
