# Pay4me

A responsive Pay4me wallet application built with React, Vite, Express, and PostgreSQL. The public home, signup and login screens lead to a session-protected `/app`. Wallet and transaction information is loaded from PostgreSQL for the signed-in account. Socket.IO supports account-scoped live refresh notifications.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env`, set `DATABASE_URL`, and generate a unique `SESSION_SECRET` of at least 32 characters.
4. Apply `db/schema.sql` to the database before starting the server.
5. Run `npm run dev` and open the Vite URL shown in the terminal.

The Express and Socket.IO server runs on port 3001. Vite proxies `/api` and `/socket.io` to it in development. `GET /api/health` reports service status. The server refuses to start without PostgreSQL and a session secret; it does not fall back to demo account data.

## Deploy on Render

Create a PostgreSQL database in Render and a **Web Service** connected to `lurd-Henry/pay4me`.

- Build command: `npm install --include=dev && npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`
- Add `DATABASE_URL` from the Render PostgreSQL database's internal connection string.
- Add `SESSION_SECRET` with a cryptographically random value of at least 32 characters. Keep it private.
- Keep `DATABASE_SSL=true` for hosted Postgres. Run `db/schema.sql` against the database once before using transaction endpoints.

The server serves the built Vite app and `/api` from the same Render service. Set the service's custom domain or Render URL to `pay4me-ng.onrender.com` after deployment. `/app` redirects unauthenticated visitors to login and is also gated by the client session check.

## API

- `GET /api/health` — service and database status
- `POST /api/auth/signup` — create an account and zero-balance wallet
- `POST /api/auth/login` and `POST /api/auth/logout` — manage the secure session
- `GET /api/auth/me` — current signed-in user
- `GET /api/wallet` — current user's wallet
- `GET /api/transactions` — current user's transactions
- `POST /api/transactions` — deliberately disabled until a licensed payment provider is integrated

Sessions use HttpOnly, SameSite cookies and PostgreSQL storage. Authentication endpoints are rate limited, passwords are bcrypt hashed, account queries filter by the authenticated user, and the server applies Helmet security headers. Real fund movement, KYC, verified email/phone, double-entry ledgering, provider webhooks/reconciliation, fraud controls, recovery flows, and compliance operations still require implementation before accepting customers or funds. Socket.IO only delivers updates to the authenticated user's private room; it is not a transaction processor or authoritative data store.
