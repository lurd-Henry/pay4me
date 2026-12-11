import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import pg from 'pg';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { Pool } = pg;
const app = express();
const port = Number(process.env.PORT || 3001);
const pool = process.env.DATABASE_URL ? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
}) : null;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', async (_req, res) => {
  let database = 'not configured';
  if (pool) {
    try { await pool.query('SELECT 1'); database = 'connected'; }
    catch { database = 'unavailable'; }
  }
  res.json({ status: 'ok', database });
});

app.get('/api/transactions', async (_req, res) => {
  if (!pool) return res.json({ transactions: [] });
  try {
    const { rows } = await pool.query(
      'SELECT id, description, category, direction, amount, created_at FROM transactions ORDER BY created_at DESC LIMIT 10',
    );
    res.json({ transactions: rows });
  } catch (error) {
    console.error('Could not load transactions:', error.message);
    res.status(500).json({ error: 'Could not load transactions.' });
  }
});

app.post('/api/transactions', async (req, res) => {
  const amount = Number(req.body?.amount);
  const recipient = String(req.body?.recipient || '').trim();
  if (!Number.isFinite(amount) || amount < 100 || amount > 5000000 || !recipient || recipient.length > 120) {
    return res.status(400).json({ error: 'Provide a valid recipient and an amount between ₦100 and ₦5,000,000.' });
  }
  if (!pool) return res.status(503).json({ error: 'Database is not configured.' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO transactions (description, category, direction, amount)
       VALUES ($1, 'Transfer', 'out', $2)
       RETURNING id, description, category, direction, amount, created_at`,
      [`To ${recipient}`, amount],
    );
    res.status(201).json({ transaction: rows[0] });
  } catch (error) {
    console.error('Could not create transaction:', error.message);
    res.status(500).json({ error: 'Could not create transaction.' });
  }
});

if (process.env.NODE_ENV === 'production') {
  const dirname = path.dirname(fileURLToPath(import.meta.url));
  const dist = path.resolve(dirname, '../dist');
  app.use(express.static(dist));
  app.get('*', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(port, () => console.log(`Pay4me API listening on port ${port}`));
