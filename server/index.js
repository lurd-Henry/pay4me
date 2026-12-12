import 'dotenv/config';
import express from 'express';
import pg from 'pg';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import bcrypt from 'bcryptjs';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server as SocketServer } from 'socket.io';

const { Pool } = pg;
const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT || 3001);
const production = process.env.NODE_ENV === 'production';
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required; Pay4me does not start with demo data.');
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  throw new Error('Set SESSION_SECRET to a random value of at least 32 characters.');
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});
const PgSessionStore = connectPgSimple(session);
const sessionCookieName = production ? '__Host-pay4me.sid' : 'pay4me.sid';
const sessionMiddleware = session({
  name: sessionCookieName,
  store: new PgSessionStore({ pool, createTableIfMissing: true, tableName: 'user_sessions' }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, secure: production, sameSite: 'strict', path: '/', maxAge: 8 * 60 * 60 * 1000 },
});
const io = new SocketServer(httpServer, { path: '/socket.io', serveClient: false, cors: { origin: false } });
io.engine.use(sessionMiddleware);
io.use((socket, next) => socket.request.session?.userId ? next() : next(new Error('Unauthorized')));
io.on('connection', socket => {
  socket.join(`user:${socket.request.session.userId}`);
});

app.set('trust proxy', production ? 1 : false);
app.disable('x-powered-by');
app.use(helmet({
  contentSecurityPolicy: { directives: {
    defaultSrc: ["'self'"], baseUri: ["'self'"], objectSrc: ["'none'"], frameAncestors: ["'none'"],
    scriptSrc: ["'self'"], styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
    fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'], imgSrc: ["'self'", 'data:'],
    connectSrc: ["'self'", 'wss:'], formAction: ["'self'"], upgradeInsecureRequests: production ? [] : null,
  } },
  crossOriginEmbedderPolicy: false,
}));
app.use(express.json({ limit: '12kb', type: 'application/json' }));
app.use(sessionMiddleware);

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many attempts. Try again in 15 minutes.' } });
function requireAuth(req, res, next) {
  if (!req.session?.userId) return res.status(401).json({ error: 'Sign in to continue.' });
  next();
}
function requirePageAuth(req, res, next) {
  if (req.session?.userId) return next();
  return res.redirect(302, `/login?next=${encodeURIComponent(req.originalUrl)}`);
}
function sameOrigin(req, res, next) {
  const origin = req.get('origin');
  if (!origin) return next();
  try {
    const originHost = new URL(origin).host;
    if (originHost === req.get('host')) return next();
    if (!production && ['localhost:5173', '127.0.0.1:5173'].includes(originHost)) return next();
  } catch { /* reject malformed Origin */ }
  return res.status(403).json({ error: 'Request origin is not allowed.' });
}
const publicUser = row => ({ id: row.id, fullName: row.full_name, email: row.email });

app.get('/api/health', async (_req, res) => {
  try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'unavailable' }); }
});

app.get('/api/auth/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not signed in.' });
  try {
    const { rows } = await pool.query('SELECT id, full_name, email FROM users WHERE id = $1', [req.session.userId]);
    if (!rows[0]) return req.session.destroy(() => res.status(401).json({ error: 'Session expired.' }));
    res.set('Cache-Control', 'no-store');
    res.json({ user: publicUser(rows[0]) });
  } catch { res.status(500).json({ error: 'Could not load your account.' }); }
});

app.post('/api/auth/signup', sameOrigin, authLimiter, async (req, res, next) => {
  const fullName = String(req.body?.fullName || '').trim().replace(/\s+/g, ' ');
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (fullName.length < 2 || fullName.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || password.length < 12 || password.length > 72) {
    return res.status(400).json({ error: 'Enter a valid name and email, and a password between 12 and 72 characters.' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query('INSERT INTO users (full_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, full_name, email', [fullName, email, await bcrypt.hash(password, 12)]);
    await client.query('INSERT INTO wallets (user_id) VALUES ($1)', [rows[0].id]);
    await client.query('COMMIT');
    await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
    req.session.userId = rows[0].id;
    await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
    res.status(201).json({ user: publicUser(rows[0]) });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    if (error.code === '23505') return res.status(409).json({ error: 'An account with that email already exists.' });
    next(error);
  } finally { client.release(); }
});

app.post('/api/auth/login', sameOrigin, authLimiter, async (req, res, next) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (email.length > 254 || password.length > 72) return res.status(401).json({ error: 'Email or password is incorrect.' });
  try {
    const { rows } = await pool.query('SELECT id, full_name, email, password_hash FROM users WHERE email = $1', [email]);
    const row = rows[0];
    const valid = await bcrypt.compare(password || 'invalid-password', row?.password_hash || '$2a$12$C6UzMDM.H6dfI/f/IKcEe.9O4k1PEy0u5UN4ZqxZbnM3kt9p6fR9W');
    if (!row || !valid) return res.status(401).json({ error: 'Email or password is incorrect.' });
    await new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
    req.session.userId = row.id;
    await new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
    res.set('Cache-Control', 'no-store');
    res.json({ user: publicUser(row) });
  } catch (error) { next(error); }
});

app.post('/api/auth/logout', sameOrigin, requireAuth, (req, res) => {
  req.session.destroy(error => {
    if (error) return res.status(500).json({ error: 'Could not sign out.' });
    res.clearCookie(sessionCookieName, { httpOnly: true, secure: production, sameSite: 'strict', path: '/' });
    res.status(204).end();
  });
});

app.get('/api/wallet', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, currency, available_balance, created_at FROM wallets WHERE user_id = $1', [req.session.userId]);
    if (!rows[0]) return res.status(404).json({ error: 'Wallet not found.' });
    res.set('Cache-Control', 'no-store');
    res.json({ wallet: { id: rows[0].id, currency: rows[0].currency, availableBalance: rows[0].available_balance, createdAt: rows[0].created_at } });
  } catch { res.status(500).json({ error: 'Could not load your wallet.' }); }
});

app.get('/api/transactions', requireAuth, async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  try {
    const { rows } = await pool.query(
      'SELECT id, description, category, direction, status, amount, created_at FROM transactions WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [req.session.userId, limit],
    );
    res.set('Cache-Control', 'no-store');
    res.json({ transactions: rows });
  } catch { res.status(500).json({ error: 'Could not load your transactions.' }); }
});

// No money movement is enabled until a licensed payment provider is configured.
app.post('/api/transactions', sameOrigin, requireAuth, (_req, res) => {
  res.status(503).json({ error: 'Transfers are not enabled yet. Connect a licensed payment provider before sending money.' });
});

if (production) {
  const dirname = path.dirname(fileURLToPath(import.meta.url));
  const dist = path.resolve(dirname, '../dist');
  app.use(express.static(dist, { index: false, maxAge: '1h' }));
  app.get('/app', requirePageAuth, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  app.get('/app/*', requirePageAuth, (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  app.get(['/','/login','/signup'], (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  app.get('*', (_req, res) => res.redirect('/'));
}

app.use((error, _req, res, _next) => {
  console.error('Request failed:', error.message);
  res.status(500).json({ error: 'An unexpected error occurred.' });
});

httpServer.listen(port, () => console.log(`Pay4me listening on port ${port}`));
const changeListener = await pool.connect();
await changeListener.query('LISTEN pay4me_transactions');
changeListener.on('notification', message => {
  if (message.channel !== 'pay4me_transactions' || !/^[0-9a-f-]{36}$/i.test(message.payload || '')) return;
  io.to(`user:${message.payload}`).emit('transaction.updated');
});
