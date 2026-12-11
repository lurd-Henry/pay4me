# Pay4me

A responsive Nigerian wallet dashboard built with React, Vite, Express, and PostgreSQL. The UI includes account overview, quick actions, recent transactions, and a virtual card preview. It runs with sample activity when no database is configured.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and add your PostgreSQL connection string if you want persistence.
4. Apply `db/schema.sql` to the database.
5. Run `npm run dev` and open the Vite URL shown in the terminal.

The Express API runs on port 3001. Vite proxies `/api` requests to it in development. `GET /api/health` reports API and database status.

## Deploy on Render

Create a PostgreSQL database in Render and a **Web Service** connected to `lurd-Henry/pay4me`.

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment: `NODE_ENV=production`
- Add `DATABASE_URL` from the Render PostgreSQL database's internal connection string.
- Keep `DATABASE_SSL=true` for hosted Postgres. Run `db/schema.sql` against the database once before using transaction endpoints.

The server serves the built Vite app and `/api` from the same Render service. Set the service's custom domain or Render URL to `pay4me-ng.onrender.com` after deployment.

## API

- `GET /api/health` — service and database status
- `GET /api/transactions` — latest transactions
- `POST /api/transactions` — create a transfer activity record (`{ "amount": 2500, "recipient": "0123456789" }`)

This is a UI and starter API, not a production banking system. Real transfers, identity verification, authentication, ledger accounting, and payment-provider integrations must be added before handling real customer funds.
