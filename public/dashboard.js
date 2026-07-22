const $ = (id) => document.getElementById(id);
let PW = localStorage.getItem("roki_pw") || "";

const icons = {
  check:
    '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
  xcircle:
    '<svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>',
  copy: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0013.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 01-.75.75H9a.75.75 0 01-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 01-2.25 2.25H6.75A2.25 2.25 0 014.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 011.927-.184" /></svg>',
  refresh:
    '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182" /></svg>',
  key: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" /></svg>',
  trash:
    '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" /></svg>',
  plus: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>',
  eye: '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>',
  eyeOff:
    '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>',
};
icons.moon =
  '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" /></svg>';
icons.sun =
  '<svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591 1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" /></svg>';
let tokenVisible = {};

let toastTimer = null;
function toast(msg, isErr) {
  const t = $("toast");
  $("toastIcon").innerHTML = isErr ? icons.xcircle : icons.check;
  $("toastIcon").className =
    "flex-shrink-0 " + (isErr ? "text-red-400" : "text-emerald-400");
  $("toastMsg").textContent = msg;
  t.className =
    "fixed top-4 right-4 z-50 transition-all duration-300 translate-x-0 opacity-100 pointer-events-auto";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    t.className =
      "fixed top-4 right-4 z-50 transition-all duration-300 translate-x-8 opacity-0 pointer-events-none";
  }, 2500);
}

function showModal({
  title,
  message,
  confirmText,
  cancelText,
  input,
  inputPlaceholder,
  danger,
}) {
  return new Promise((resolve) => {
    const overlay = $("modalOverlay");
    $("modalTitle").textContent = title || "";
    $("modalMessage").textContent = message || "";
    $("modalConfirm").textContent = confirmText || "OK";
    $("modalCancel").textContent = cancelText || "Batal";

    const inputEl = $("modalInput");
    if (input) {
      inputEl.classList.remove("hidden");
      inputEl.placeholder = inputPlaceholder || "";
      inputEl.value = "";
    } else {
      inputEl.classList.add("hidden");
    }

    $("modalConfirm").className =
      "px-4 py-2 text-sm font-medium text-white rounded-xl transition-all " +
      (danger
        ? "bg-red-600 hover:bg-red-500"
        : "bg-blue-600 hover:bg-blue-500");

    overlay.classList.remove("hidden");
    overlay.classList.add("flex");

    const cleanup = (val) => {
      overlay.classList.add("hidden");
      overlay.classList.remove("flex");
      $("modalCancel").removeEventListener("click", onCancel);
      $("modalConfirm").removeEventListener("click", onConfirm);
      overlay.removeEventListener("click", onOverlay);
      if (input) inputEl.removeEventListener("keydown", onInputKey);
      resolve(val);
    };
    const onCancel = () => cleanup(input ? null : false);
    const onConfirm = () => {
      if (input) {
        const v = inputEl.value.trim();
        cleanup(v || null);
      } else {
        cleanup(true);
      }
    };
    const onOverlay = (e) => {
      if (e.target === overlay) cleanup(input ? null : false);
    };
    const onInputKey = (e) => {
      if (e.key === "Enter") onConfirm();
      if (e.key === "Escape") onCancel();
    };

    $("modalCancel").addEventListener("click", onCancel);
    $("modalConfirm").addEventListener("click", onConfirm);
    overlay.addEventListener("click", onOverlay);
    if (input) {
      inputEl.addEventListener("keydown", onInputKey);
      setTimeout(() => inputEl.focus(), 100);
    }
  });
}

async function api(path, opts = {}) {
  opts.headers = Object.assign(
    { "Content-Type": "application/json", "x-admin-password": PW },
    opts.headers || {},
  );
  const res = await fetch(path, opts);
  if (res.status === 401) {
    showLogin();
    throw new Error("unauthorized");
  }
  return res.json();
}

function showLogin() {
  $("pw").value = "";
  $("loginErr").classList.add("hidden");
  $("login").classList.remove("hidden");
  $("app").classList.add("hidden");
}
function showApp() {
  $("login").classList.add("hidden");
  $("app").classList.remove("hidden");
  refresh();
}

$("loginBtn").onclick = async () => {
  const pw = $("pw").value.trim();
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password: pw }),
  })
    .then((r) => r.json())
    .catch(() => ({ status: false }));
  if (res.status) {
    PW = pw;
    localStorage.setItem("roki_pw", pw);
    showApp();
  } else {
    const errEl = $("loginErr");
    errEl.textContent = "Password salah";
    errEl.classList.remove("hidden");
  }
};
$("pw").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("loginBtn").click();
});
$("pw").addEventListener("input", () => $("loginErr").classList.add("hidden"));

$("logoutBtn").onclick = async () => {
  const ok = await showModal({
    title: "Keluar?",
    message:
      "Anda akan keluar dari dashboard. Password akan diperlukan untuk masuk kembali.",
    confirmText: "Ya, keluar",
  });
  if (!ok) return;
  localStorage.removeItem("roki_pw");
  PW = "";
  showLogin();
};

$("addBtn").onclick = async () => {
  const name = await showModal({
    title: "Tambah Device Baru",
    message: "Masukkan nama device / project.",
    confirmText: "Buat",
    input: true,
    inputPlaceholder: 'Mis. "Simpel Dinsos"',
  });
  if (!name) return;
  await api("/api/devices", { method: "POST", body: JSON.stringify({ name }) });
  toast("Device dibuat — scan QR untuk menghubungkan");
  refresh();
};

function statusLabel(s) {
  return (
    {
      connected: "Terhubung",
      qr: "Scan QR",
      connecting: "Menghubungkan\u2026",
      disconnected: "Terputus",
    }[s] || s
  );
}

function statusColor(s) {
  return (
    {
      connected: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.4)]",
      qr: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.4)]",
      connecting: "bg-blue-400 animate-pulse",
      disconnected: "bg-red-400",
    }[s] || "bg-slate-400"
  );
}

async function copyToken(token) {
  try {
    await navigator.clipboard.writeText(token);
    toast("Token disalin");
  } catch {
    toast("Gagal menyalin", true);
  }
}
window.copyToken = copyToken;

async function regen(id) {
  const ok = await showModal({
    title: "Buat Ulang Token?",
    message: "Token lama langsung tidak berlaku di semua project.",
    confirmText: "Ya, buat ulang",
    danger: true,
  });
  if (!ok) return;
  await api("/api/devices/" + id + "/token", { method: "POST" });
  toast("Token diperbarui");
  refresh();
}
async function restart(id) {
  await api("/api/devices/" + id + "/restart", { method: "POST" });
  toast("Device direstart");
  refresh();
}
async function del(id) {
  const ok = await showModal({
    title: "Hapus Device?",
    message: "Sesi WhatsApp akan logout. Tindakan ini tidak bisa dibatalkan.",
    confirmText: "Ya, hapus",
    danger: true,
  });
  if (!ok) return;
  await api("/api/devices/" + id, { method: "DELETE" });
  toast("Device dihapus");
  refresh();
}
window.regen = regen;
window.restart = restart;
window.del = del;
window.toggleToken = (id) => {
  tokenVisible[id] = !tokenVisible[id];
  refresh();
};

function render(devices) {
  const testSel = $("testDevice");
  const prevSel = testSel.value;

  const wrap = $("devices");
  if (!devices.length) {
    wrap.innerHTML =
      '<div class="col-span-full flex flex-col items-center justify-center py-16 text-slate-500">' +
      '<svg class="w-12 h-12 mb-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke-width="1" stroke="currentColor">' +
      '<path stroke-linecap="round" stroke-linejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />' +
      "</svg>" +
      '<p class="text-sm">Belum ada device.</p>' +
      '<p class="text-xs mt-1">Klik <b class="text-blue-400">+ Tambah Device</b> untuk membuat token &amp; scan QR.</p>' +
      "</div>";
  } else {
    wrap.innerHTML = devices
      .map((d) => {
        const show = tokenVisible[d.id] || false;
        return (
          '<div class="bg-slate-800/60 backdrop-blur-sm border border-slate-700/40 rounded-2xl p-5 hover:border-slate-600/50 transition-colors">' +
          '<div class="flex items-start justify-between gap-3">' +
          '<div class="min-w-0 flex-1">' +
          '<div class="flex items-center gap-2">' +
          '<h3 class="text-sm font-semibold text-slate-100 truncate">' +
          escapeHtml(d.name) +
          "</h3>" +
          '<span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-700/40 text-slate-300 flex-shrink-0">' +
          '<span class="w-2 h-2 rounded-full ' +
          statusColor(d.status) +
          '"></span>' +
          statusLabel(d.status) +
          "</span>" +
          "</div>" +
          '<div class="text-xs text-slate-400 mt-1.5 space-y-0.5">' +
          (d.number
            ? '<div>Nomor: <span class="text-slate-300 font-medium">' +
              escapeHtml(d.number) +
              "</span></div>"
            : "") +
          '<div>Terkirim: <span class="text-slate-300 font-medium">' +
          (d.messagesSent || 0) +
          "</span> pesan</div>" +
          "</div>" +
          "</div>" +
          "</div>" +
          '<div class="flex items-center gap-2 mt-3">' +
          '<code class="flex-1 px-3 py-1.5 bg-slate-900/60 border border-slate-700/40 rounded-lg text-xs text-slate-300 font-mono truncate">' +
          (show ? escapeHtml(d.token) : "\u2022".repeat(24)) +
          "</code>" +
          '<button class="flex-shrink-0 p-1.5 bg-slate-700/40 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200" onclick="copyToken(\'' +
          d.token +
          '\')" tooltip="Salin token">' +
          icons.copy +
          "</button>" +
          '<button class="flex-shrink-0 p-1.5 bg-slate-700/40 hover:bg-slate-700 rounded-lg transition-colors text-slate-400 hover:text-slate-200" onclick="toggleToken(\'' +
          d.id +
          '\')" tooltip="' +
          (show ? "Sembunyikan token" : "Tampilkan token") +
          '">' +
          (show ? icons.eyeOff : icons.eye) +
          "</button>" +
          "</div>" +
          (d.status === "qr" && d.qr
            ? '<div class="mt-4 bg-white rounded-xl p-4 flex flex-col items-center qr-wrap">' +
              '<img src="' +
              d.qr +
              '" alt="QR Code" class="w-48 h-48" />' +
              '<p class="text-xs text-slate-500 mt-3 text-center">WhatsApp HP &rarr; Perangkat Tertaut &rarr; Tautkan Perangkat</p>' +
              "</div>"
            : "") +
          '<div class="flex items-center gap-2 mt-4 pt-4 border-t border-slate-700/30">' +
          '<button class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-700/40 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors" onclick="restart(\'' +
          d.id +
          '\')" tooltip="Restart koneksi WhatsApp">' +
          icons.refresh +
          "Restart" +
          "</button>" +
          '<button class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-700/40 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors" onclick="regen(\'' +
          d.id +
          '\')" tooltip="Buat token baru">' +
          icons.key +
          "Token Baru" +
          "</button>" +
          '<button class="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-medium rounded-lg transition-colors ml-auto" onclick="del(\'' +
          d.id +
          '\')" tooltip="Hapus device">' +
          icons.trash +
          "Hapus" +
          "</button>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");
  }

  const sorted = [...devices].sort(
    (a, b) => (b.connected ? 1 : 0) - (a.connected ? 1 : 0),
  );
  testSel.innerHTML = sorted.length
    ? sorted
        .map(
          (d) =>
            '<option value="' +
            d.token +
            '">' +
            escapeHtml(d.name) +
            (d.connected ? "" : " (belum terhubung)") +
            "</option>",
        )
        .join("")
    : '<option value="">\u2014 belum ada device \u2014</option>';
  if (prevSel) testSel.value = prevSel;
}

function escapeHtml(s) {
  return String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
}

async function refresh() {
  try {
    const res = await api("/api/devices");
    if (res.status) render(res.devices);
  } catch (_) {}
}

$("testBtn").onclick = async () => {
  const token = $("testDevice").value;
  const r = $("testResult");
  if (!token) {
    r.className =
      "mt-3 text-xs rounded-xl p-3 block bg-red-600/10 text-red-400 leading-relaxed";
    r.textContent = "Pilih device dulu";
    return;
  }
  const btn = $("testBtn");
  btn.disabled = true;
  btn.textContent = "Mengirim\u2026";
  try {
    const res = await fetch("/send", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: token },
      body: JSON.stringify({
        target: $("testTarget").value,
        message: $("testMsg").value,
      }),
    });
    const data = await res.json();
    r.className =
      "mt-3 text-xs rounded-xl p-3 block leading-relaxed " +
      (data.status
        ? "bg-emerald-600/10 text-emerald-400"
        : "bg-red-600/10 text-red-400");
    r.textContent = JSON.stringify(data, null, 2);
    refresh();
  } catch (e) {
    r.className =
      "mt-3 text-xs rounded-xl p-3 block bg-red-600/10 text-red-400 leading-relaxed";
    r.textContent = "Error: " + e.message;
  } finally {
    btn.disabled = false;
    btn.textContent = "Kirim";
  }
};

function setTheme(light) {
  const root = document.documentElement;
  if (light) {
    root.setAttribute("data-theme", "light");
    $("themeIcon").innerHTML = icons.moon;
  } else {
    root.removeAttribute("data-theme");
    $("themeIcon").innerHTML = icons.sun;
  }
  localStorage.setItem("roki_theme", light ? "light" : "dark");
}
$("themeBtn").onclick = () =>
  setTheme(document.documentElement.getAttribute("data-theme") !== "light");

function autoResize(el) {
  el.style.height = "auto";
  el.style.height = el.scrollHeight + "px";
}
$("testMsg").addEventListener("input", function () {
  autoResize(this);
});

function openTestSheet() {
  $("testPanel").classList.add("open");
  $("testBackdrop").classList.add("show");
}
function closeTestSheet() {
  $("testPanel").classList.remove("open");
  $("testBackdrop").classList.remove("show");
}
$("testFab").onclick = openTestSheet;
$("testBackdrop").onclick = closeTestSheet;
$("testClose").onclick = closeTestSheet;

if (localStorage.getItem("roki_theme") === "light") setTheme(true);
if (PW) showApp();
else showLogin();
setInterval(() => {
  if (!$("app").classList.contains("hidden")) refresh();
}, 3000);
