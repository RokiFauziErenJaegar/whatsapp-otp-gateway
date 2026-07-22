'use strict';

require('dotenv').config();
const path = require('path');
const express = require('express');
const manager = require('./src/manager');

const PORT = process.env.PORT || 5001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error('ERROR: ADMIN_PASSWORD belum diset di file .env');
  process.exit(1);
}

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// multipart (Fonnte memakai multipart/form-data) — parse field teks tanpa file
app.use(parseMultipart);
app.use(express.static(path.join(__dirname, 'public')));

/**
 * Parser ringan untuk multipart/form-data berisi field teks saja
 * (kompatibilitas dengan klien gaya Fonnte yang memakai asMultipart()).
 */
function parseMultipart(req, res, next) {
  const ct = req.headers['content-type'] || '';
  if (!ct.startsWith('multipart/form-data')) return next();
  const m = ct.match(/boundary=(?:"([^"]+)"|([^;]+))/);
  if (!m) return next();
  const boundary = '--' + (m[1] || m[2]).trim();

  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    try {
      const body = Buffer.concat(chunks).toString('utf8');
      const parts = body.split(boundary);
      req.body = req.body || {};
      for (const part of parts) {
        const nameMatch = part.match(/name="([^"]+)"/);
        if (!nameMatch) continue;
        const idx = part.indexOf('\r\n\r\n');
        if (idx === -1) continue;
        let value = part.slice(idx + 4);
        value = value.replace(/\r\n--$/, '').replace(/\r\n$/, '');
        req.body[nameMatch[1]] = value;
      }
    } catch (_) { /* abaikan */ }
    next();
  });
  req.on('error', () => next());
}

// ---- Auth middleware ----

/** Admin: password via header x-admin-password atau body.password */
function adminAuth(req, res, next) {
  const pw = req.headers['x-admin-password'] || req.body?.password;
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ status: false, message: 'Password admin salah' });
  }
  next();
}

/** Token device: header Authorization (gaya Fonnte) / x-api-key / body.token */
function tokenOf(req) {
  const raw =
    req.headers['authorization'] ||
    req.headers['x-api-key'] ||
    req.body?.token ||
    req.query?.token ||
    '';
  return String(raw).replace(/^Bearer\s+/i, '').trim();
}

// ============================================================
//  Public
// ============================================================

app.get('/health', (req, res) => {
  res.json({ status: true, message: 'Roki WA Server aktif', uptime: process.uptime() });
});

// ---- Login admin (validasi password) ----
app.post('/api/login', (req, res) => {
  const pw = req.body?.password;
  if (pw !== ADMIN_PASSWORD) {
    return res.status(401).json({ status: false, message: 'Password salah' });
  }
  res.json({ status: true });
});

// ============================================================
//  Admin — kelola device & token
// ============================================================

app.get('/api/devices', adminAuth, (req, res) => {
  res.json({ status: true, devices: manager.list() });
});

app.get('/api/devices/:id', adminAuth, (req, res) => {
  const d = manager.detail(req.params.id);
  if (!d) return res.status(404).json({ status: false, message: 'Device tidak ditemukan' });
  res.json({ status: true, device: d });
});

app.post('/api/devices', adminAuth, (req, res) => {
  const device = manager.create(req.body?.name);
  res.json({ status: true, device });
});

app.patch('/api/devices/:id', adminAuth, (req, res) => {
  const ok = manager.rename(req.params.id, req.body?.name);
  if (!ok) return res.status(404).json({ status: false, message: 'Device tidak ditemukan' });
  res.json({ status: true });
});

app.post('/api/devices/:id/restart', adminAuth, async (req, res) => {
  await manager.restart(req.params.id);
  res.json({ status: true, message: 'Device direstart' });
});

app.post('/api/devices/:id/token', adminAuth, (req, res) => {
  const token = manager.regenToken(req.params.id);
  if (!token) return res.status(404).json({ status: false, message: 'Device tidak ditemukan' });
  res.json({ status: true, token });
});

app.delete('/api/devices/:id', adminAuth, async (req, res) => {
  await manager.remove(req.params.id);
  res.json({ status: true, message: 'Device dihapus' });
});

// ============================================================
//  API kirim pesan — kompatibel Fonnte
//  POST /send  Header Authorization: <TOKEN_DEVICE>
//  body: target, message  (target boleh banyak, pisah koma)
// ============================================================

app.post('/send', async (req, res) => {
  const token = tokenOf(req);
  if (!token) {
    return res.status(401).json({ status: false, reason: 'Token wajib diisi (header Authorization)' });
  }
  const device = manager.findByToken(token);
  if (!device) {
    return res.status(401).json({ status: false, reason: 'Token tidak valid' });
  }

  const target = req.body?.target ?? req.body?.to ?? req.body?.number;
  const message = req.body?.message ?? req.body?.text ?? req.body?.msg;

  if (!target || !message) {
    return res.status(400).json({ status: false, reason: 'Parameter "target" dan "message" wajib diisi' });
  }

  const targets = String(target).split(',').map((t) => t.trim()).filter(Boolean);

  const ids = [];
  const results = [];
  let anyOk = false;

  for (const t of targets) {
    try {
      const r = await manager.send(token, t, message);
      ids.push(r.id);
      results.push({ target: t, status: true, id: r.id });
      anyOk = true;
    } catch (err) {
      results.push({ target: t, status: false, reason: err.message, code: err.code });
    }
  }

  // Format respon mengikuti Fonnte: { status, id, detail, ... }
  res.status(anyOk ? 200 : 422).json({
    status: anyOk,
    detail: anyOk ? 'success! message sent' : 'failed to send message',
    id: ids,
    target: targets,
    results,
  });
});

// ============================================================

app.listen(PORT, () => {
  manager.load();
  manager.startAll();
  const count = manager.devices.length;
  console.log('=========================================================');
  console.log('           Roki WA Server — WhatsApp Gateway           ');
  console.log('             (alternatif Fonnte, multi-token)             ');
  console.log('=========================================================');
  console.log(`  Dashboard         : http://localhost:${PORT}`);
  console.log(`  Admin Password    : ${ADMIN_PASSWORD}`);
  console.log(`  Device tersimpan  : ${count}`);
  console.log(`  API Kirim         : POST http://localhost:${PORT}/send`);
  console.log('=========================================================');
});
