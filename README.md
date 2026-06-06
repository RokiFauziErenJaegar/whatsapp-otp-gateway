<div align="center">

# 📱 WhatsApp OTP Gateway — Self-Hosted Fonnte Alternative

**Gateway WhatsApp lokal & gratis untuk kirim OTP / notifikasi via REST API.**
Alternatif [Fonnte](https://fonnte.com) yang Anda hosting sendiri — tanpa biaya per pesan, tanpa server pihak ketiga, data tetap di komputer Anda.

[![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A518-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Baileys](https://img.shields.io/badge/WhatsApp-Baileys-25D366?logo=whatsapp&logoColor=white)](https://github.com/WhiskeySockets/Baileys)
[![Express](https://img.shields.io/badge/API-Express-000000?logo=express&logoColor=white)](https://expressjs.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#-kontribusi)

</div>

---

## ✨ Kenapa pakai ini?

Server WhatsApp gateway yang **persis seperti Fonnte**, tapi berjalan di mesin Anda sendiri:

- 🔑 **Multi-token** — tiap project punya token sendiri, pasang di `.env` (`FONNTE_TOKEN=...`).
- 📲 **Multi-device** — satu nomor WA untuk semua project, atau nomor berbeda per instansi.
- 🔄 **Drop-in Fonnte** — parameter `target` & `message`, token via header `Authorization`, response `{status, id}` — migrasi cukup ganti URL.
- 🧩 **Universal body** — terima JSON, form-urlencoded, **dan multipart** (cara Laravel/Guzzle mengirim).
- 🖥️ **Dashboard** — login admin, scan QR, lihat status koneksi, copy token, kelola device.
- 💾 **Sesi persisten** — sekali scan QR, tetap login walau server restart.
- 🇮🇩 **Format nomor fleksibel** — `08xxx`, `8xxx`, `62xxx`, `+62xxx` otomatis dinormalisasi.
- 🆓 **Gratis & tanpa limit** — tidak ada kuota harian, tidak ada langganan.

> Dibangun dengan **Node.js**, **Express**, dan **[Baileys](https://github.com/WhiskeySockets/Baileys)** (WhatsApp Web Multi-Device — tanpa browser, tanpa Selenium).

---

## 🚀 Mulai Cepat

```bash
git clone https://github.com/RokiFauziErenJaegar/whatsapp-otp-gateway.git
cd whatsapp-otp-gateway
npm install
cp .env.example .env        # lalu isi ADMIN_PASSWORD
npm start
```

> **Windows:** cukup double-click `start.bat` (otomatis set PATH Node.js & Git).

Lalu buka **http://localhost:5001**, login dengan `ADMIN_PASSWORD`.

---

## 🔑 Membuat Token untuk Sebuah Project

1. Di dashboard, klik **+ Tambah Device**, beri nama (mis. `Toko Online`).
2. **Scan QR** (WhatsApp HP → ⋮ → Perangkat Tertaut → Tautkan Perangkat).
3. Setelah status **Terhubung** ✅, klik **Salin** token.
4. Pasang token di `.env` project Anda.

Sesi tersimpan di `auth/<device-id>/`, token & statistik di `data/devices.json` — keduanya otomatis di-`.gitignore`.

---

## 📡 API

### Kirim Pesan / OTP — `POST /send`
```
Header : Authorization: <TOKEN_DEVICE>
Body   : target=<nomor>&message=<teks>
```
- `target` boleh banyak nomor dipisah koma.
- Body bisa **JSON**, **form-urlencoded**, atau **multipart**.

**Respon (kompatibel Fonnte):**
```json
{
  "status": true,
  "detail": "success! message sent",
  "id": ["3EB0..."],
  "target": ["628123456789"],
  "results": [{ "target": "08123456789", "status": true, "id": "3EB0..." }]
}
```

### Endpoint Admin (header `x-admin-password: <ADMIN_PASSWORD>`)
| Method | Path | Fungsi |
|--------|------|--------|
| POST | `/api/login` | Validasi password |
| GET | `/api/devices` | Daftar device + status |
| POST | `/api/devices` | Buat device baru `{name}` |
| POST | `/api/devices/:id/token` | Buat ulang token |
| POST | `/api/devices/:id/restart` | Restart koneksi |
| DELETE | `/api/devices/:id` | Hapus device (logout WA) |
| GET | `/health` | Health check (tanpa auth) |

---

## 🔌 Contoh Integrasi

### Laravel / PHP (migrasi dari Fonnte)
Format request & response identik — cukup arahkan base URL ke server lokal:
```php
Http::withHeaders(['Authorization' => env('FONNTE_TOKEN')])
    ->asMultipart()
    ->post(env('FONNTE_BASE_URL', 'https://api.fonnte.com') . '/send', [
        ['name' => 'target',  'contents' => $nomor],
        ['name' => 'message', 'contents' => $pesan],
    ]);
```
```env
FONNTE_BASE_URL=http://localhost:5001
FONNTE_TOKEN=<token-dari-dashboard>
```

### cURL
```bash
curl -X POST http://localhost:5001/send \
  -H "Authorization: TOKEN_DEVICE" \
  -F "target=08123456789" -F "message=Kode OTP Anda: 123456"
```

### Node.js
```js
await fetch('http://localhost:5001/send', {
  method: 'POST',
  headers: { 'Authorization': 'TOKEN_DEVICE', 'Content-Type': 'application/json' },
  body: JSON.stringify({ target: '08123456789', message: 'Kode OTP: 123456' }),
});
```

### Python
```python
import requests
requests.post('http://localhost:5001/send',
    headers={'Authorization': 'TOKEN_DEVICE'},
    data={'target': '08123456789', 'message': 'Kode OTP: 123456'})
```

---

## 📂 Struktur Project
```
.
├── server.js            # Express: admin API + endpoint /send (Fonnte-compatible)
├── src/
│   ├── session.js       # Satu koneksi WhatsApp (Baileys) per device
│   └── manager.js       # Kelola banyak device + token + persistensi
├── public/index.html    # Dashboard admin (login, device, QR, token, test kirim)
├── data/devices.json    # Metadata device & token  (gitignored)
├── auth/<device-id>/     # Sesi login WhatsApp tiap device (gitignored)
├── .env                 # PORT & ADMIN_PASSWORD (gitignored)
└── start.bat            # Launcher Windows
```

---

## ⚠️ Catatan & Praktik Aman
- Gunakan nomor WhatsApp **khusus gateway**, bukan nomor pribadi utama.
- **Jangan** kirim pesan massal/spam — berisiko nomor diblokir WhatsApp. Untuk OTP volume wajar aman.
- `data/devices.json` & `.env` berisi rahasia — jangan commit / bagikan.
- Agar server tetap jalan walau jendela ditutup: jalankan via [`pm2`](https://pm2.keymetrics.io) atau Task Scheduler Windows.
- Proyek tidak berafiliasi dengan WhatsApp/Meta maupun Fonnte. Gunakan sesuai Ketentuan Layanan WhatsApp.

---

## ❓ Troubleshooting
| Masalah | Solusi |
|--------|--------|
| QR tidak muncul | Tunggu/refresh; QR berganti tiap ~20 detik |
| "Device belum terhubung" | Scan QR device tsb sampai status Terhubung |
| "Nomor tidak terdaftar" | Nomor tujuan tidak punya WhatsApp |
| Token bocor | Klik **Token Baru** pada device → update `.env` project |
| Ganti nomor device | **Hapus** device lalu buat & scan ulang |

---

## 🤝 Kontribusi
Pull request & issue sangat diterima! Fork repo ini, buat branch fitur, lalu ajukan PR.

## 📄 Lisensi
[MIT](LICENSE) — bebas dipakai, dimodifikasi, dan didistribusikan.

---

<div align="center">
<sub>Kata kunci: whatsapp gateway · whatsapp otp api · fonnte alternative · self-hosted whatsapp · baileys · whatsapp rest api · otp verification · kirim wa otomatis · whatsapp api gratis</sub>
</div>
