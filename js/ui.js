// UI 工具：图标、奖杯 SVG、Toast、彩带、代码高亮、编辑器组件
export function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// ---------------------------------------------------------------- 图标
const ICON_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  terminal: '<path d="m4 17 6-5-6-5"/><path d="M12 19h8"/>',
  trophy: '<path d="M8 21h8"/><path d="M12 17v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4v2a3 3 0 0 0 3 3"/><path d="M17 6h3v2a3 3 0 0 1-3 3"/>',
  flame: '<path d="M12 22c4 0 7-2.7 7-6.5 0-2.5-1.5-4.5-3-6.5-.5 1.5-1.5 2.5-2.5 3C13 9 12 5.5 9.5 2 9 5 7 6.5 5.5 9 4 11.5 5 22 12 22z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play: '<path d="M7 4.5v15l12-7.5-12-7.5z" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  sparkles: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z"/>',
  code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 5-3 14"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14.5c-.8.7-1.5 1.6-1.5 2.5h-4c0-.9-.7-1.8-1.5-2.5z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chevronRight: '<path d="m9 6 6 6-6 6"/>',
  chevronLeft: '<path d="m15 6-6 6 6 6"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
  arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1.5 7 5-3 5 3-1.5-7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  barChart: '<path d="M3 21h18"/><rect x="5" y="11" width="3.5" height="7" rx="1"/><rect x="10.2" y="6" width="3.5" height="12" rx="1"/><rect x="15.5" y="9" width="3.5" height="9" rx="1"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  star: '<path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3 1.2-6.2L3 9.5l6.3-.8Z"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 20h16"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>',
  rocket: '<path d="M5 15c-1 2-1 4 0 5 1 1 3 1 5 0"/><path d="M14 4c3 0 6 3 6 6-1.5 4.5-5 8-10 10l-2-2-2-2C8 12 10.5 7.5 14 4z"/><circle cx="15" cy="9" r="1.5"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 7v10"/><path d="M6 12c0-2 2-3 4-3h6"/>',
  box: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="m4 7.5 8 4.5 8-4.5"/><path d="M12 12v9"/>',
  swap: '<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3z"/><path d="m9 12 2 2 4-4"/>',
  cube: '<path d="m12 2 8 4.6v9.2L12 22l-8-6.2V6.6L12 2z"/><path d="M12 22v-9.2"/><path d="m4 6.6 8 4.6 8-4.6"/><path d="M8 4.3 16 9v4"/>',
  library: '<rect x="4" y="4" width="4" height="16" rx="1"/><rect x="10" y="4" width="4" height="16" rx="1"/><path d="m16.5 5.5 3.5 14"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  crown: '<path d="m3 8 4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  circle: '<circle cx="12" cy="12" r="9"/>',
  send: '<path d="m21 3-9.5 9.5"/><path d="M21 3 14.5 21l-3-7.5L4 10.5 21 3z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1.08-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 8.92a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  fileText: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
  quote: '<path d="M10 11H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6c0 2.5-1.5 4-4 4.5"/><path d="M20 11h-4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6c0 2.5-1.5 4-4 4.5"/>',
  trendUp: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  checkSquare: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="m8 12.5 3 3 5-6"/>',
  arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};

export function icon(name, size = 18, cls = "") {
  const p = ICON_PATHS[name] || ICON_PATHS.circle;
  return `<svg class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}

// ---------------------------------------------------------------- 奖杯 SVG
function hexToRgb(hex) {
  let h = (hex || "#f59e0b").replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(hex, target, ratio) {
  const [r, g, b] = hexToRgb(hex);
  const t = target === "white" ? [255, 255, 255] : [15, 23, 42];
  const f = (v, tv) => Math.round(v + (tv - v) * ratio);
  return `rgb(${f(r, t[0])}, ${f(g, t[1])}, ${f(b, t[2])})`;
}

let trophySeq = 0;
export function trophySVG(def, earned = true, size = 72) {
  const uid = `tg${++trophySeq}`;
  const c = earned ? (def.color || "#f59e0b") : "#4d5f85";
  const light = earned ? mix(c, "white", 0.32) : "#7186ad";
  const dark = earned ? mix(c, "dark", 0.22) : "#2c3a58";
  const label = def.icon || "★";
  const textColor = earned ? "#ffffff" : "#b6c4de";
  return `<svg class="trophy-svg ${earned ? "earned" : "locked"}" width="${size}" height="${size}" viewBox="0 0 72 72" aria-hidden="true">
    <defs>
      <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${c}"/>
      </linearGradient>
    </defs>
    <path d="M21 15H10v5.5C10 28 15 32.5 22.5 33" fill="none" stroke="url(#${uid})" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M51 15h11v5.5C62 28 57 32.5 49.5 33" fill="none" stroke="url(#${uid})" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M20 9h32v14c0 11-7 19-16 19s-16-8-16-19V9z" fill="url(#${uid})"/>
    <path d="M27 14v9c0 5.5 2.2 9.6 5.5 11.5" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="32.5" y="41" width="7" height="9" fill="${dark}"/>
    <rect x="23" y="49" width="26" height="6" rx="2.5" fill="url(#${uid})"/>
    <rect x="18" y="55" width="36" height="7" rx="3.2" fill="${dark}"/>
    <text x="36" y="28.5" text-anchor="middle" font-size="14" font-weight="800" fill="${textColor}" font-family="ui-sans-serif, system-ui, 'PingFang SC', sans-serif">${esc(label)}</text>
  </svg>`;
}

// ---------------------------------------------------------------- Python Logo（蓝黄双蛇）
export function pyLogoSVG(size = 48, cls = "") {
  return `<svg class="py-logo ${cls}" width="${size}" height="${size}" viewBox="0 0 256 256" aria-hidden="true">
    <defs>
      <linearGradient id="pyb-${size}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b9bf0"/><stop offset="1" stop-color="#2b6cb8"/></linearGradient>
      <linearGradient id="pyy-${size}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe06a"/><stop offset="1" stop-color="#f6b934"/></linearGradient>
    </defs>
    <path fill="url(#pyb-${size})" d="M126.916 0C60.68 0 64.972 28.706 64.972 28.706l.063 29.742h63.08v8.928H40.786S0 63.186 0 130.118c0 66.932 35.571 64.559 35.571 64.559h21.233v-31.061s-1.144-35.571 34.997-35.571h60.254s33.835.547 33.835-32.713V33.471S190.429 0 126.916 0zM90.978 15.331c6.36 0 11.503 5.144 11.503 11.503 0 6.36-5.143 11.503-11.503 11.503-6.359 0-11.503-5.143-11.503-11.503 0-6.359 5.144-11.503 11.503-11.503z"/>
    <path fill="url(#pyy-${size})" d="M128.05 256c66.236 0 61.944-28.706 61.944-28.706l-.063-29.742h-63.08v-8.928h87.329S256 192.814 256 125.882c0-66.932-35.571-64.559-35.571-64.559h-21.233v31.061s1.144 35.571-34.997 35.571h-60.254s-33.835-.547-33.835 32.713v56.861S64.967 256 128.05 256zm35.938-15.331c-6.36 0-11.503-5.144-11.503-11.503 0-6.36 5.143-11.503 11.503-11.503 6.359 0 11.503 5.143 11.503 11.503 0 6.359-5.144 11.503-11.503 11.503z"/>
  </svg>`;
}

// 选择并压缩头像（居中裁方 480px → JPEG DataURL）
export function pickAvatarFile(onDone) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.style.display = "none";
  document.body.appendChild(input);
  input.addEventListener("change", () => {
    const file = input.files && input.files[0];
    input.remove();
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast("请选择图片文件（JPG / PNG 等）", "error"); return; }
    if (file.size > 12 * 1024 * 1024) { toast("图片过大，请选择 12MB 以内的照片", "error"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 480;
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        const canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        const g = canvas.getContext("2d");
        g.fillStyle = "#0f1b36"; g.fillRect(0, 0, size, size);
        g.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        let dataUrl;
        try { dataUrl = canvas.toDataURL("image/jpeg", 0.86); } catch (err) { toast("图片处理失败，请换一张试试", "error"); return; }
        onDone(dataUrl);
      };
      img.onerror = () => toast("图片解析失败，请换一张试试", "error");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  input.click();
}

// 学习时长格式化：累计（≥1 小时按小时，≥10 小时取整）
export function fmtStudyTotal(sec) {
  const h = (sec || 0) / 3600;
  if (h >= 10) return `${Math.round(h)} 小时`;
  if (h >= 1) return `${h.toFixed(1)} 小时`;
  const m = Math.floor((sec || 0) / 60);
  return m < 1 && sec > 0 ? "<1 分钟" : `${m} 分钟`;
}
export function fmtStudyToday(sec) {
  if (!sec || sec <= 0) return "0 分钟";
  const m = Math.floor(sec / 60);
  if (m < 1) return "<1 分钟";
  if (m >= 60) return `${(m / 60).toFixed(1)} 小时`;
  return `${m} 分钟`;
}

// ---------------------------------------------------------------- Toast
let toastBox;
export function toast(msg, type = "info", ms = 2600) {
  if (!toastBox) {
    toastBox = document.createElement("div");
    toastBox.className = "toast-box";
    toastBox.id = "toasts";
    document.body.appendChild(toastBox);
  }
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  const ic = type === "success" ? "checkCircle" : type === "error" ? "info" : type === "trophy" ? "trophy" : "sparkles";
  el.innerHTML = `${icon(ic, 18)}<span>${esc(msg)}</span>`;
  toastBox.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 320);
  }, ms);
}

// ---------------------------------------------------------------- 彩带
export function confetti(duration = 2200) {
  const canvas = document.createElement("canvas");
  canvas.className = "confetti-canvas";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  const resize = () => {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const colors = ["#3b82f6", "#fbbf24", "#22c55e", "#ec4899", "#8b5cf6", "#f97316", "#06b6d4"];
  const N = Math.min(150, Math.floor(window.innerWidth / 9));
  const parts = Array.from({ length: N }, () => ({
    x: Math.random() * window.innerWidth,
    y: -20 - Math.random() * window.innerHeight * 0.5,
    w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
    vx: -1.5 + Math.random() * 3, vy: 2 + Math.random() * 3.5,
    rot: Math.random() * Math.PI, vr: -0.15 + Math.random() * 0.3,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const start = performance.now();
  let raf;
  const tick = (now) => {
    const elapsed = now - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const fade = elapsed > duration ? Math.max(0, 1 - (elapsed - duration) / 600) : 1;
    ctx.globalAlpha = fade;
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.025;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      if (p.y > window.innerHeight + 30) { p.y = -20; p.x = Math.random() * window.innerWidth; }
    }
    if (elapsed < duration + 700) raf = requestAnimationFrame(tick);
    else { cancelAnimationFrame(raf); canvas.remove(); }
  };
  raf = requestAnimationFrame(tick);
}

// ---------------------------------------------------------------- Python 语法高亮（轻量）
const PY_KW = new Set(("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case").split(" "));
const PY_BI = new Set(("abs aiter all anext any ascii bin bool breakpoint bytearray bytes callable chr classmethod compile complex delattr dict dir divmod enumerate eval exec filter float format frozenset getattr globals hasattr hash help hex id input int isinstance issubclass iter len list locals map max memoryview min next object oct open ord pow print property range repr reversed round set setattr slice sorted staticmethod str sum super tuple type vars zip __name__ __doc__ Exception ValueError TypeError KeyError IndexError ZeroDivisionError RuntimeError StopIteration SystemExit ExceptionGroup").split(" "));
const TOKEN_RE = /(#[^\n]*)|((?:[rRbBuUfF]{0,2})(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;

export function highlightPython(code) {
  let out = "", last = 0, m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) out += esc(code.slice(last, m.index));
    const [tok, comment, str, num, ident] = m;
    if (comment) out += `<span class="tk-c">${esc(comment)}</span>`;
    else if (str) out += `<span class="tk-s">${esc(str)}</span>`;
    else if (num) out += `<span class="tk-n">${esc(num)}</span>`;
    else if (ident) {
      const before = code.slice(Math.max(0, m.index - 12), m.index);
      const nextCh = code[m.index + tok.length];
      if (PY_KW.has(ident)) out += `<span class="tk-k">${esc(ident)}</span>`;
      else if (/^\s*(def|class)\s+$/.test(before)) out += `<span class="tk-d">${esc(ident)}</span>`;
      else if (nextCh === "(") out += `<span class="tk-f">${esc(ident)}</span>`;
      else if (PY_BI.has(ident)) out += `<span class="tk-b">${esc(ident)}</span>`;
      else out += esc(ident);
    } else out += esc(tok);
    last = m.index + tok.length;
  }
  if (last < code.length) out += esc(code.slice(last));
  return out;
}

export function codeBlockHTML(code) {
  return `<div class="code-card"><div class="code-card-bar"><span class="code-dots"><i></i><i></i><i></i></span><span>Python</span><button class="code-copy" data-copy-code>${icon("copy", 14)} 复制</button></div><pre class="code-block"><code>${highlightPython(code)}</code></pre></div>`;
}

// 复制 & 全局复制按钮（事件委托）
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fallthrough */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) { return false; }
}

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy-code], .code-copy");
  if (!btn) return;
  let text = btn.getAttribute("data-copy-code");
  if (!text) {
    const card = btn.closest(".code-card, .runner");
    const codeEl = card && card.querySelector("pre code, textarea");
    text = codeEl ? (codeEl.tagName === "TEXTAREA" ? codeEl.value : codeEl.innerText) : "";
  }
  if (text && (await copyText(text))) {
    const old = btn.innerHTML;
    btn.innerHTML = `${icon("check", 14)} 已复制`;
    setTimeout(() => { btn.innerHTML = old; }, 1500);
  }
});

// ---------------------------------------------------------------- 可复用代码编辑器 + 输出面板
function insertAtCursor(ta, text, selectBack = 0) {
  const start = ta.selectionStart, end = ta.selectionEnd;
  ta.setRangeText(text, start, end, "end");
  if (selectBack) ta.setSelectionRange(ta.selectionStart - selectBack, ta.selectionStart);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
}

export function syncGutter(ta, gutter) {
  const lines = ta.value.split("\n").length;
  gutter.textContent = Array.from({ length: lines }, (_, i) => i + 1).join("\n");
  gutter.scrollTop = ta.scrollTop;
}

/**
 * 创建编辑器组件（不绑定具体运行逻辑，调用方通过 wireRun(handler) 接管）
 * opts: { code, stdin: string|null, stdinLabel, runText, minHeight }
 */
export function createEditor(opts = {}) {
  const hasStdin = opts.stdin !== null && opts.stdin !== undefined;
  const wrap = document.createElement("div");
  wrap.className = "runner";
  wrap.innerHTML = `
    <div class="editor-shell">
      <div class="editor-bar">
        <span class="editor-dots"><i></i><i></i><i></i></span>
        <span class="editor-file">${esc(opts.fileName || "main.py")}</span>
        <span class="editor-spacer"></span>
        <button class="editor-tool" data-act="reset" title="恢复初始代码">${icon("rotate", 14)} 重置</button>
        <button class="editor-tool" data-act="copy" title="复制代码">${icon("copy", 14)} 复制</button>
      </div>
      <div class="editor-body">
        <div class="editor-gutter" aria-hidden="true"></div>
        <textarea class="editor-area" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off" wrap="off" placeholder="${esc(opts.placeholder || "# 在这里输入 Python 代码")}" style="min-height:${opts.minHeight || 210}px"></textarea>
      </div>
      ${hasStdin ? `<div class="stdin-row"><label>${icon("send", 14)} 输入（标准输入，每行一个 input() 回答）</label><textarea class="stdin-area" rows="2" spellcheck="false" placeholder="每行一个输入值">${esc(opts.stdin)}</textarea></div>` : ""}
    </div>
    <div class="run-bar">
      <button class="btn btn-run" data-act="run">${icon("play", 16)} <span>${esc(opts.runText || "运行代码")}</span></button>
      <span class="run-hint"><kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Enter</kbd></span>
      <span class="run-extra"></span>
    </div>
    <div class="output-panel" data-state="idle">
      <div class="output-head">
        <span class="output-title">${icon("terminal", 15)} 运行结果</span>
        <span class="status-pill" data-pill>等待运行</span>
      </div>
      <pre class="output-body"><span class="out-placeholder">点击「${esc(opts.runText || "运行代码")}」执行，输出会显示在这里。</span></pre>
    </div>`;
  const ta = wrap.querySelector(".editor-area");
  const gutter = wrap.querySelector(".editor-gutter");
  const stdinArea = wrap.querySelector(".stdin-area");
  const initialCode = opts.code || "";
  ta.value = initialCode;
  syncGutter(ta, gutter);

  ta.addEventListener("input", () => syncGutter(ta, gutter));
  ta.addEventListener("scroll", () => { gutter.scrollTop = ta.scrollTop; });
  ta.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      wrap.querySelector('[data-act="run"]').click();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const start = ta.selectionStart;
        const lineStart = ta.value.lastIndexOf("\n", start - 1) + 1;
        const seg = ta.value.slice(lineStart, lineStart + 4);
        const n = seg.match(/^ {1,4}/);
        if (n) {
          ta.setSelectionRange(lineStart, lineStart + n[0].length);
          ta.setRangeText("", lineStart, lineStart + n[0].length, "start");
          ta.setSelectionRange(Math.max(lineStart, start - n[0].length), Math.max(lineStart, start - n[0].length));
          ta.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } else {
        insertAtCursor(ta, "    ");
      }
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const start = ta.selectionStart, end = ta.selectionEnd;
      if (start !== end) return;
      const lineStart = ta.value.lastIndexOf("\n", start - 1) + 1;
      const line = ta.value.slice(lineStart, start);
      const indent = (line.match(/^\s*/) || [""])[0];
      const extra = /:\s*$/.test(line) ? "    " : "";
      if (indent || extra) {
        e.preventDefault();
        insertAtCursor(ta, "\n" + indent + extra);
      }
    }
  });

  wrap.querySelector('[data-act="reset"]').addEventListener("click", () => {
    ta.value = initialCode;
    if (stdinArea) stdinArea.value = opts.stdin || "";
    syncGutter(ta, gutter);
    setOutput({ state: "idle", placeholder: "已恢复初始代码，点击运行重新执行。" });
    ta.focus();
  });

  function setOutput({ state = "idle", stdout = "", stderr = "", message = "", placeholder = "", ms = null } = {}) {
    const panel = wrap.querySelector(".output-panel");
    const pill = wrap.querySelector("[data-pill]");
    const body = wrap.querySelector(".output-body");
    panel.dataset.state = state;
    const labels = { idle: "等待运行", running: "运行中…", success: "运行成功", error: "运行出错", timeout: "运行超时" };
    pill.textContent = ms != null ? `${labels[state] || ""} · ${ms}ms` : (labels[state] || "");
    if (state === "idle") {
      body.innerHTML = `<span class="out-placeholder">${esc(placeholder || "点击运行执行，输出会显示在这里。")}</span>`;
      return;
    }
    if (state === "running") {
      body.innerHTML = `<span class="out-running"><i class="spinner"></i> 正在执行${message ? "：" + esc(message) : "…"}</span>`;
      return;
    }
    let html = "";
    if (stdout) html += `<span class="out-stdout">${esc(stdout)}</span>`;
    if (stderr) html += `<span class="out-stderr">${esc(stderr)}</span>`;
    if (!html && message) html = esc(message);
    if (!html) html = state === "success" ? `<span class="out-placeholder">（代码执行成功，没有输出）</span>` : `<span class="out-stderr">${esc(message || "执行失败")}</span>`;
    body.innerHTML = html;
    body.scrollTop = 0;
  }

  function setRunning(isRunning) {
    const btn = wrap.querySelector('[data-act="run"]');
    btn.disabled = isRunning;
    btn.classList.toggle("is-loading", isRunning);
  }

  function getStdinValue() {
    return stdinArea ? stdinArea.value : "";
  }

  return {
    el: wrap, textarea: ta, getCode: () => ta.value, setCode: (v) => { ta.value = v; syncGutter(ta, gutter); },
    getStdin: getStdinValue, setOutput, setRunning, syncGutter: () => syncGutter(ta, gutter),
    resetOutput: () => setOutput({ state: "idle" }),
    focus: () => ta.focus(),
  };
}

// 将运行结果格式化到编辑器输出面板
export function showRunResult(editor, res) {
  if (res.status === "timeout") {
    editor.setOutput({ state: "timeout", stderr: res.stderr || "运行超时（超过 10 秒），可能是死循环；解释器已重置，请修改代码后重试。" });
  } else if (res.status === "ok") {
    editor.setOutput({ state: "success", stdout: res.stdout, stderr: res.stderr, ms: res.ms });
  } else {
    editor.setOutput({ state: "error", stdout: res.stdout, stderr: res.stderr || "执行出错", ms: res.ms });
  }
}

export function fmtDateTime(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function fmtDay(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
