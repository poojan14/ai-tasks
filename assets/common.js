// Shared header, footer and AI model loader for all pages
const PAGES = [
  ["index.html", "Home"],
  ["intel.html", "CDR & Networks"],
  ["cyber.html", "Chat & Crypto"],
  ["field.html", "Drone & Imagery"],
  ["casework.html", "Case Work & NDPS"]
];

(function renderChrome() {
  const here = location.pathname.split("/").pop() || "index.html";
  const header = document.createElement("header");
  header.className = "top";
  header.innerHTML = `<div class="wrap">
    <a class="brand" href="index.html"><span class="badge">NCB</span> AI Field Lab</a>
    <nav class="main">${PAGES.map(([h, t]) =>
      `<a href="${h}" class="${h === here ? "active" : ""}">${t}</a>`).join("")}</nav></div>`;
  document.body.prepend(header);

  const idx = PAGES.findIndex(p => p[0] === here);
  const prev = PAGES[idx - 1], next = PAGES[idx + 1];
  const footer = document.createElement("footer");
  footer.innerHTML = `<div class="wrap">
    <div class="pager">
      <span>${prev ? `<a href="${prev[0]}">← ${prev[1]}</a>` : ""}</span>
      <span>${next ? `<a href="${next[0]}">${next[1]} →</a>` : ""}</span>
    </div>
    <p>Training showcase only. All demos run <b>inside your browser</b> — no text, image or audio you enter is uploaded anywhere.
    AI models are downloaded once from the Hugging Face CDN and cached. Use only dummy / sanitised data on public machines.
    Legal references are for training — always follow current NDPS Act provisions, court rulings and departmental SOPs.</p>
  </div>`;
  document.body.append(footer);
})();

// Lazy-load Transformers.js (runs open-source AI models in the browser, free, no API key)
let _tf = null;
async function loadTransformers() {
  if (!_tf) _tf = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3");
  return _tf;
}
const _pipes = {};
async function getPipeline(task, model, statusEl, opts = {}) {
  const key = task + "|" + model;
  if (_pipes[key]) return _pipes[key];
  setStatus(statusEl, `Loading AI model "${model}" (first time only, may take a minute)…`, true);
  const { pipeline } = await loadTransformers();
  const seen = {};
  _pipes[key] = await pipeline(task, model, {
    ...opts,
    progress_callback: p => {
      if (p.status === "progress" && p.file) {
        seen[p.file] = p.progress || 0;
        const avg = Object.values(seen).reduce((a, b) => a + b, 0) / Object.keys(seen).length;
        setStatus(statusEl, `Downloading model… ${avg.toFixed(0)}%`, true);
      }
    }
  });
  setStatus(statusEl, "Model ready ✓");
  return _pipes[key];
}

function setStatus(el, msg, busy = false) {
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle("busy", !!busy);
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Shared identifier extractor (used on several pages)
const ID_PATTERNS = [
  ["Mobile (IN)", /(?<![\w])(?:\+?91[\s-]?|0)?[6-9]\d{9}(?![\w])/g],
  ["UPI ID", /\b[\w.\-]{2,256}@(?:ok\w+|ybl|ibl|axl|paytm|upi|apl|yapl|ptyes|ptsbi|ptaxis|pthdfc|icici|sbi|hdfcbank|axisbank|kotak|freecharge|jio|airtel|waicici|wahdfcbank|abfspay|fbl|idfcbank|rbl|indus|barodampay|unionbankofindia|pnb)\b/gi],
  ["E-mail", /\b[\w.+\-]+@[\w\-]+\.[\w.\-]{2,}\b/g],
  ["IFSC", /\b[A-Z]{4}0[A-Z0-9]{6}\b/g],
  ["Bank A/c (9-18 digits)", /(?<![\w])\d{9,18}(?![\w])/g],
  ["BTC wallet", /\b(?:bc1[a-z0-9]{25,59}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})\b/g],
  ["ETH / BEP20 wallet", /\b0x[a-fA-F0-9]{40}\b/g],
  ["TRON (USDT-TRC20)", /\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g],
  ["Telegram handle / link", /(?:t\.me\/[\w_]{4,}|(?<![\w.])@[A-Za-z][\w_]{4,31}\b(?!\.))/g],
  ["URL", /\bhttps?:\/\/[^\s<>"]+/g],
  ["Amount (₹)", /(?:₹\s?|\b(?:rs\.?|inr)\s?)\d[\d,]*(?:\.\d+)?/gi]
];
function extractIdentifiers(text) {
  const out = [];
  const taken = new Set();
  for (const [type, re] of ID_PATTERNS) {
    for (const m of text.matchAll(re)) {
      const v = m[0].trim();
      if (taken.has(v)) continue;
      // avoid double-counting mobile numbers as bank accounts
      if (type.startsWith("Bank") && /^(?:91)?[6-9]\d{9}$/.test(v)) continue;
      taken.add(v);
      out.push({ type, value: v });
    }
  }
  return out;
}

// Copy a sample's text into the clipboard (falls back to selecting it)
function copyFrom(id, btn) {
  const el = document.getElementById(id);
  const txt = el.value !== undefined ? el.value : el.textContent;
  const done = () => { const o = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => btn.textContent = o, 1500); };
  if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, () => { el.select && el.select(); });
  else { el.select && el.select(); document.execCommand("copy"); done(); }
}
