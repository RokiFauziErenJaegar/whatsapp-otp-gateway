'use strict';

/**
 * WaSession — membungkus SATU koneksi WhatsApp (satu device) berbasis Baileys.
 * Setiap device punya folder auth sendiri di auth/<id>/.
 */

const path = require('path');
const fs = require('fs');
const pino = require('pino');
const qrcode = require('qrcode');
const { Boom } = require('@hapi/boom');

const baileys = require('baileys');
const makeWASocket = baileys.default || baileys.makeWASocket;
const {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers,
} = baileys;

const logger = pino({ level: 'silent' });

class WaSession {
  constructor(id, authRoot) {
    this.id = id;
    this.authDir = path.join(authRoot, id);
    this.sock = null;
    this.status = 'disconnected'; // disconnected | connecting | qr | connected
    this.qr = null;
    this.user = null;
    this.lastError = null;
    this.starting = false;
    this.removed = false;
    this.onConnected = null; // callback(session) saat tersambung
  }

  info() {
    return {
      status: this.status,
      connected: this.status === 'connected',
      user: this.user,
      qr: this.qr,
      lastError: this.lastError,
    };
  }

  async start() {
    if (this.starting || this.removed) return;
    this.starting = true;
    try {
      fs.mkdirSync(this.authDir, { recursive: true });
      const { state, saveCreds } = await useMultiFileAuthState(this.authDir);
      const { version } = await fetchLatestBaileysVersion();

      this.status = 'connecting';
      this.lastError = null;

      const sock = makeWASocket({
        version,
        auth: state,
        logger,
        browser: Browsers.appropriate('Roki WA Server'),
        markOnlineOnConnect: false,
        syncFullHistory: false,
      });

      this.sock = sock;
      sock.ev.on('creds.update', saveCreds);
      sock.ev.on('connection.update', (u) => this._onUpdate(u).catch(() => {}));
      this.starting = false;
    } catch (e) {
      this.lastError = e.message;
      this.status = 'disconnected';
      this.starting = false;
      console.error(`[${this.id}] gagal start:`, e.message);
      if (!this.removed) setTimeout(() => this.start(), 5000);
    }
  }

  async _onUpdate(update) {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      this.qr = await qrcode.toDataURL(qr);
      this.status = 'qr';
      console.log(`[${this.id}] QR baru tersedia (scan di dashboard).`);
    }

    if (connection === 'open') {
      this.status = 'connected';
      this.qr = null;
      this.user = this.sock.user?.id
        ? this.sock.user.id.split(':')[0].split('@')[0]
        : null;
      console.log(`[${this.id}] terhubung sebagai ${this.user}`);
      if (this.onConnected) this.onConnected(this);
    }

    if (connection === 'close') {
      const code = (lastDisconnect?.error instanceof Boom)
        ? lastDisconnect.error.output?.statusCode
        : undefined;

      this.status = 'disconnected';
      this.user = null;

      if (this.removed) return;

      if (code === DisconnectReason.loggedOut) {
        console.log(`[${this.id}] logged out — hapus sesi, perlu scan ulang.`);
        this.qr = null;
        try { fs.rmSync(this.authDir, { recursive: true, force: true }); } catch (_) {}
        this.starting = false;
        setTimeout(() => this.start(), 1000);
      } else {
        console.log(`[${this.id}] terputus (code ${code}) — reconnect...`);
        this.starting = false;
        setTimeout(() => this.start(), 3000);
      }
    }
  }

  /**
   * Normalisasi nomor → JID WhatsApp.
   * Mendukung 08xxx / 8xxx / 62xxx / +62xxx, JID lengkap, dan group id.
   */
  formatJid(target) {
    const raw = String(target).trim();
    if (raw.endsWith('@s.whatsapp.net') || raw.endsWith('@g.us')) return raw;
    if (/^\d+-\d+$/.test(raw.replace(/@.*/, ''))) return raw.replace(/@.*/, '') + '@g.us';

    let num = raw.replace(/[^0-9]/g, '');
    if (!num) throw new Error('Nomor tujuan tidak valid: ' + target);
    if (num.startsWith('0')) num = '62' + num.slice(1);
    else if (num.startsWith('620')) num = '62' + num.slice(3);
    else if (!num.startsWith('62') && num.startsWith('8')) num = '62' + num;
    return num + '@s.whatsapp.net';
  }

  async _isRegistered(jid) {
    if (jid.endsWith('@g.us')) return true;
    try {
      const r = await this.sock.onWhatsApp(jid);
      return Array.isArray(r) && r.length > 0 && r[0]?.exists;
    } catch (_) {
      return false;
    }
  }

  async sendText(target, message) {
    if (this.status !== 'connected' || !this.sock) {
      const e = new Error('Device WhatsApp belum terhubung. Scan QR di dashboard.');
      e.code = 'NOT_CONNECTED';
      throw e;
    }
    const jid = this.formatJid(target);
    if (!(await this._isRegistered(jid))) {
      const e = new Error('Nomor tidak terdaftar di WhatsApp: ' + target);
      e.code = 'NOT_REGISTERED';
      throw e;
    }
    const result = await this.sock.sendMessage(jid, { text: String(message) });
    return { jid, id: result?.key?.id };
  }

  async restart() {
    try { if (this.sock) this.sock.end(undefined); } catch (_) {}
    this.starting = false;
    this.status = 'connecting';
    setTimeout(() => this.start(), 500);
  }

  async logoutAndRemove() {
    this.removed = true;
    try { if (this.sock) await this.sock.logout(); } catch (_) {}
    try { if (this.sock) this.sock.end(undefined); } catch (_) {}
    try { fs.rmSync(this.authDir, { recursive: true, force: true }); } catch (_) {}
    this.status = 'disconnected';
  }
}

module.exports = WaSession;
