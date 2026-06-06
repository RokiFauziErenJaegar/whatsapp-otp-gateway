'use strict';

/**
 * Manager — mengelola banyak device WhatsApp + token-nya.
 * Metadata device (nama, token, statistik) disimpan di data/devices.json.
 * Setiap device menjalankan satu WaSession.
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const WaSession = require('./session');

const DATA_DIR = path.join(__dirname, '..', 'data');
const AUTH_ROOT = path.join(__dirname, '..', 'auth');
const DB_FILE = path.join(DATA_DIR, 'devices.json');

class Manager {
  constructor() {
    this.devices = []; // metadata: {id, name, token, number, createdAt, messagesSent, lastUsedAt}
    this.sessions = new Map(); // id -> WaSession
  }

  load() {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(AUTH_ROOT, { recursive: true });
    if (fs.existsSync(DB_FILE)) {
      try {
        this.devices = JSON.parse(fs.readFileSync(DB_FILE, 'utf8')).devices || [];
      } catch (_) {
        this.devices = [];
      }
    }
  }

  save() {
    fs.writeFileSync(DB_FILE, JSON.stringify({ devices: this.devices }, null, 2));
  }

  startAll() {
    for (const d of this.devices) this._spawn(d.id);
  }

  _spawn(id) {
    if (this.sessions.has(id)) return this.sessions.get(id);
    const session = new WaSession(id, AUTH_ROOT);
    session.onConnected = (s) => {
      const d = this.find(id);
      if (d && s.user) { d.number = s.user; this.save(); }
    };
    this.sessions.set(id, session);
    session.start();
    return session;
  }

  find(id) { return this.devices.find((d) => d.id === id); }
  findByToken(token) { return this.devices.find((d) => d.token === token); }

  /** Daftar device + status koneksi live. */
  list() {
    return this.devices.map((d) => {
      const s = this.sessions.get(d.id);
      const live = s ? s.info() : { status: 'disconnected', connected: false, user: null, qr: null };
      return { ...d, ...live };
    });
  }

  /** Detail satu device (termasuk QR). */
  detail(id) {
    const d = this.find(id);
    if (!d) return null;
    const s = this.sessions.get(id);
    const live = s ? s.info() : { status: 'disconnected', connected: false, user: null, qr: null };
    return { ...d, ...live };
  }

  create(name) {
    const id = 'dev_' + crypto.randomBytes(5).toString('hex');
    const token = crypto.randomBytes(20).toString('hex');
    const device = {
      id,
      name: (name || '').trim() || 'Device Baru',
      token,
      number: null,
      createdAt: new Date().toISOString(),
      messagesSent: 0,
      lastUsedAt: null,
    };
    this.devices.push(device);
    this.save();
    this._spawn(id);
    return device;
  }

  rename(id, name) {
    const d = this.find(id);
    if (!d) return false;
    d.name = (name || '').trim() || d.name;
    this.save();
    return true;
  }

  regenToken(id) {
    const d = this.find(id);
    if (!d) return null;
    d.token = crypto.randomBytes(20).toString('hex');
    this.save();
    return d.token;
  }

  async restart(id) {
    const s = this.sessions.get(id);
    if (s) await s.restart();
    else this._spawn(id);
  }

  async remove(id) {
    const s = this.sessions.get(id);
    if (s) { await s.logoutAndRemove(); this.sessions.delete(id); }
    this.devices = this.devices.filter((d) => d.id !== id);
    this.save();
  }

  /** Kirim pesan via token device. */
  async send(token, target, message) {
    const d = this.findByToken(token);
    if (!d) { const e = new Error('Token tidak valid'); e.code = 'BAD_TOKEN'; throw e; }
    const s = this.sessions.get(d.id);
    if (!s) { const e = new Error('Device tidak aktif'); e.code = 'NO_SESSION'; throw e; }

    const result = await s.sendText(target, message);
    d.messagesSent = (d.messagesSent || 0) + 1;
    d.lastUsedAt = new Date().toISOString();
    this.save();
    return result;
  }
}

module.exports = new Manager();
