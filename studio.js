/* =============================================================
   STUDIO: an in-browser design editor
   Built on Fabric.js (drawing/editing), jsPDF (PDF export) and
   JSZip (multi-page image downloads). Designs are saved
   automatically in the visitor's own browser.
   ============================================================= */
/* global fabric, jspdf, JSZip, STUDIO_TEMPLATES, STUDIO_SIZES, STUDIO_CATEGORIES, ICON_LIBRARY, STICKERS, GRADIENTS */

const FONTS = ["Inter", "Poppins", "Montserrat", "Raleway", "Space Grotesk", "Oswald", "Anton", "Bebas Neue",
               "Instrument Serif", "Playfair Display", "DM Serif Display", "Lora", "Merriweather",
               "Caveat", "Dancing Script", "Pacifico"];
const SWATCHES = ["#FFFFFF", "#F7F3EC", "#F1E4D6", "#F2E8C9", "#E4ECE8", "#DCE4EE", "#E3DDEE", "#F0DAD4",
                  "#15171A", "#4A4F57", "#1F3D36", "#2E4A7A", "#5B4A8A", "#9C4A3A", "#C8763C", "#E8B48A"];
const STORAGE_KEY = "shortcut-studio-design";
// Extra properties saved with each object
const SERIAL_PROPS = ["locked", "adjust", "frame", "isIcon", "iconName", "placeholder", "effect", "effectColor", "baseFill", "dash"];

fabric.textureSize = 4096;            // allow photo filters on large images
fabric.Object.NUM_FRACTION_DIGITS = 3;

/* ---- Sharpness settings ---- */
// Draw every item fresh instead of from a low-resolution cached copy (keeps text crisp)
fabric.Object.prototype.objectCaching = false;
// Use the browser's best quality when photos are shrunk or enlarged
const drawImageSharp = fabric.Image.prototype._render;
fabric.Image.prototype._render = function (ctx) {
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return drawImageSharp.call(this, ctx);
};
const THUMB_SIZE = 360;               // pixel size of page thumbnails
const TEMPLATE_THUMB_SIZE = 480;      // pixel size of template previews

/* ---------------- Small helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const slug = (s) => String(s).trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";
const isSmall = () => window.matchMedia("(max-width: 900px)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nextFrame = () => new Promise((r) => setTimeout(r));

function toHex(c) {
  if (!c || typeof c !== "string" || c === "transparent") return "#ffffff";
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  try { return "#" + new fabric.Color(c).toHex().toLowerCase(); } catch { return "#000000"; }
}
function hexToRgba(hex, a) {
  const h = toHex(hex).slice(1);
  return `rgba(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)}, ${a})`;
}
function dataURLtoBlob(u) {
  const [head, body] = u.split(",");
  const mime = head.match(/:(.*?);/)[1];
  const bin = atob(body);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2600);
}

/* ---------------- Interface icons ---------------- */
const ICONS = {
  undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',
  redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 15-6.7L21 13"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  line: '<path d="M4 20 20 4"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  shapes: '<circle cx="7.5" cy="7.5" r="4.5"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M17 3l4 7h-8z"/><path d="M3 21l4-7 4 7z"/>',
  droplet: '<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.3 0z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  bold: '<path d="M6 4h8a4 4 0 0 1 0 8H6z"/><path d="M6 12h9a4 4 0 0 1 0 8H6z"/>',
  italic: '<path d="M19 4h-9M14 20H5M15 4 9 20"/>',
  underline: '<path d="M6 3v7a6 6 0 0 0 12 0V3M4 21h16"/>',
  "align-left": '<path d="M17 10H3M21 6H3M21 14H3M17 18H3"/>',
  "align-center": '<path d="M18 10H6M21 6H3M21 14H3M18 18H6"/>',
  "align-right": '<path d="M21 10H7M21 6H3M21 14H3M21 18H7"/>',
  "align-justify": '<path d="M21 10H3M21 6H3M21 14H3M21 18H3"/>',
  spacing: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/><path d="M2 12h3M19 12h3"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  down: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
  "to-front": '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
  "to-back": '<rect x="3" y="3" width="13" height="13" rx="2"/><path d="M20 8v11a1 1 0 0 1-1 1H8"/>',
  center: '<circle cx="12" cy="12" r="3"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  position: '<path d="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"/>',
  opacity: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  select: '<path d="M5 3h2M11 3h2M17 3h2M3 5v2M3 11v2M3 17v2M21 5v2M21 11v2M21 17v2M5 21h2M11 21h2M17 21h2"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  unlock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4h6v2"/>',
  flip: '<path d="M12 3v18M16 7l4 5-4 5zM8 7l-4 5 4 5z"/>',
  fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  maximize: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  group: '<rect x="4" y="4" width="8" height="8" rx="1"/><rect x="12" y="12" width="8" height="8" rx="1"/><path d="M1 1h4M19 1h4v4M23 19v4h-4M5 23H1v-4M1 5V1" />',
  ungroup: '<rect x="2" y="2" width="9" height="9" rx="1"/><rect x="13" y="13" width="9" height="9" rx="1"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  "eye-off": '<path d="M17.9 17.9A10 10 0 0 1 12 19c-6.5 0-10-7-10-7a18 18 0 0 1 4.1-5M9.9 4.2A9 9 0 0 1 12 4c6.5 0 10 7 10 7a18 18 0 0 1-2.2 3.2M1 1l22 22"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  "al-left": '<path d="M4 2v20"/><rect x="8" y="6" width="12" height="4" rx="1"/><rect x="8" y="14" width="7" height="4" rx="1"/>',
  "al-center": '<path d="M12 2v20"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>',
  "al-right": '<path d="M20 2v20"/><rect x="4" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="7" height="4" rx="1"/>',
  "al-top": '<path d="M2 4h20"/><rect x="6" y="8" width="4" height="12" rx="1"/><rect x="14" y="8" width="4" height="7" rx="1"/>',
  "al-middle": '<path d="M2 12h20"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>',
  "al-bottom": '<path d="M2 20h20"/><rect x="6" y="4" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="7" rx="1"/>'
};
const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ""}</svg>`;
function paintIcons(root = document) {
  $$("[data-icon]", root).forEach((el) => {
    const old = el.querySelector(":scope > svg.icon");
    if (old) old.remove();
    el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
  });
}

/* ---------------- Fabric setup ---------------- */
fabric.Object.prototype.set({
  transparentCorners: false, cornerColor: "#FFFFFF", cornerStrokeColor: "#1F3D36",
  borderColor: "#1F3D36", cornerSize: 11, cornerStyle: "circle", borderScaleFactor: 1.5, padding: 2
});

const canvas = new fabric.Canvas("c", {
  preserveObjectStacking: true,
  backgroundColor: "#FFFFFF",
  selectionColor: "rgba(31, 61, 54, .08)",
  selectionBorderColor: "#1F3D36",
  selectionLineWidth: 1,
  fireRightClick: true,
  stopContextMenu: true
});

// The whole design: its size and its pages (each page is saved as JSON)
const doc = { name: "Untitled design", width: 1080, height: 1080, pages: [{ json: null, thumb: null }], current: 0 };
let zoom = 1;
let shapeColor = "#1F3D36";
let clipboard = null;
let guides = [];
const blankPageJSON = (bg = "#FFFFFF") => ({ version: fabric.version, objects: [], background: bg });

/* ---------------- Zoom ---------------- */
function applyZoom(z) {
  zoom = clamp(z, 0.05, 4);
  // Match the screen's sharpness (Windows display scaling, browser zoom, retina screens)
  fabric.devicePixelRatio = window.devicePixelRatio || 1;
  canvas.setZoom(zoom);
  canvas.setDimensions({ width: Math.round(doc.width * zoom), height: Math.round(doc.height * zoom) });
  canvas.renderAll();   // resizing clears the drawing, so redraw right away
  $("#zoom-label").textContent = Math.round(zoom * 100) + "%";
}
function fitZoom() {
  const ws = $("#workspace");
  const pad = isSmall() ? 32 : 64;
  const z = Math.min((ws.clientWidth - pad) / doc.width, (ws.clientHeight - pad) / doc.height);
  applyZoom(z > 0 ? z : 0.2);
}
window.addEventListener("resize", debounce(() => { fitZoom(); renderPages(); }, 150));
// Re-draw sharply if the window moves to a screen with different scaling
(function watchScreenScale() {
  const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
  mq.addEventListener("change", () => { applyZoom(zoom); watchScreenScale(); }, { once: true });
})();
$("#zoom-in").onclick = () => applyZoom(zoom * 1.2);
$("#zoom-out").onclick = () => applyZoom(zoom / 1.2);
$("#zoom-fit").onclick = fitZoom;
$("#zoom-label").onclick = fitZoom;
$("#workspace").addEventListener("wheel", (e) => {
  if (!e.ctrlKey) return;              // Ctrl + mouse wheel = zoom
  e.preventDefault();
  applyZoom(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
}, { passive: false });

function updateStatus() {
  $("#size-label").textContent = `Page ${doc.current + 1} of ${doc.pages.length}  ·  ${doc.width} × ${doc.height} px`;
  updateDownloadSize();
}

/* ---------------- Fonts ---------------- */
function loadFont(family) {
  return Promise.all([
    document.fonts.load(`400 40px "${family}"`),
    document.fonts.load(`700 40px "${family}"`),
    document.fonts.load(`italic 400 40px "${family}"`)
  ]).catch(() => {});
}
function loadAllFonts() {
  const all = Promise.all(FONTS.map(loadFont));
  const timeout = new Promise((r) => setTimeout(r, 4000)); // don't wait forever if offline
  return Promise.race([all, timeout]);
}

/* =============================================================
   BUILDING OBJECTS
   ============================================================= */
function starPoints(outer, inner, n = 5) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI / n) * i - Math.PI / 2;
    pts.push({ x: outer + r * Math.cos(a), y: outer + r * Math.sin(a) });
  }
  return pts;
}

// Turn icon markup (paths, circles, rects) into one path, so it is a single colorable object
function iconPathData(markup) {
  const svg = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${markup}</svg>`, "image/svg+xml").documentElement;
  const parts = [];
  for (const el of svg.children) {
    const n = (a) => parseFloat(el.getAttribute(a) || 0);
    if (el.tagName === "path") parts.push(el.getAttribute("d"));
    else if (el.tagName === "circle") {
      const cx = n("cx"), cy = n("cy"), r = n("r");
      parts.push(`M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`);
    } else if (el.tagName === "rect") {
      const x = n("x"), y = n("y"), w = n("width"), h = n("height"), r = Math.min(n("rx"), w / 2, h / 2);
      parts.push(r
        ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`
        : `M${x} ${y}h${w}v${h}h${-w}Z`);
    }
  }
  return parts.join(" ");
}
function iconObject(name, color = "#1F3D36", size = 160, strokeWidth = 2) {
  const markup = ICON_LIBRARY[name];
  if (!markup) return null;
  const p = new fabric.Path(iconPathData(markup), {
    fill: null, stroke: color, strokeWidth, strokeLineCap: "round", strokeLineJoin: "round"
  });
  p.scale(size / Math.max(p.width, p.height));
  p.set({ isIcon: true, iconName: name });
  return p;
}

// Gray "add your photo" picture used for empty photo frames
const PLACEHOLDER = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 600;
  const g = c.getContext("2d");
  g.fillStyle = "#DEDBD3"; g.fillRect(0, 0, 600, 600);
  g.strokeStyle = "#FFFFFF"; g.lineWidth = 14; g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.moveTo(190, 390); g.lineTo(270, 290); g.lineTo(330, 350); g.lineTo(370, 310); g.lineTo(430, 390); g.closePath(); g.stroke();
  g.beginPath(); g.arc(250, 225, 26, 0, Math.PI * 2); g.stroke();
  return c;
})();

function naturalSize(img) {
  const el = img._originalElement || img.getElement();
  return [el.naturalWidth || el.width, el.naturalHeight || el.height];
}
// Scale and crop an image so it fills a box completely (like "cover")
function coverCrop(img, boxW, boxH) {
  const [nw, nh] = naturalSize(img);
  const sc = Math.max(boxW / nw, boxH / nh);
  const cw = boxW / sc, ch = boxH / sc;
  img.set({ cropX: (nw - cw) / 2, cropY: (nh - ch) / 2, width: cw, height: ch, scaleX: sc, scaleY: sc });
}

function frameClip(name, w, h) {
  const m = Math.min(w, h), c = { originX: "center", originY: "center", left: 0, top: 0 };
  switch (name) {
    case "circle": return new fabric.Circle({ radius: m / 2, ...c });
    case "oval": return new fabric.Ellipse({ rx: w / 2, ry: h / 2, ...c });
    case "square": return new fabric.Rect({ width: m, height: m, ...c });
    case "rounded": return new fabric.Rect({ width: w, height: h, rx: m * 0.1, ry: m * 0.1, ...c });
    case "arch": { const r = Math.min(w / 2, h); return new fabric.Path(`M0 ${h} L0 ${r} A${r} ${r} 0 0 1 ${w} ${r} L${w} ${h} Z`, c); }
    case "star": return new fabric.Polygon(starPoints(m / 2, m / 4.4), c);
    case "heart": { const p = new fabric.Path("M12 21C5 15 2 11.5 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3.5-3 7-10 13z", c); p.scale(m / 21); return p; }
    default: return null;
  }
}
function setFrame(img, name) {
  img.frame = name && name !== "none" ? name : null;
  img.clipPath = frameClip(name, img.width, img.height) || null;
  img.dirty = true;
  img.setCoords();
}
function photoObject(s) {
  const img = new fabric.Image(PLACEHOLDER, { left: s.left || 0, top: s.top || 0 });
  coverCrop(img, s.width || 400, s.height || 400);
  img.placeholder = true;
  if (s.frame && s.frame !== "none") setFrame(img, s.frame);
  return img;
}

function makeBackground(spec, w, h) {
  if (!spec) return "#FFFFFF";
  if (typeof spec === "string") return spec;
  if (spec.gradient) {
    const [c1, c2] = spec.gradient;
    const coords = spec.dir === "vertical" ? { x1: 0, y1: 0, x2: 0, y2: h }
      : spec.dir === "horizontal" ? { x1: 0, y1: 0, x2: w, y2: 0 } : { x1: 0, y1: 0, x2: w, y2: h };
    return new fabric.Gradient({ type: "linear", gradientUnits: "pixels", coords, colorStops: [{ offset: 0, color: c1 }, { offset: 1, color: c2 }] });
  }
  return "#FFFFFF";
}

function buildObject(s) {
  let o = null;
  switch (s.type) {
    case "text":
      o = new fabric.Textbox(s.text, {
        left: s.left, top: s.top, width: s.width || 400,
        fontSize: s.fontSize || 40, fontFamily: s.fontFamily || "Inter",
        fontWeight: s.fontWeight || "400", fontStyle: s.fontStyle || "normal",
        fill: s.fill || "#15171A", textAlign: s.textAlign || "left",
        lineHeight: s.lineHeight || 1.16, charSpacing: s.charSpacing || 0
      });
      break;
    case "rect":
      o = new fabric.Rect({
        left: s.left, top: s.top, width: s.width, height: s.height, rx: s.rx || 0, ry: s.rx || 0,
        fill: s.fill ?? "#1F3D36", stroke: s.stroke || null, strokeWidth: s.strokeWidth || 0, strokeUniform: true
      });
      break;
    case "circle":
      o = new fabric.Circle({ left: s.left, top: s.top, radius: s.radius, fill: s.fill ?? "#1F3D36", stroke: s.stroke || null, strokeWidth: s.strokeWidth || 0, strokeUniform: true });
      break;
    case "line":
      o = new fabric.Line([s.x1, s.y1, s.x2, s.y2], { stroke: s.stroke || "#15171A", strokeWidth: s.strokeWidth || 2 });
      break;
    case "star":
      o = new fabric.Polygon(starPoints(s.size / 2, s.size / 4.4), { left: s.left, top: s.top, fill: s.fill || "#C8763C" });
      break;
    case "icon":
      o = iconObject(s.name, s.color, s.size, s.strokeWidth);
      if (o) o.set({ left: s.left, top: s.top });
      break;
    case "photo":
      o = photoObject(s);
      break;
  }
  if (o && s.opacity !== undefined) o.set({ opacity: s.opacity });
  return o;
}

/* =============================================================
   PAGES, HISTORY (UNDO/REDO) & AUTOSAVE
   ============================================================= */
let history = [], hIndex = -1, restoring = false;

function commitPage() {
  const p = doc.pages[doc.current];
  if (!p) return;
  p.json = canvas.toJSON(SERIAL_PROPS);
  try {
    p.thumb = canvas.toDataURL({ format: "jpeg", quality: 0.8, multiplier: (THUMB_SIZE / Math.max(doc.width, doc.height)) / zoom });
    const img = $(`.page-thumb[data-p="${doc.current}"] img`);
    if (img) img.src = p.thumb;
    else if (!restoring) renderPages();
  } catch { /* thumbnails are optional */ }
}
function serialize() {
  return { v: 2, name: doc.name, width: doc.width, height: doc.height, current: doc.current, pages: doc.pages.map((p) => p.json) };
}
function snapshot() {
  if (restoring) return;
  commitPage();
  const json = JSON.stringify(serialize());
  if (history[hIndex] === json) return;
  history = history.slice(0, hIndex + 1);
  history.push(json);
  if (history.length > 50) history.shift();
  hIndex = history.length - 1;
  updateUndoButtons();
  autosave(json);
}
const scheduleSnapshot = debounce(snapshot, 250);

function updateUndoButtons() {
  $("#undo").disabled = hIndex <= 0;
  $("#redo").disabled = hIndex >= history.length - 1;
}

function loadCurrentPage() {
  return new Promise((resolve) => {
    restoring = true;
    canvas.discardActiveObject();
    canvas.loadFromJSON(doc.pages[doc.current].json || blankPageJSON(), () => {
      canvas.getObjects().forEach((o) => o.locked && setLocked(o, true));
      applyZoom(zoom);
      canvas.renderAll();
      restoring = false;
      updateContext();
      renderLayersNow();
      updateStatus();
      resolve();
    });
  });
}

function restore(json) {
  const data = JSON.parse(json);
  doc.name = data.name; doc.width = data.width; doc.height = data.height;
  $("#doc-name").value = doc.name;
  doc.pages = data.pages.map((j, i) => ({ json: j, thumb: (doc.pages[i] && doc.pages[i].thumb) || null }));
  doc.current = Math.min(data.current || 0, doc.pages.length - 1);
  loadCurrentPage().then(() => { renderPages(); refreshThumbs(); updateUndoButtons(); autosave(json); });
}
function undo() { if (hIndex > 0) { hIndex--; restore(history[hIndex]); } }
function redo() { if (hIndex < history.length - 1) { hIndex++; restore(history[hIndex]); } }
$("#undo").onclick = undo;
$("#redo").onclick = redo;

const autosave = debounce((json) => {
  const status = $("#save-status");
  try {
    localStorage.setItem(STORAGE_KEY, json);
    status.textContent = "Saved in this browser";
    status.classList.remove("warn");
  } catch {
    status.textContent = "Not saved: design too large. Download it to keep it.";
    status.classList.add("warn");
  }
}, 600);

function readSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

// Render any page (not just the one on screen) to an image
function renderPageToDataURL(json, { format = "png", quality = 0.92, multiplier = 1 } = {}) {
  return new Promise((resolve) => {
    const sc = new fabric.StaticCanvas(null, { width: doc.width, height: doc.height, enableRetinaScaling: false, renderOnAddRemove: false });
    sc.loadFromJSON(json || blankPageJSON(), () => {
      sc.renderAll();
      const url = sc.toDataURL({ format, quality, multiplier });
      sc.dispose();
      resolve(url);
    });
  });
}

let thumbJob = 0;
async function refreshThumbs() {
  const job = ++thumbJob;
  for (let i = 0; i < doc.pages.length; i++) {
    if (job !== thumbJob) return;
    if (i === doc.current) continue;
    const url = await renderPageToDataURL(doc.pages[i].json, { format: "jpeg", quality: 0.8, multiplier: THUMB_SIZE / Math.max(doc.width, doc.height) });
    if (job !== thumbJob || !doc.pages[i]) return;
    doc.pages[i].thumb = url;
    const img = $(`.page-thumb[data-p="${i}"] img`);
    if (img) img.src = url;
    else renderPages();
  }
}

/* ---------- Pages bar ---------- */
function renderPages() {
  const h = isSmall() ? 46 : 62;
  const w = Math.round(clamp(h * (doc.width / doc.height), 30, 180));
  $("#pages-list").innerHTML = doc.pages.map((p, i) => `
    <div class="page-thumb${i === doc.current ? " active" : ""}" data-p="${i}" draggable="true">
      <button class="pt-main" data-go="${i}" style="width:${w}px" aria-label="Go to page ${i + 1}">${p.thumb ? `<img src="${p.thumb}" alt="">` : ""}</button>
      <span class="pt-num">${i + 1}</span>
      <div class="pt-actions">
        <button data-act="dup" data-i="${i}" title="Duplicate page" aria-label="Duplicate page ${i + 1}">${icon("copy")}</button>
        ${doc.pages.length > 1 ? `<button data-act="del" data-i="${i}" title="Delete page" aria-label="Delete page ${i + 1}">${icon("trash")}</button>` : ""}
      </div>
    </div>`).join("");
  updateStatus();
  $("#dl-pages-wrap").hidden = doc.pages.length < 2;
}

function goToPage(i) {
  if (i === doc.current || !doc.pages[i]) return;
  commitPage();
  doc.current = i;
  loadCurrentPage().then(() => { renderPages(); autosave(JSON.stringify(serialize())); });
}
function addPage() {
  commitPage();
  doc.pages.splice(doc.current + 1, 0, { json: blankPageJSON(), thumb: null });
  doc.current++;
  loadCurrentPage().then(() => {
    snapshot(); renderPages();
    $("#pages-bar").scrollLeft = $("#pages-bar").scrollWidth;
    toast(`Page ${doc.current + 1} added`);
  });
}
function duplicatePage(i) {
  commitPage();
  const copy = JSON.parse(JSON.stringify(doc.pages[i].json));
  doc.pages.splice(i + 1, 0, { json: copy, thumb: doc.pages[i].thumb });
  doc.current = i + 1;
  loadCurrentPage().then(() => { snapshot(); renderPages(); });
}
function deletePage(i) {
  if (doc.pages.length === 1) { toast("A design needs at least one page."); return; }
  const hasContent = (doc.pages[i].json?.objects || []).length || (i === doc.current && canvas.getObjects().length);
  if (hasContent && !confirm(`Delete page ${i + 1}? You can undo this with Ctrl+Z.`)) return;
  commitPage();
  doc.pages.splice(i, 1);
  if (i < doc.current) doc.current--;
  doc.current = clamp(doc.current, 0, doc.pages.length - 1);
  loadCurrentPage().then(() => { snapshot(); renderPages(); refreshThumbs(); });
}
function movePage(from, to) {
  if (from === to) return;
  commitPage();
  const [p] = doc.pages.splice(from, 1);
  doc.pages.splice(to, 0, p);
  if (doc.current === from) doc.current = to;
  else if (from < doc.current && to >= doc.current) doc.current--;
  else if (from > doc.current && to <= doc.current) doc.current++;
  renderPages();
  snapshot();
}

$("#pages-list").addEventListener("click", (e) => {
  const act = e.target.closest("[data-act]");
  if (act) { const i = +act.dataset.i; act.dataset.act === "dup" ? duplicatePage(i) : deletePage(i); return; }
  const go = e.target.closest("[data-go]");
  if (go) goToPage(+go.dataset.go);
});
let pageDragFrom = null;
$("#pages-list").addEventListener("dragstart", (e) => { const t = e.target.closest(".page-thumb"); if (t) { pageDragFrom = +t.dataset.p; e.dataTransfer.effectAllowed = "move"; } });
$("#pages-list").addEventListener("dragover", (e) => {
  const t = e.target.closest(".page-thumb");
  if (pageDragFrom === null || !t) return;
  e.preventDefault();
  $$(".page-thumb").forEach((x) => x.classList.toggle("drag-over", x === t));
});
$("#pages-list").addEventListener("drop", (e) => {
  const t = e.target.closest(".page-thumb");
  if (pageDragFrom === null || !t) return;
  e.preventDefault();
  movePage(pageDragFrom, +t.dataset.p);
  pageDragFrom = null;
});
$("#pages-list").addEventListener("dragend", () => { pageDragFrom = null; $$(".page-thumb").forEach((x) => x.classList.remove("drag-over")); });
$("#add-page").onclick = addPage;

/* =============================================================
   OPENING DESIGNS
   ============================================================= */
function pageJSON({ background = "#FFFFFF", objects = [] }) {
  const sc = new fabric.StaticCanvas(null, { width: doc.width, height: doc.height, renderOnAddRemove: false });
  sc.backgroundColor = makeBackground(background, doc.width, doc.height);
  objects.forEach((o) => o && sc.add(o));
  const json = sc.toJSON(SERIAL_PROPS);
  sc.dispose();
  return json;
}
function startDesign({ name, width, height, pages }) {
  doc.name = name; doc.width = width; doc.height = height;
  $("#doc-name").value = name;
  doc.pages = pages.map((p) => ({ json: pageJSON(p), thumb: null }));
  doc.current = 0;
  history = []; hIndex = -1;
  return loadCurrentPage().then(() => { fitZoom(); snapshot(); renderPages(); refreshThumbs(); closeStart(); });
}
function openTemplate(t) {
  const pages = (t.pages || [{ background: t.background, objects: t.objects }])
    .map((p) => ({ background: p.background, objects: p.objects.map(buildObject) }));
  return startDesign({ name: t.name, width: t.width, height: t.height, pages });
}
function openBlank(size) {
  return startDesign({ name: `Untitled ${size.name || "design"}`, width: size.width, height: size.height, pages: [{ background: "#FFFFFF", objects: [] }] });
}
function openSaved(data) {
  doc.name = data.name || "Untitled design"; doc.width = data.width; doc.height = data.height;
  $("#doc-name").value = doc.name;
  const pages = data.v === 2 ? data.pages : [data.canvas];       // older saves had one page
  doc.pages = pages.map((j) => ({ json: j, thumb: null }));
  doc.current = clamp(data.current || 0, 0, doc.pages.length - 1);
  history = []; hIndex = -1;
  return loadCurrentPage().then(() => { fitZoom(); snapshot(); renderPages(); refreshThumbs(); closeStart(); });
}

$("#doc-name").addEventListener("input", (e) => { doc.name = e.target.value || "Untitled design"; scheduleSnapshot(); });

/* =============================================================
   ADDING THINGS
   ============================================================= */
const base = () => Math.min(doc.width, doc.height);

function addObject(obj, at) {
  const w = obj.getScaledWidth(), h = obj.getScaledHeight();
  const cx = at ? at.x : doc.width / 2, cy = at ? at.y : doc.height / 2;
  obj.set({ left: cx - w / 2, top: cy - h / 2 });
  canvas.add(obj);
  canvas.setActiveObject(obj);
  obj.setCoords();
  canvas.requestRenderAll();
  if (isSmall()) $("#panel").classList.add("closed");
}

/* ---------- Text ---------- */
const TEXT_PRESETS = {
  heading:    { text: "Add a heading",                 size: 0.09, weight: "700" },
  subheading: { text: "Add a subheading",              size: 0.05, weight: "600" },
  body:       { text: "Add a little bit of body text", size: 0.03, weight: "400" }
};
const COMBOS = [
  { label: "BIG SALE",      font: "Bebas Neue",       weight: "400", size: 0.16 },
  { label: "Hello there",   font: "Caveat",           weight: "700", size: 0.12 },
  { label: "Elegant title", font: "Playfair Display", weight: "400", style: "italic", size: 0.085 },
  { label: "MODERN",        font: "Montserrat",       weight: "700", size: 0.08, spacing: 300 },
  { label: "Editorial",     font: "Instrument Serif", weight: "400", size: 0.11 },
  { label: "Friendly",      font: "Poppins",          weight: "700", size: 0.08 },
  { label: "BOLD NEWS",     font: "Anton",            weight: "400", size: 0.1 },
  { label: "Sweet dreams",  font: "Pacifico",         weight: "400", size: 0.08 },
  { label: "Classic serif", font: "DM Serif Display", weight: "400", size: 0.085 },
  { label: "With love",     font: "Dancing Script",   weight: "700", size: 0.1 },
  { label: "HEADLINE",      font: "Oswald",           weight: "700", size: 0.09 },
  { label: "Tech & clean",  font: "Space Grotesk",    weight: "700", size: 0.07 }
];

function addText({ text, font = "Inter", weight = "400", style = "normal", size = 0.05, spacing = 0 }) {
  const fontSize = Math.max(12, Math.round(base() * size));
  const tb = new fabric.Textbox(text, {
    fontFamily: font, fontWeight: weight, fontStyle: style, fontSize, charSpacing: spacing,
    fill: "#15171A", textAlign: "center",
    width: Math.min(doc.width * 0.8, Math.max(fontSize * text.length * 0.62, fontSize * 3))
  });
  addObject(tb);
}
$$(".add-text").forEach((b) => b.addEventListener("click", () => {
  const p = TEXT_PRESETS[b.dataset.text];
  addText({ text: p.text, weight: p.weight, size: p.size });
}));
function renderCombos() {
  $("#combo-grid").innerHTML = COMBOS.map((c, i) =>
    `<button class="combo" data-i="${i}" style="font-family:'${c.font}';font-weight:${c.weight};font-style:${c.style || "normal"};font-size:${["Bebas Neue", "Caveat", "Dancing Script"].includes(c.font) ? 28 : 19}px;letter-spacing:${(c.spacing || 0) / 1000}em">${c.label}</button>`
  ).join("");
  $("#combo-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]");
    if (b) { const c = COMBOS[+b.dataset.i]; loadFont(c.font).then(() => addText({ ...c, text: c.label })); }
  });
}

/* ---------- Shapes ---------- */
const SHAPES = {
  square:   { svg: '<rect x="3" y="3" width="18" height="18" fill="currentColor"/>', make: (s, c) => new fabric.Rect({ width: s, height: s, fill: c, strokeUniform: true }) },
  rounded:  { svg: '<rect x="3" y="3" width="18" height="18" rx="5" fill="currentColor"/>', make: (s, c) => new fabric.Rect({ width: s, height: s, rx: s * 0.16, ry: s * 0.16, fill: c, strokeUniform: true }) },
  circle:   { svg: '<circle cx="12" cy="12" r="10" fill="currentColor"/>', make: (s, c) => new fabric.Circle({ radius: s / 2, fill: c, strokeUniform: true }) },
  triangle: { svg: '<path d="M12 3 22 21H2z" fill="currentColor"/>', make: (s, c) => new fabric.Triangle({ width: s, height: s * 0.87, fill: c, strokeUniform: true }) },
  star:     { svg: '<path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z" fill="currentColor"/>', make: (s, c) => new fabric.Polygon(starPoints(s / 2, s / 4.4), { fill: c, strokeUniform: true }) },
  pill:     { svg: '<rect x="1" y="7" width="22" height="10" rx="5" fill="currentColor"/>', make: (s, c) => new fabric.Rect({ width: s * 1.6, height: s * 0.5, rx: s * 0.25, ry: s * 0.25, fill: c, strokeUniform: true }) },
  outline:  { svg: '<rect x="4" y="4" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5"/>', make: (s, c) => new fabric.Rect({ width: s, height: s, fill: "transparent", stroke: c, strokeWidth: Math.max(3, Math.round(s * 0.03)), strokeUniform: true }) },
  ring:     { svg: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/>', make: (s, c) => new fabric.Circle({ radius: s / 2, fill: "transparent", stroke: c, strokeWidth: Math.max(3, Math.round(s * 0.03)), strokeUniform: true }) },
  line:     { svg: '<path d="M2 12h20" stroke="currentColor" stroke-width="2.5"/>', make: (s, c) => new fabric.Line([0, 0, s * 1.5, 0], { stroke: c, strokeWidth: Math.max(3, Math.round(s * 0.025)) }) },
  dashed:   { svg: '<path d="M2 12h20" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3"/>', make: (s, c) => { const w = Math.max(3, Math.round(s * 0.025)); return new fabric.Line([0, 0, s * 1.5, 0], { stroke: c, strokeWidth: w, strokeDashArray: [w * 3, w * 2], dash: "dashed" }); } },
  arrow:    { svg: '<path d="M2 12h18M14 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>', make: (s, c) => { const p = new fabric.Path("M0 12h40M30 2l10 10-10 10", { fill: null, stroke: c, strokeWidth: 3, strokeLineCap: "round", strokeLineJoin: "round" }); p.scale((s * 1.2) / p.width); p.set({ isIcon: true, iconName: "arrow" }); return p; } },
  blob:     { svg: '<path d="M18 4c3 3 4 9 0 13s-10 5-13 1-2-9 1-12 9-5 12-2z" fill="currentColor"/>', make: (s, c) => { const p = new fabric.Path("M18 4c3 3 4 9 0 13s-10 5-13 1-2-9 1-12 9-5 12-2z", { fill: c }); p.scale(s / Math.max(p.width, p.height)); return p; } }
};

function renderShapes() {
  $("#shape-grid").innerHTML = Object.entries(SHAPES).map(([k, v]) =>
    `<button class="shape-btn" data-shape="${k}" aria-label="Add ${k}" title="${k[0].toUpperCase() + k.slice(1)}"><svg viewBox="0 0 24 24">${v.svg}</svg></button>`).join("");
  $("#shape-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-shape]");
    if (b) addObject(SHAPES[b.dataset.shape].make(Math.round(base() * 0.3), shapeColor));
  });
  renderSwatches($("#shape-swatches"), (c) => { shapeColor = c; paintShapeColor(); }, shapeColor);
  paintShapeColor();
}
function paintShapeColor() {
  ["#shape-grid", "#icon-grid"].forEach((s) => $(s).style.setProperty("--shape-color", shapeColor));
}

function renderSwatches(el, onPick, selected) {
  el.innerHTML = SWATCHES.map((c) => `<button class="swatch${c === selected ? " selected" : ""}" data-c="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join("");
  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-c]");
    if (!b) return;
    $$(".swatch", el).forEach((s) => s.classList.toggle("selected", s === b));
    onPick(b.dataset.c);
  });
}

/* ---------- Photo frames ---------- */
const FRAME_ITEMS = {
  circle:  { svg: '<circle cx="12" cy="12" r="9"/>', w: 1, h: 1 },
  rounded: { svg: '<rect x="3" y="5" width="18" height="14" rx="3"/>', w: 1.3, h: 1 },
  square:  { svg: '<rect x="3" y="3" width="18" height="18"/>', w: 1, h: 1 },
  arch:    { svg: '<path d="M5 21V11a7 7 0 0 1 14 0v10z"/>', w: 0.85, h: 1.1 },
  oval:    { svg: '<ellipse cx="12" cy="12" rx="7" ry="10"/>', w: 0.75, h: 1.05 },
  star:    { svg: '<path d="m12 2 3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z"/>', w: 1, h: 1 },
  heart:   { svg: '<path d="M12 21C5 15 2 11.5 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 3.5-3 7-10 13z"/>', w: 1, h: 1 },
  none:    { svg: '<rect x="2" y="4" width="20" height="16"/>', w: 1.5, h: 1 }
};
function renderFrames() {
  $("#frame-grid").innerHTML = Object.entries(FRAME_ITEMS).map(([k, v]) =>
    `<button class="frame-btn" data-frame="${k}" title="${k === "none" ? "Rectangle" : k[0].toUpperCase() + k.slice(1)} frame" aria-label="Add ${k} photo frame"><svg viewBox="0 0 24 24"><g fill="currentColor" opacity=".45">${v.svg}</g></svg></button>`).join("");
  $("#frame-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-frame]");
    if (!b) return;
    const f = FRAME_ITEMS[b.dataset.frame], s = base() * 0.45;
    addObject(photoObject({ width: s * f.w, height: s * f.h, frame: b.dataset.frame }));
    toast("Drop a photo onto the frame, or click Replace");
  });
}

/* ---------- Icons & stickers ---------- */
function renderIcons(filter = "") {
  const names = Object.keys(ICON_LIBRARY).filter((n) => n.includes(filter));
  $("#icon-grid").innerHTML = names.map((n) =>
    `<button class="icon-pick" data-iconname="${n}" title="${n}" aria-label="Add ${n} icon"><svg class="icon" viewBox="0 0 24 24">${ICON_LIBRARY[n]}</svg></button>`).join("");
  return names.length;
}
function renderStickers(filter = "") {
  const list = STICKERS.filter((s) => !filter || s.k.includes(filter));
  $("#sticker-grid").innerHTML = list.map((s) => `<button class="sticker" data-sticker="${s.e}" title="${s.k.split(" ")[0]}" aria-label="Add ${s.k.split(" ")[0]} sticker">${s.e}</button>`).join("");
  return list.length;
}
$("#icon-grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-iconname]");
  if (b) addObject(iconObject(b.dataset.iconname, shapeColor, Math.round(base() * 0.22)));
});
$("#sticker-grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-sticker]");
  if (!b) return;
  const fs = Math.round(base() * 0.18);
  addObject(new fabric.Textbox(b.dataset.sticker, { fontSize: fs, width: fs * 1.4, textAlign: "center", fontFamily: "Inter" }));
});
$("#el-search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  $("#el-browse").hidden = !!q;
  const n = renderIcons(q) + renderStickers(q);
  $("#el-empty").hidden = n > 0;
});

/* ---------- Uploads ---------- */
const uploads = [];
function shrinkImage(file) {
  // Make big photos smaller so designs save and export quickly
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      if (file.type === "image/svg+xml") return resolve(reader.result);
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const max = 1800;
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        if (sc === 1 && file.size < 1.5e6) return resolve(reader.result);
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === "image/png" || file.type === "image/webp" ? "image/png" : "image/jpeg", 0.9));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function addImage(url, at) {
  fabric.Image.fromURL(url, (img) => {
    if (!img || !img.width) { toast("Sorry, that image couldn't be opened."); return; }
    const max = base() * 0.6;
    img.scale(Math.min(1, max / Math.max(img.width, img.height)));
    addObject(img, at);
  });
}

function replaceImage(img, url) {
  const boxW = img.getScaledWidth(), boxH = img.getScaledHeight();
  img.setSrc(url, () => {
    img.set({ cropX: 0, cropY: 0 });
    coverCrop(img, boxW, boxH);
    img.placeholder = false;
    if (img.frame) setFrame(img, img.frame);
    if (img.adjust) applyAdjust(img, false);
    img.setCoords();
    canvas.setActiveObject(img);
    canvas.requestRenderAll();
    snapshot();
    updateContext();
  });
}

async function handleFiles(files, { target = null, at = null } = {}) {
  const images = [...files].filter((f) => f.type.startsWith("image/"));
  if (!images.length) { toast("Please choose an image file (PNG, JPG, SVG or WEBP)."); return; }
  const active = canvas.getActiveObject();
  const replaceTarget = target || (active && active.type === "image" && active.placeholder && images.length === 1 ? active : null);
  for (let i = 0; i < images.length; i++) {
    try {
      const url = await shrinkImage(images[i]);
      uploads.unshift(url);
      if (i === 0 && replaceTarget) replaceImage(replaceTarget, url);
      else addImage(url, i === 0 ? at : null);
    } catch { toast(`Couldn't read ${images[i].name}`); }
  }
  renderUploads();
}
function renderUploads() {
  $("#upload-grid").innerHTML = uploads.map((u, i) => `<button class="upload-thumb" data-u="${i}" aria-label="Add image again"><img src="${u}" alt=""></button>`).join("");
}
$("#upload-grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-u]");
  if (!b) return;
  const a = canvas.getActiveObject();
  if (a && a.type === "image" && a.placeholder) replaceImage(a, uploads[+b.dataset.u]);
  else addImage(uploads[+b.dataset.u]);
});
$("#file-input").addEventListener("change", (e) => { handleFiles(e.target.files); e.target.value = ""; });
const dz = $("#dropzone");
["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("over"); }));
["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("over"); }));
dz.addEventListener("drop", (e) => handleFiles(e.dataTransfer.files));
// Drop a photo straight onto the page. Dropping it onto an image or frame replaces it.
$("#workspace").addEventListener("dragover", (e) => { if (e.dataTransfer.types.includes("Files")) e.preventDefault(); });
$("#workspace").addEventListener("drop", (e) => {
  if (!e.dataTransfer.files.length) return;
  e.preventDefault();
  let target = null, at = null;
  try {
    const t = canvas.findTarget(e, false);
    if (t && t.type === "image" && !t.locked) target = t;
    at = canvas.getPointer(e);
  } catch { /* drop outside the page */ }
  handleFiles(e.dataTransfer.files, { target, at });
});

/* ---------- Background ---------- */
function setBackground(c) {
  canvas.setBackgroundColor(c, () => canvas.requestRenderAll());
  if (typeof c === "string") $("#bg-color").value = toHex(c);
  snapshot();
}
function renderBackgroundPanel() {
  renderSwatches($("#bg-swatches"), setBackground);
  $("#gradient-grid").innerHTML = GRADIENTS.map((g, i) =>
    `<button class="gradient" data-g="${i}" style="background:linear-gradient(135deg, ${g[0]}, ${g[1]})" aria-label="Gradient ${i + 1}"></button>`).join("");
  $("#gradient-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]");
    if (b) setBackground(makeBackground({ gradient: GRADIENTS[+b.dataset.g] }, doc.width, doc.height));
  });
  $("#bg-color").addEventListener("input", (e) => canvas.setBackgroundColor(e.target.value, () => canvas.requestRenderAll()));
  $("#bg-color").addEventListener("change", snapshot);
}

/* =============================================================
   TEMPLATES & START SCREEN
   ============================================================= */
function templateThumb(t) {
  const first = t.pages ? t.pages[0] : t;
  const sc = TEMPLATE_THUMB_SIZE / Math.max(t.width, t.height);
  const st = new fabric.StaticCanvas(null, {
    width: Math.round(t.width * sc), height: Math.round(t.height * sc), enableRetinaScaling: false, renderOnAddRemove: false
  });
  st.backgroundColor = makeBackground(first.background, t.width, t.height);
  st.setZoom(sc);
  first.objects.map(buildObject).forEach((o) => o && st.add(o));
  st.renderAll();
  const url = st.toDataURL({ format: "png" });
  st.dispose();
  return url;
}
const tplState = { panel: { cat: "All", q: "" }, start: { cat: "All", q: "" } };
function templateCard(t) {
  return `<button class="tpl-card" data-t="${t.id}">
    <span class="tpl-thumb">${t.thumb ? `<img src="${t.thumb}" alt="">` : ""}</span>
    <span class="tpl-name">${esc(t.name)}</span>
    <span class="tpl-size">${t.width} × ${t.height}${t.pages ? ` · <span class="tpl-pages">${t.pages.length} pages</span>` : ""}</span>
  </button>`;
}
function renderTemplateGrid(which) {
  const st = tplState[which];
  const q = st.q.trim().toLowerCase();
  const list = STUDIO_TEMPLATES.filter((t) =>
    (st.cat === "All" || t.category === st.cat) && (!q || `${t.name} ${t.category} ${t.tags || ""}`.toLowerCase().includes(q)));
  const grid = which === "panel" ? $("#tpl-grid") : $("#start-tpl-grid");
  grid.innerHTML = list.length ? list.map(templateCard).join("") : `<p class="panel-hint">No templates match “${esc(st.q)}”.</p>`;
}
function renderChips(which) {
  const el = which === "panel" ? $("#tpl-cats") : $("#start-cats");
  el.innerHTML = STUDIO_CATEGORIES.map((c) => `<button class="chip${tplState[which].cat === c ? " active" : ""}" data-cat="${c}">${c}</button>`).join("");
}
function setupTemplateFilters(which, chipsSel, searchSel) {
  renderChips(which);
  $(chipsSel).addEventListener("click", (e) => {
    const b = e.target.closest("[data-cat]");
    if (!b) return;
    tplState[which].cat = b.dataset.cat;
    renderChips(which); renderTemplateGrid(which);
  });
  $(searchSel).addEventListener("input", (e) => { tplState[which].q = e.target.value; renderTemplateGrid(which); });
}
function onTemplatePick(e) {
  const b = e.target.closest("[data-t]");
  if (!b) return;
  const t = STUDIO_TEMPLATES.find((x) => x.id === b.dataset.t);
  const fromPanel = $("#start").hidden;
  const hasWork = doc.pages.length > 1 || canvas.getObjects().length > 0;
  if (fromPanel && hasWork && !confirm("Replace your current design with this template? (Download it first if you want to keep it.)")) return;
  openTemplate(t);
  if (isSmall()) $("#panel").classList.add("closed");
}
$("#tpl-grid").addEventListener("click", onTemplatePick);
$("#start-tpl-grid").addEventListener("click", onTemplatePick);

function renderSizes() {
  $("#size-grid").innerHTML = STUDIO_SIZES.map((s) => {
    const r = s.width / s.height;
    const w = r >= 1 ? 52 : Math.round(52 * r), h = r >= 1 ? Math.round(52 / r) : 52;
    return `<button class="size-card" data-s="${s.id}"><span class="size-shape"><i style="width:${w}px;height:${h}px"></i></span><strong>${s.name}</strong><span>${s.width} × ${s.height}</span></button>`;
  }).join("");
  $("#size-grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-s]");
    if (b) openBlank(STUDIO_SIZES.find((s) => s.id === b.dataset.s));
  });
  $("#custom-size").addEventListener("submit", (e) => {
    e.preventDefault();
    const w = Math.round(+$("#custom-w").value), h = Math.round(+$("#custom-h").value);
    if (!(w >= 50 && w <= 5000 && h >= 50 && h <= 5000)) { toast("Choose a size between 50 and 5000 pixels."); return; }
    openBlank({ name: "custom design", width: w, height: h });
  });
}
function openStart() {
  const saved = readSaved();
  $("#continue-btn").hidden = !saved;
  $("#start").hidden = false;
}
function closeStart() { $("#start").hidden = true; }
$("#new-design").onclick = openStart;
$("#start-close").onclick = closeStart;
$("#continue-btn").onclick = () => { const s = readSaved(); if (s) openSaved(s); };
$("#start").addEventListener("click", (e) => { if (e.target.id === "start") closeStart(); });

/* =============================================================
   LEFT RAIL & PANEL
   ============================================================= */
function showTab(tab) {
  $$(".rail-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
  if (tab === "layers") renderLayersNow();
}
function openPanel() { $("#panel").classList.remove("closed"); }
$$(".rail-btn").forEach((b) => b.addEventListener("click", () => {
  const panel = $("#panel");
  const same = b.classList.contains("active");
  showTab(b.dataset.tab);
  if (isSmall()) panel.classList.toggle("closed", same && !panel.classList.contains("closed"));
}));
$("#panel-close").onclick = () => $("#panel").classList.add("closed");
if (isSmall()) $("#panel").classList.add("closed");

/* =============================================================
   LAYERS PANEL
   ============================================================= */
const isText = (o) => o && ["textbox", "i-text", "text"].includes(o.type);
function layerName(o) {
  if (isText(o)) return (o.text || "").replace(/\s+/g, " ").trim().slice(0, 34) || "Text";
  if (o.isIcon) return `Icon · ${o.iconName || ""}`;
  if (o.type === "image") return o.placeholder ? "Photo frame (empty)" : "Image";
  if (o.type === "group") return `Group (${o.size()} items)`;
  return ({ rect: "Rectangle", circle: "Circle", ellipse: "Ellipse", triangle: "Triangle", polygon: "Star", line: "Line", path: "Shape" })[o.type] || "Shape";
}
function layerIcon(o) {
  if (isText(o)) return "type";
  if (o.isIcon) return "sparkle";
  if (o.type === "image") return "image";
  if (o.type === "group") return "group";
  if (o.type === "line") return "line";
  return "shapes";
}
function renderLayersNow() {
  const list = $("#layers-list");
  if (!list || $('[data-panel="layers"]').hidden) return;
  const objs = canvas.getObjects();
  const active = canvas.getActiveObjects();
  if (!objs.length) { list.innerHTML = '<p class="panel-hint">Nothing on this page yet. Add text, shapes or photos from the left.</p>'; return; }
  list.innerHTML = objs.map((o, i) => ({ o, i })).reverse().map(({ o, i }) => `
    <div class="layer${active.includes(o) ? " selected" : ""}${o.visible === false ? " hidden-layer" : ""}" data-i="${i}" draggable="true">
      <span class="layer-icon">${icon(layerIcon(o))}</span>
      <span class="layer-name">${esc(layerName(o))}</span>
      <button class="icon-btn sm" data-act="vis" title="${o.visible === false ? "Show" : "Hide"}" aria-label="${o.visible === false ? "Show" : "Hide"} layer">${icon(o.visible === false ? "eye-off" : "eye")}</button>
      <button class="icon-btn sm" data-act="lock" title="${o.locked ? "Unlock" : "Lock"}" aria-label="${o.locked ? "Unlock" : "Lock"} layer">${icon(o.locked ? "lock" : "unlock")}</button>
    </div>`).join("");
}
const renderLayers = debounce(renderLayersNow, 60);

$("#layers-list").addEventListener("click", (e) => {
  const row = e.target.closest(".layer");
  if (!row) return;
  const o = canvas.getObjects()[+row.dataset.i];
  if (!o) return;
  const act = e.target.closest("[data-act]");
  if (act && act.dataset.act === "vis") {
    o.visible = o.visible === false;
    if (!o.visible && canvas.getActiveObjects().includes(o)) canvas.discardActiveObject();
    canvas.requestRenderAll(); snapshot(); renderLayersNow();
    return;
  }
  if (act && act.dataset.act === "lock") {
    setLocked(o, !o.locked);
    canvas.requestRenderAll(); snapshot(); renderLayersNow(); updateContext();
    return;
  }
  if (o.visible === false) { toast("This layer is hidden. Click the eye to show it."); return; }
  canvas.setActiveObject(o);
  canvas.requestRenderAll();
});
let layerDragFrom = null;
$("#layers-list").addEventListener("dragstart", (e) => { const r = e.target.closest(".layer"); if (r) { layerDragFrom = +r.dataset.i; e.dataTransfer.effectAllowed = "move"; } });
$("#layers-list").addEventListener("dragover", (e) => {
  const r = e.target.closest(".layer");
  if (layerDragFrom === null || !r) return;
  e.preventDefault();
  $$(".layer").forEach((x) => x.classList.toggle("drag-over", x === r));
});
$("#layers-list").addEventListener("drop", (e) => {
  const r = e.target.closest(".layer");
  if (layerDragFrom === null || !r) return;
  e.preventDefault();
  const o = canvas.getObjects()[layerDragFrom];
  canvas.moveTo(o, +r.dataset.i);
  layerDragFrom = null;
  canvas.requestRenderAll(); snapshot(); renderLayersNow();
});
$("#layers-list").addEventListener("dragend", () => { layerDragFrom = null; $$(".layer").forEach((x) => x.classList.remove("drag-over")); });

/* =============================================================
   CONTEXT TOOLBAR (edit what's selected)
   ============================================================= */
function selectionKind() {
  const o = canvas.getActiveObject();
  if (!o) return "none";
  if (o.type === "activeSelection") return "multi";
  if (o.isIcon) return "icon";
  if (o.type === "group") return "group";
  if (isText(o)) return "text";
  if (o.type === "image") return "image";
  if (o.type === "line") return "line";
  return "shape";
}

function setChip(input, color) {
  input.value = toHex(color);
  input.parentElement.style.setProperty("--chip", color === "transparent" ? "transparent" : toHex(color));
}

function updateContext() {
  const kind = selectionKind();
  $$("#context [data-show]").forEach((el) => (el.hidden = !el.dataset.show.split(" ").includes(kind)));
  if (kind === "none") closePopovers();
  renderLayers();
  const o = canvas.getActiveObject();
  if (!o) return;

  $("#opacity").value = Math.round((o.opacity ?? 1) * 100);
  const lockBtn = $("#lock");
  lockBtn.dataset.icon = o.locked ? "unlock" : "lock";
  lockBtn.title = o.locked ? "Unlock" : "Lock";
  lockBtn.classList.toggle("active", !!o.locked);
  paintIcons(lockBtn.parentElement);
  $("#align-target").textContent = kind === "multi" ? "to each other" : "to page";

  if (kind === "text") {
    $("#font-family").value = FONTS.includes(o.fontFamily) ? o.fontFamily : "Inter";
    $("#font-size").value = Math.round(o.fontSize * (o.scaleY || 1));
    $("#text-color").value = toHex(o.effect === "hollow" ? o.baseFill : o.fill);
    $(".chip-letter").style.setProperty("--chip", toHex(o.fill));
    $("#bold").classList.toggle("active", String(o.fontWeight) === "700" || o.fontWeight === "bold");
    $("#italic").classList.toggle("active", o.fontStyle === "italic");
    $("#underline").classList.toggle("active", !!o.underline);
    const ta = $("#text-align");
    ta.dataset.icon = "align-" + (o.textAlign || "left");
    paintIcons(ta.parentElement);
    $("#char-spacing").value = o.charSpacing || 0;
    $("#char-spacing-out").textContent = o.charSpacing || 0;
    $("#line-height").value = o.lineHeight || 1.16;
    $("#line-height-out").textContent = (+o.lineHeight || 1.16).toFixed(2);
    $$("[data-effect]").forEach((b) => b.classList.toggle("active", (o.effect || "none") === b.dataset.effect));
    $("#effect-color").value = toHex(o.effectColor || "#15171A");
    $("#effect-color-row").hidden = !o.effect || o.effect === "lift";
  }
  if (kind === "shape") {
    setChip($("#fill-color"), o.fill);
    setChip($("#stroke-color"), o.stroke || "#15171A");
    const sw = o.strokeWidth || 0;
    $("#stroke-width").value = sw === 0 ? "0" : sw <= 3 ? "2" : sw <= 8 ? "6" : "12";
  }
  if (kind === "line") {
    setChip($("#line-color"), o.stroke);
    $("#line-width").value = o.strokeWidth || 2;
    $("#line-dash").value = o.dash || "solid";
  }
  if (kind === "icon") {
    setChip($("#icon-color"), o.stroke);
    $("#icon-width").value = o.strokeWidth || 2;
  }
  if (kind === "image") {
    $("#frame-select").value = o.frame || "none";
    const a = o.adjust || {};
    $$("[data-adjust]").forEach((s) => { s.value = a[s.dataset.adjust] || 0; s.nextElementSibling.textContent = a[s.dataset.adjust] || 0; });
  }
}

function eachSelected(fn) {
  canvas.getActiveObjects().forEach((o) => { fn(o); if (isText(o)) o.initDimensions(); o.setCoords(); });
  canvas.requestRenderAll();
}
function setProps(props, snap = true) {
  eachSelected((o) => o.set(props));
  if (snap) snapshot();
  updateContext();
}

/* ---------- Text controls ---------- */
function buildFontSelect() {
  $("#font-family").innerHTML = FONTS.map((f) => `<option value="${f}" style="font-family:'${f}'">${f}</option>`).join("");
}
$("#font-family").addEventListener("change", async (e) => {
  const f = e.target.value;
  await loadFont(f);
  setProps({ fontFamily: f });
});
function setFontSize(v) {
  v = clamp(Math.round(v), 6, 800);
  eachSelected((o) => { if (isText(o)) o.set({ fontSize: v / (o.scaleY || 1) }); });
  $("#font-size").value = v;
  snapshot();
}
$("#font-size").addEventListener("change", (e) => setFontSize(+e.target.value || 12));
$("#size-up").onclick = () => setFontSize((+$("#font-size").value || 12) * 1.1 + 1);
$("#size-down").onclick = () => setFontSize((+$("#font-size").value || 12) / 1.1 - 1);
$("#text-color").addEventListener("input", (e) => {
  eachSelected((o) => { if (o.effect === "hollow") o.set({ baseFill: e.target.value, stroke: e.target.value }); else o.set({ fill: e.target.value }); });
  $(".chip-letter").style.setProperty("--chip", e.target.value);
});
$("#text-color").addEventListener("change", snapshot);
const isBold = (o) => String(o.fontWeight) === "700" || o.fontWeight === "bold";
function toggleBold() { const o = canvas.getActiveObject(); setProps({ fontWeight: isBold(o) ? "400" : "700" }); }
function toggleItalic() { setProps({ fontStyle: canvas.getActiveObject().fontStyle === "italic" ? "normal" : "italic" }); }
function toggleUnderline() { setProps({ underline: !canvas.getActiveObject().underline }); }
$("#bold").onclick = toggleBold;
$("#italic").onclick = toggleItalic;
$("#underline").onclick = toggleUnderline;
$("#text-align").onclick = () => {
  const order = ["left", "center", "right", "justify"];
  const cur = canvas.getActiveObject().textAlign || "left";
  setProps({ textAlign: order[(order.indexOf(cur) + 1) % order.length] });
};
$("#char-spacing").addEventListener("input", (e) => { setProps({ charSpacing: +e.target.value }, false); });
$("#char-spacing").addEventListener("change", snapshot);
$("#line-height").addEventListener("input", (e) => { setProps({ lineHeight: +e.target.value }, false); });
$("#line-height").addEventListener("change", snapshot);

/* ---------- Text effects ---------- */
const EFFECT_COLORS = { shadow: "#15171A", lift: "#000000", outline: "#C8763C", hollow: "#15171A", neon: "#3DF2C9", highlight: "#FBE7B5" };
function applyEffect(o, name, color) {
  const fs = o.fontSize;
  const c = color || (o.effect === name && o.effectColor) || EFFECT_COLORS[name] || "#15171A";
  const props = { shadow: null, stroke: null, strokeWidth: 0, textBackgroundColor: "", paintFirst: "fill" };
  if (o.effect === "hollow" && name !== "hollow") props.fill = o.baseFill || "#15171A";
  switch (name) {
    case "shadow": props.shadow = new fabric.Shadow({ color: hexToRgba(c, 0.45), blur: fs * 0.06, offsetX: fs * 0.05, offsetY: fs * 0.05 }); break;
    case "lift": props.shadow = new fabric.Shadow({ color: "rgba(0,0,0,.35)", blur: fs * 0.22, offsetX: 0, offsetY: fs * 0.06 }); break;
    case "outline": Object.assign(props, { stroke: c, strokeWidth: Math.max(1, fs * 0.05), paintFirst: "stroke" }); break;
    case "hollow":
      if (o.effect !== "hollow") props.baseFill = o.fill;
      Object.assign(props, { fill: "transparent", stroke: c, strokeWidth: Math.max(1, fs * 0.03) });
      break;
    case "neon": props.shadow = new fabric.Shadow({ color: c, blur: fs * 0.4, offsetX: 0, offsetY: 0 }); break;
    case "highlight": props.textBackgroundColor = c; break;
  }
  o.set({ ...props, effect: name === "none" ? null : name, effectColor: name === "none" ? null : c });
}
$$("[data-effect]").forEach((b) => b.addEventListener("click", () => {
  eachSelected((o) => isText(o) && applyEffect(o, b.dataset.effect));
  snapshot(); updateContext();
}));
$("#effect-color").addEventListener("input", (e) => {
  eachSelected((o) => isText(o) && o.effect && applyEffect(o, o.effect, e.target.value));
});
$("#effect-color").addEventListener("change", snapshot);

/* ---------- Shape, line & icon controls ---------- */
$("#fill-color").addEventListener("input", (e) => { setProps({ fill: e.target.value }, false); });
$("#fill-color").addEventListener("change", snapshot);
$("#stroke-color").addEventListener("input", (e) => {
  eachSelected((o) => o.set({ stroke: e.target.value, strokeWidth: o.strokeWidth || 6 }));
  updateContext();
});
$("#stroke-color").addEventListener("change", snapshot);
$("#stroke-width").addEventListener("change", (e) => {
  const w = +e.target.value;
  eachSelected((o) => o.set({ strokeWidth: w, stroke: w ? (o.stroke || "#15171A") : null }));
  snapshot(); updateContext();
});
$("#no-fill").onclick = () => {
  eachSelected((o) => o.set({ fill: "transparent", stroke: o.stroke || "#15171A", strokeWidth: o.strokeWidth || 6 }));
  snapshot(); updateContext();
};
function dashFor(style, w) {
  if (style === "dashed") return { strokeDashArray: [w * 3, w * 2], strokeLineCap: "butt" };
  if (style === "dotted") return { strokeDashArray: [0.01, w * 2], strokeLineCap: "round" };
  return { strokeDashArray: null, strokeLineCap: "butt" };
}
$("#line-color").addEventListener("input", (e) => { setProps({ stroke: e.target.value }, false); });
$("#line-color").addEventListener("change", snapshot);
$("#line-width").addEventListener("input", (e) => {
  const w = +e.target.value;
  eachSelected((o) => o.set({ strokeWidth: w, ...dashFor(o.dash, w) }));
});
$("#line-width").addEventListener("change", snapshot);
$("#line-dash").addEventListener("change", (e) => {
  eachSelected((o) => o.set({ dash: e.target.value, ...dashFor(e.target.value, o.strokeWidth || 2) }));
  snapshot();
});
$("#icon-color").addEventListener("input", (e) => { setProps({ stroke: e.target.value }, false); });
$("#icon-color").addEventListener("change", snapshot);
$("#icon-width").addEventListener("input", (e) => { setProps({ strokeWidth: +e.target.value }, false); });
$("#icon-width").addEventListener("change", snapshot);

/* ---------- Image controls ---------- */
$("#replace-img").onclick = () => $("#replace-input").click();
$("#replace-input").addEventListener("change", (e) => {
  const a = canvas.getActiveObject();
  if (e.target.files.length && a && a.type === "image") handleFiles(e.target.files, { target: a });
  e.target.value = "";
});
$("#frame-select").addEventListener("change", (e) => {
  eachSelected((o) => o.type === "image" && setFrame(o, e.target.value));
  snapshot();
});
$("#flip-x").onclick = () => setProps({ flipX: !canvas.getActiveObject().flipX });
function fillPage() {
  const o = canvas.getActiveObject();
  if (!o || o.type !== "image") return;
  o.set({ angle: 0, cropX: 0, cropY: 0 });
  coverCrop(o, doc.width, doc.height);
  o.set({ left: 0, top: 0 });
  if (o.frame) setFrame(o, null);
  canvas.sendToBack(o);
  o.setCoords();
  canvas.requestRenderAll();
  snapshot(); updateContext();
}
$("#set-bg-image").onclick = fillPage;

/* ---------- Photo filters ---------- */
const ADJUST_PRESETS = {
  original: {}, bw: { gray: true, contrast: 10 }, sepia: { sepia: true },
  vivid: { saturation: 45, contrast: 15 }, fade: { contrast: -25, brightness: 8, saturation: -20 },
  dramatic: { contrast: 40, saturation: -25, brightness: -5 }
};
function applyAdjust(img, render = true) {
  const F = fabric.Image.filters, a = img.adjust || {}, f = [];
  if (a.gray) f.push(new F.Grayscale());
  if (a.sepia) f.push(new F.Sepia());
  if (a.brightness) f.push(new F.Brightness({ brightness: (a.brightness / 100) * 0.5 }));
  if (a.contrast) f.push(new F.Contrast({ contrast: (a.contrast / 100) * 0.6 }));
  if (a.saturation) f.push(new F.Saturation({ saturation: a.saturation / 100 }));
  if (a.blur) f.push(new F.Blur({ blur: (a.blur / 100) * 0.6 }));
  img.filters = f;
  img.applyFilters();
  if (render) canvas.requestRenderAll();
}
$$("[data-preset]").forEach((b) => b.addEventListener("click", () => {
  eachSelected((o) => { if (o.type === "image") { o.adjust = { ...ADJUST_PRESETS[b.dataset.preset] }; applyAdjust(o, false); } });
  canvas.requestRenderAll(); snapshot(); updateContext();
}));
$$("[data-adjust]").forEach((s) => {
  s.addEventListener("input", () => {
    s.nextElementSibling.textContent = s.value;
    eachSelected((o) => { if (o.type === "image") { o.adjust = { ...(o.adjust || {}), [s.dataset.adjust]: +s.value }; applyAdjust(o, false); } });
  });
  s.addEventListener("change", snapshot);
});

/* ---------- Position: layer order & align ---------- */
function arrange(where) {
  const o = canvas.getActiveObject();
  if (!o) return;
  if (where === "front") canvas.bringToFront(o);
  else if (where === "back") canvas.sendToBack(o);
  else if (where === "forward") canvas.bringForward(o);
  else canvas.sendBackwards(o);
  canvas.requestRenderAll(); snapshot(); renderLayersNow();
}
function moveBoxTo(o, where, box) {
  const b = o.getBoundingRect(true, true);
  if (where === "left") o.left += box.left - b.left;
  if (where === "center") o.left += box.left + box.width / 2 - (b.left + b.width / 2);
  if (where === "right") o.left += box.left + box.width - (b.left + b.width);
  if (where === "top") o.top += box.top - b.top;
  if (where === "middle") o.top += box.top + box.height / 2 - (b.top + b.height / 2);
  if (where === "bottom") o.top += box.top + box.height - (b.top + b.height);
  o.setCoords();
}
function alignTo(where) {
  const a = canvas.getActiveObject();
  if (!a) return;
  if (a.type === "activeSelection") {
    const objs = a.getObjects(), sb = a.getBoundingRect(true, true);
    canvas.discardActiveObject();
    objs.forEach((o) => !o.locked && moveBoxTo(o, where, sb));
    canvas.setActiveObject(new fabric.ActiveSelection(objs, { canvas }));
  } else if (!a.locked) {
    moveBoxTo(a, where, { left: 0, top: 0, width: doc.width, height: doc.height });
  }
  canvas.requestRenderAll(); snapshot();
}
$$("[data-arrange]").forEach((b) => (b.onclick = () => arrange(b.dataset.arrange)));
$$("[data-align-to]").forEach((b) => (b.onclick = () => alignTo(b.dataset.alignTo)));

/* ---------- Shared controls ---------- */
$("#opacity").addEventListener("input", (e) => setProps({ opacity: +e.target.value / 100 }, false));
$("#opacity").addEventListener("change", snapshot);
$("#duplicate").onclick = () => duplicate();
$("#delete").onclick = () => removeSelected();
$("#lock").onclick = () => toggleLock();
$("#group-btn").onclick = () => groupSelected();
$("#ungroup-btn").onclick = () => ungroupSelected();

function setLocked(o, v) {
  o.set({ locked: v, lockMovementX: v, lockMovementY: v, lockScalingX: v, lockScalingY: v, lockRotation: v, hasControls: !v });
  if (isText(o)) o.set({ editable: !v });
}
function toggleLock() {
  const o = canvas.getActiveObject();
  if (!o) return;
  const v = !o.locked;
  if (o.type === "activeSelection") o.forEachObject((x) => setLocked(x, v));
  setLocked(o, v);
  canvas.requestRenderAll();
  snapshot(); updateContext();
  toast(v ? "Locked. It can't be moved until you unlock it." : "Unlocked");
}

/* ---------- Group, copy, paste, duplicate, delete ---------- */
function groupSelected() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== "activeSelection") return;
  a.toGroup();
  canvas.requestRenderAll(); snapshot(); updateContext();
}
function ungroupSelected() {
  const a = canvas.getActiveObject();
  if (!a || a.type !== "group" || a.isIcon) return;
  a.toActiveSelection();
  canvas.requestRenderAll(); snapshot(); updateContext();
}
function placeClone(cl) {
  canvas.discardActiveObject();
  cl.set({ left: cl.left + 24, top: cl.top + 24, evented: true });
  if (cl.type === "activeSelection") {
    cl.canvas = canvas;
    cl.forEachObject((o) => { setLocked(o, !!o.locked); canvas.add(o); });
    cl.setCoords();
  } else {
    setLocked(cl, !!cl.locked);
    canvas.add(cl);
  }
  canvas.setActiveObject(cl);
  canvas.requestRenderAll();
}
function duplicate() {
  const a = canvas.getActiveObject();
  if (a) a.clone(placeClone, SERIAL_PROPS);
}
function copySelected() {
  const a = canvas.getActiveObject();
  if (!a) return;
  a.clone((c) => { clipboard = c; }, SERIAL_PROPS);
  toast("Copied. Paste with Ctrl+V (works on other pages too).");
}
function pasteClipboard() {
  if (!clipboard) return;
  clipboard.clone((cl) => {
    placeClone(cl);
    clipboard.set({ left: clipboard.left + 24, top: clipboard.top + 24 });
  }, SERIAL_PROPS);
}
function removeSelected() {
  const objs = canvas.getActiveObjects();
  if (!objs.length) return;
  canvas.discardActiveObject();
  objs.forEach((o) => canvas.remove(o));
  canvas.requestRenderAll();
}
function selectAll() {
  canvas.discardActiveObject();
  const objs = canvas.getObjects().filter((o) => o.visible !== false && !o.locked);
  if (!objs.length) return;
  canvas.setActiveObject(objs.length === 1 ? objs[0] : new fabric.ActiveSelection(objs, { canvas }));
  canvas.requestRenderAll();
}

/* =============================================================
   POPOVERS & RIGHT-CLICK MENU
   ============================================================= */
function closePopovers() {
  $$(".popover").forEach((p) => (p.hidden = true));
  $$("[data-pop]").forEach((b) => b.classList.remove("active"));
}
function positionFloating(el, x, y, below) {
  const w = el.offsetWidth, h = el.offsetHeight;
  let left = clamp(x, 8, window.innerWidth - w - 8);
  let top = y;
  if (top + h > window.innerHeight - 8) top = Math.max(8, (below ?? y) - h - 8);
  el.style.left = left + "px";
  el.style.top = top + "px";
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-pop]");
  if (btn) {
    const pop = $("#" + btn.dataset.pop);
    const wasHidden = pop.hidden;
    closePopovers();
    if (wasHidden) {
      updateContext();
      pop.hidden = false;
      btn.classList.add("active");
      const r = btn.getBoundingClientRect();
      positionFloating(pop, r.left, r.bottom + 8, r.top);
    }
    return;
  }
  if (!e.target.closest(".popover")) closePopovers();
  if (!e.target.closest(".ctxmenu")) hideMenu();
  if (!e.target.closest(".dl-wrap")) { $("#dl-menu").hidden = true; $("#dl-toggle").setAttribute("aria-expanded", "false"); }
});

function hideMenu() { $("#ctxmenu").hidden = true; }
function showMenu(x, y) {
  const a = canvas.getActiveObject();
  const kind = selectionKind();
  const items = [];
  if (a) {
    items.push(["copy", "Copy", "Ctrl+C", copySelected], ["clipboard", "Paste", "Ctrl+V", pasteClipboard, !clipboard],
      ["copy", "Duplicate", "Ctrl+D", duplicate], "-",
      ["to-front", "Bring to front", "", () => arrange("front")], ["to-back", "Send to back", "", () => arrange("back")],
      ["center", "Center on page", "", () => { alignTo("center"); alignTo("middle"); }], "-");
    if (kind === "multi") items.push(["group", "Group", "Ctrl+G", groupSelected]);
    if (kind === "group") items.push(["ungroup", "Ungroup", "Ctrl+Shift+G", ungroupSelected]);
    if (kind === "image") items.push(["refresh", "Replace image", "", () => $("#replace-input").click()], ["crop", "Crop", "", openCrop], ["maximize", "Fill page (background)", "", fillPage]);
    items.push([a.locked ? "unlock" : "lock", a.locked ? "Unlock" : "Lock", "", toggleLock], "-",
      ["trash", "Delete", "Del", removeSelected, false, true]);
  } else {
    items.push(["clipboard", "Paste", "Ctrl+V", pasteClipboard, !clipboard], ["select", "Select all", "Ctrl+A", selectAll], "-",
      ["droplet", "Change background", "", () => { showTab("background"); openPanel(); }],
      ["plus", "Add page", "", addPage]);
  }
  const menu = $("#ctxmenu");
  menu.innerHTML = items.map((it, i) => it === "-" ? "<hr>"
    : `<button role="menuitem" data-m="${i}"${it[4] ? " disabled" : ""}${it[5] ? ' class="danger"' : ""}>${icon(it[0])}<span>${it[1]}</span>${it[2] ? `<kbd>${it[2]}</kbd>` : ""}</button>`).join("");
  menu.onclick = (e) => {
    const b = e.target.closest("[data-m]");
    if (!b || b.disabled) return;
    hideMenu();
    items[+b.dataset.m][3]();
  };
  menu.hidden = false;
  positionFloating(menu, x, y);
}

/* =============================================================
   CROP
   ============================================================= */
let crop = null, cropDrag = null;
function openCrop() {
  const img = canvas.getActiveObject();
  if (!img || img.type !== "image") return;
  closePopovers(); hideMenu();
  const [nw, nh] = naturalSize(img);
  const maxW = Math.min(680, window.innerWidth - 90), maxH = Math.min(440, window.innerHeight - 300);
  const s = Math.min(maxW / nw, maxH / nh);
  crop = { img, nw, nh, s, ratio: null, box: { x: img.cropX || 0, y: img.cropY || 0, w: img.width, h: img.height } };
  const stage = $("#crop-stage");
  stage.style.width = nw * s + "px";
  stage.style.height = nh * s + "px";
  $("#crop-img").src = img.getSrc();
  $$("#crop-ratios .chip").forEach((c) => c.classList.toggle("active", c.dataset.ratio === "free"));
  drawCropBox();
  $("#crop-modal").hidden = false;
}
function closeCrop() { $("#crop-modal").hidden = true; crop = null; }
function drawCropBox() {
  const { box, s } = crop;
  Object.assign($("#crop-box").style, { left: box.x * s + "px", top: box.y * s + "px", width: box.w * s + "px", height: box.h * s + "px" });
}
function resizeBox(b, h, dx, dy) {
  const { nw, nh, ratio } = crop, MIN = 20;
  if (h === "move") return { ...b, x: clamp(b.x + dx, 0, nw - b.w), y: clamp(b.y + dy, 0, nh - b.h) };
  let x1 = b.x, y1 = b.y, x2 = b.x + b.w, y2 = b.y + b.h;
  if (h.includes("w")) x1 = clamp(x1 + dx, 0, x2 - MIN);
  if (h.includes("e")) x2 = clamp(x2 + dx, x1 + MIN, nw);
  if (h.includes("n")) y1 = clamp(y1 + dy, 0, y2 - MIN);
  if (h.includes("s")) y2 = clamp(y2 + dy, y1 + MIN, nh);
  if (ratio) {
    let w = x2 - x1, hh = w / ratio;
    if (h.includes("n")) { y1 = y2 - hh; if (y1 < 0) { y1 = 0; hh = y2; w = hh * ratio; } }
    else { y2 = y1 + hh; if (y2 > nh) { y2 = nh; hh = nh - y1; w = hh * ratio; } }
    if (h.includes("w")) x1 = x2 - w; else x2 = x1 + w;
  }
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
const cropBox = $("#crop-box");
cropBox.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  cropDrag = { h: e.target.dataset.h || "move", sx: e.clientX, sy: e.clientY, b0: { ...crop.box } };
  cropBox.setPointerCapture(e.pointerId);
});
cropBox.addEventListener("pointermove", (e) => {
  if (!cropDrag) return;
  crop.box = resizeBox(cropDrag.b0, cropDrag.h, (e.clientX - cropDrag.sx) / crop.s, (e.clientY - cropDrag.sy) / crop.s);
  drawCropBox();
});
["pointerup", "pointercancel"].forEach((ev) => cropBox.addEventListener(ev, () => (cropDrag = null)));
$("#crop-ratios").addEventListener("click", (e) => {
  const b = e.target.closest("[data-ratio]");
  if (!b || !crop) return;
  $$("#crop-ratios .chip").forEach((c) => c.classList.toggle("active", c === b));
  const r = b.dataset.ratio === "free" ? null : +b.dataset.ratio;
  crop.ratio = r;
  if (r) {
    let w = crop.nw, h = w / r;
    if (h > crop.nh) { h = crop.nh; w = h * r; }
    crop.box = { x: (crop.nw - w) / 2, y: (crop.nh - h) / 2, w, h };
    drawCropBox();
  }
});
$("#crop-cancel").onclick = closeCrop;
$("#crop-btn").onclick = openCrop;
$("#crop-apply").onclick = () => {
  const { img, box } = crop;
  img.set({ cropX: box.x, cropY: box.y, width: box.w, height: box.h });
  if (img.frame) setFrame(img, img.frame);
  img.setCoords();
  canvas.requestRenderAll();
  snapshot();
  closeCrop();
};

/* =============================================================
   SNAP GUIDES (line up with the page and other items)
   ============================================================= */
canvas.on("object:moving", (e) => {
  const o = e.target;
  guides = [];
  if (e.e && e.e.altKey) return;      // hold Alt to move freely
  const t = 6 / zoom;
  const b = o.getBoundingRect(true, true);
  const vx = [0, doc.width / 2, doc.width], vy = [0, doc.height / 2, doc.height];
  const inSel = o.type === "activeSelection" ? new Set(o.getObjects()) : null;
  canvas.getObjects().forEach((x) => {
    if (x === o || x.visible === false || (inSel && inSel.has(x))) return;
    const r = x.getBoundingRect(true, true);
    vx.push(r.left, r.left + r.width / 2, r.left + r.width);
    vy.push(r.top, r.top + r.height / 2, r.top + r.height);
  });
  const best = (targets, edges) => {
    let res = null;
    targets.forEach((tg) => edges.forEach((ed) => {
      const d = tg - ed;
      if (Math.abs(d) <= t && (!res || Math.abs(d) < Math.abs(res.d))) res = { d, at: tg };
    }));
    return res;
  };
  const sx = best(vx, [b.left, b.left + b.width / 2, b.left + b.width]);
  const sy = best(vy, [b.top, b.top + b.height / 2, b.top + b.height]);
  if (sx) { o.left += sx.d; guides.push({ x: sx.at }); }
  if (sy) { o.top += sy.d; guides.push({ y: sy.at }); }
  o.setCoords();
});
canvas.on("after:render", () => {
  if (!guides.length) return;
  const ctx = canvas.getContext();
  ctx.save();
  ctx.strokeStyle = "#E0457B"; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
  guides.forEach((g) => {
    ctx.beginPath();
    if (g.x !== undefined) { const x = Math.round(g.x * zoom) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, doc.height * zoom); }
    else { const y = Math.round(g.y * zoom) + 0.5; ctx.moveTo(0, y); ctx.lineTo(doc.width * zoom, y); }
    ctx.stroke();
  });
  ctx.restore();
});

/* =============================================================
   CANVAS EVENTS
   ============================================================= */
canvas.on("selection:created", updateContext);
canvas.on("selection:updated", updateContext);
canvas.on("selection:cleared", updateContext);
canvas.on("object:added", () => { scheduleSnapshot(); renderLayers(); });
canvas.on("object:removed", () => { scheduleSnapshot(); renderLayers(); });
canvas.on("text:changed", () => { scheduleSnapshot(); renderLayers(); });
canvas.on("mouse:up", () => { if (guides.length) { guides = []; canvas.requestRenderAll(); } });
canvas.on("mouse:down", (opt) => {
  if (opt.button === 3) {
    const t = opt.target;
    if (t && !canvas.getActiveObjects().includes(t)) { canvas.setActiveObject(t); canvas.requestRenderAll(); }
    if (!t) { canvas.discardActiveObject(); canvas.requestRenderAll(); }
    closePopovers();
    showMenu(opt.e.clientX, opt.e.clientY);
  } else {
    hideMenu();
  }
});
canvas.on("object:modified", (e) => {
  const t = e.target;
  // When text is resized from a corner, turn the stretch into a real font size
  if (isText(t) && (t.scaleX !== 1 || t.scaleY !== 1)) {
    t.set({ fontSize: Math.round(t.fontSize * t.scaleY), width: t.width * t.scaleX, scaleX: 1, scaleY: 1 });
    t.setCoords();
    canvas.requestRenderAll();
  }
  updateContext();
  scheduleSnapshot();
});
document.addEventListener("contextmenu", (e) => { if (e.target.closest("#workspace")) e.preventDefault(); });
window.addEventListener("blur", hideMenu);

/* =============================================================
   KEYBOARD SHORTCUTS
   ============================================================= */
document.addEventListener("keydown", (e) => {
  const a = canvas.getActiveObject();
  const editing = !!(a && a.isEditing);
  const inField = !editing && ["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName);
  const mod = e.ctrlKey || e.metaKey;
  const k = e.key.toLowerCase();

  if (e.key === "Escape") {
    closePopovers(); hideMenu(); $("#dl-menu").hidden = true;
    if (!$("#crop-modal").hidden) closeCrop();
    else if (!$("#shortcuts").hidden) $("#shortcuts").hidden = true;
    else if (editing) a.exitEditing();
    else canvas.discardActiveObject();
    canvas.requestRenderAll();
    return;
  }
  if (inField || !$("#crop-modal").hidden) return;
  if (isText(a) && mod && ["b", "i", "u"].includes(k)) {
    e.preventDefault();
    ({ b: toggleBold, i: toggleItalic, u: toggleUnderline })[k]();
    return;
  }
  if (editing) return;
  if (mod && k === "z") { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k === "y") { e.preventDefault(); redo(); return; }
  if (mod && k === "c") { copySelected(); return; }
  if (mod && k === "d") { e.preventDefault(); duplicate(); return; }
  if (mod && k === "a") { e.preventDefault(); selectAll(); return; }
  if (mod && k === "g") { e.preventDefault(); e.shiftKey ? ungroupSelected() : groupSelected(); return; }
  if (e.key === "Delete" || e.key === "Backspace") { if (a) { e.preventDefault(); removeSelected(); } return; }
  if (a && e.key.startsWith("Arrow") && !a.locked) {
    e.preventDefault();
    const step = e.shiftKey ? 10 : 1;
    if (e.key === "ArrowLeft") a.left -= step;
    if (e.key === "ArrowRight") a.left += step;
    if (e.key === "ArrowUp") a.top -= step;
    if (e.key === "ArrowDown") a.top += step;
    a.setCoords();
    canvas.requestRenderAll();
    scheduleSnapshot();
  }
});
// Paste: images from the clipboard become uploads; otherwise paste copied items
document.addEventListener("paste", (e) => {
  const a = canvas.getActiveObject();
  if ((a && a.isEditing) || ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) return;
  const files = [...((e.clipboardData && e.clipboardData.files) || [])].filter((f) => f.type.startsWith("image/"));
  if (files.length) { e.preventDefault(); handleFiles(files); return; }
  if (clipboard) { e.preventDefault(); pasteClipboard(); }
});
$("#shortcuts-btn").onclick = () => ($("#shortcuts").hidden = false);
$("#shortcuts-close").onclick = () => ($("#shortcuts").hidden = true);
$("#shortcuts").addEventListener("click", (e) => { if (e.target.id === "shortcuts") $("#shortcuts").hidden = true; });

/* =============================================================
   DOWNLOAD
   ============================================================= */
function updateDownloadSize() {
  const q = +$("#dl-quality").value || 1;
  const fmt = $("#dl-format").value;
  const n = doc.pages.length > 1 && $("#dl-pages").value === "all" ? doc.pages.length : 1;
  const m = fmt === "pdf" ? clamp(2400 / Math.max(doc.width, doc.height), q, 4) : q;
  let note = `Final size: ${Math.round(doc.width * m)} × ${Math.round(doc.height * m)} px`;
  if (n > 1) note += fmt === "pdf" ? ` · ${n}-page PDF` : ` · ZIP with ${n} images`;
  $("#dl-size").textContent = note;
}
["#dl-quality", "#dl-format", "#dl-pages"].forEach((s) => $(s).addEventListener("change", updateDownloadSize));
$("#dl-toggle").onclick = (e) => {
  e.stopPropagation();
  const m = $("#dl-menu");
  m.hidden = !m.hidden;
  $("#dl-toggle").setAttribute("aria-expanded", !m.hidden);
  updateDownloadSize();
};
function saveBlob(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Build the export files. Returns { blob, filename }.
async function buildExport(fmt, q, which) {
  commitPage();
  const idxs = which === "all" ? doc.pages.map((_, i) => i) : [doc.current];
  const imgFmt = fmt === "png" ? "png" : "jpeg";
  // PDFs are usually printed or zoomed in, so render them at about 300 dpi (at least 2400 px on the long side)
  const mult = fmt === "pdf" ? clamp(2400 / Math.max(doc.width, doc.height), q, 4) : q;
  const urls = [];
  for (const i of idxs) urls.push(await renderPageToDataURL(doc.pages[i].json, { format: imgFmt, quality: 0.95, multiplier: mult }));
  const name = slug(doc.name);
  if (fmt === "pdf") {
    const orient = doc.width > doc.height ? "landscape" : "portrait";
    const pdf = new jspdf.jsPDF({ orientation: orient, unit: "px", format: [doc.width, doc.height], hotfixes: ["px_scaling"] });
    urls.forEach((u, n) => { if (n) pdf.addPage([doc.width, doc.height], orient); pdf.addImage(u, "JPEG", 0, 0, doc.width, doc.height); });
    return { blob: pdf.output("blob"), filename: `${name}.pdf` };
  }
  if (urls.length === 1) return { blob: dataURLtoBlob(urls[0]), filename: `${name}.${fmt}` };
  const zip = new JSZip();
  urls.forEach((u, n) => zip.file(`${name}-page-${n + 1}.${fmt}`, u.split(",")[1], { base64: true }));
  return { blob: await zip.generateAsync({ type: "blob" }), filename: `${name}.zip` };
}
$("#dl-go").onclick = async () => {
  const btn = $("#dl-go");
  btn.disabled = true;
  toast("Preparing your download…");
  try {
    canvas.discardActiveObject(); canvas.renderAll();
    const which = doc.pages.length > 1 ? $("#dl-pages").value : "current";
    const { blob, filename } = await buildExport($("#dl-format").value, +$("#dl-quality").value || 1, which);
    saveBlob(blob, filename);
    $("#dl-menu").hidden = true;
    toast("Your download is starting");
  } catch (err) {
    console.error(err);
    toast("Download failed. Try a lower quality setting.");
  }
  btn.disabled = false;
};

/* =============================================================
   START THE APP
   ============================================================= */
(async function init() {
  paintIcons();
  buildFontSelect();
  renderCombos();
  renderShapes();
  renderFrames();
  renderIcons();
  renderStickers();
  renderBackgroundPanel();
  renderSizes();
  setupTemplateFilters("panel", "#tpl-cats", "#tpl-search");
  setupTemplateFilters("start", "#start-cats", "#start-search");
  updateContext();
  await loadAllFonts();

  // studio.html?template=planner opens that template directly
  const wanted = new URLSearchParams(location.search).get("template");
  const tpl = STUDIO_TEMPLATES.find((t) => t.id === wanted);
  const saved = readSaved();
  if (tpl) await openTemplate(tpl);
  else if (saved && (saved.pages || saved.canvas)) await openSaved(saved);
  else { await openBlank({ name: "design", width: 1080, height: 1080 }); doc.name = "Untitled design"; $("#doc-name").value = doc.name; openStart(); }

  // Template previews (made in small batches so the page stays responsive)
  for (let i = 0; i < STUDIO_TEMPLATES.length; i++) {
    STUDIO_TEMPLATES[i].thumb = templateThumb(STUDIO_TEMPLATES[i]);
    if (i % 3 === 2) await nextFrame();
  }
  renderTemplateGrid("panel");
  renderTemplateGrid("start");
})();
