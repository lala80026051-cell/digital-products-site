// Builds the categories, product cards, bundle and menus from products.js.
// You normally don't need to edit this file.

/* ---------- Icons (simple line icons) ---------- */
const ICONS = {
  template: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  printer:  '<path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 14h12v8H6z"/>',
  book:     '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  sliders:  '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  play:     '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',
  grid:     '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  check:    '<path d="M20 6 9 17l-5-5"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  lock:     '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  refresh:  '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  search:   '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  menu:     '<path d="M3 6h18M3 12h18M3 18h18"/>',
  close:    '<path d="M18 6 6 18M6 6l12 12"/>',
  arrow:    '<path d="M5 12h14M12 5l7 7-7 7"/>',
  chevron:  '<path d="m9 18 6-6-6-6"/>'
};
const icon = (name) =>
  `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ""}</svg>`;

// Fill every <span data-icon="..."> in the page
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    if (!el.querySelector("svg")) el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon));
  });
}

/* ---------- Helpers ---------- */
const $ = (id) => document.getElementById(id);
const money = (n) => `${SHOP.currency}${n % 1 ? n.toFixed(2) : n}`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const catInfo = (name) => CATEGORIES.find((c) => c.name === name) || CATEGORIES[0];
const countIn = (name) => PRODUCTS.filter((p) => p.category === name).length;

/* ---------- Product cover artwork (drawn with HTML/CSS) ---------- */
function coverHTML(p) {
  const c = catInfo(p.category);
  let body;
  switch (p.category) {
    case "Spreadsheets":
      body = `<div class="sheet-bars"><i style="height:40%"></i><i style="height:65%"></i><i style="height:50%"></i><i style="height:85%"></i><i style="height:70%"></i><i style="height:100%"></i></div>
              <div class="sheet-grid">${"<i></i>".repeat(12)}</div>`;
      break;
    case "Presets":
      body = `<div class="sheet-photo"></div><div class="sheet-lines"><i></i><i></i></div>`;
      break;
    case "Courses":
      body = `<div class="sheet-play"></div><div class="sheet-lines"><i></i><i></i></div>`;
      break;
    case "Printables":
      body = `<div class="sheet-grid">${"<i></i>".repeat(8)}</div><div class="sheet-lines"><i></i><i></i><i></i></div>`;
      break;
    default:
      body = `<div class="sheet-lines"><i></i><i></i><i></i></div><div class="sheet-lines"><i></i><i></i></div>`;
  }
  return `
    <div class="cover" style="background:${c.cover};--sheet-accent:${c.accent};--sheet-soft:${c.soft}">
      <div class="sheet">
        <div class="sheet-top"><span class="sheet-tag">${esc(p.category)}</span><span class="sheet-icon">${icon(c.icon)}</span></div>
        <div class="sheet-title">${esc(p.title)}</div>
        ${body}
      </div>
    </div>`;
}

/* ---------- Hero covers ---------- */
function renderHero() {
  const picks = [PRODUCTS.find((p) => p.category === "Spreadsheets"),
                 PRODUCTS.find((p) => p.category === "Guides"),
                 PRODUCTS.find((p) => p.category === "Courses")];
  [$("hero-cover-1"), $("hero-cover-2"), $("hero-cover-3")].forEach((el, i) => {
    const p = picks[i] || PRODUCTS[i];
    if (el && p) el.innerHTML = coverHTML(p);
  });
}

/* ---------- Categories ---------- */
function renderCategories() {
  $("category-grid").innerHTML = CATEGORIES.map((c) => `
    <button class="category-card reveal" type="button" data-cat="${esc(c.name)}">
      <span class="category-icon">${icon(c.icon)}</span>
      <span><span class="cat-name">${esc(c.name)}</span><span class="cat-blurb">${esc(c.blurb)} · ${countIn(c.name)} ${countIn(c.name) === 1 ? "product" : "products"}</span></span>
      <span class="chev">${icon("chevron")}</span>
    </button>`).join("");

  $("category-grid").addEventListener("click", (e) => {
    const card = e.target.closest("[data-cat]");
    if (!card) return;
    state.category = card.dataset.cat;
    renderShop();
    $("shop").scrollIntoView({ behavior: "smooth" });
  });

  $("footer-categories").innerHTML = CATEGORIES.map((c) =>
    `<li><a href="#shop" data-cat="${esc(c.name)}">${esc(c.name)}</a></li>`).join("");
  $("footer-categories").addEventListener("click", (e) => {
    const a = e.target.closest("[data-cat]");
    if (a) { state.category = a.dataset.cat; renderShop(); }
  });
}

/* ---------- Shop: filters, search, sort, cards ---------- */
const state = { category: "All", query: "", sort: "featured" };

function renderFilters() {
  const names = ["All", ...CATEGORIES.map((c) => c.name).filter((n) => countIn(n) > 0)];
  $("filters").innerHTML = names.map((n) => {
    const count = n === "All" ? PRODUCTS.length : countIn(n);
    const active = n === state.category;
    return `<button type="button" role="tab" class="filter${active ? " active" : ""}" aria-selected="${active}" data-cat="${esc(n)}">${esc(n)}<span class="count">${count}</span></button>`;
  }).join("");
}

function productCard(p) {
  const badge = p.badge ? `<span class="badge${p.badge === "Bestseller" ? " badge-accent" : ""}">${esc(p.badge)}</span>` : "";
  const includes = (p.includes || []).map((i) => `<li>${icon("check")}<span>${esc(i)}</span></li>`).join("");
  return `
    <article class="product">
      <div style="position:relative">${badge}${coverHTML(p)}</div>
      <div class="product-body">
        <div class="product-meta"><span class="product-cat">${esc(p.category)}</span><span>${esc(p.format || "")}</span></div>
        <h3>${esc(p.title)}</h3>
        <p class="product-desc">${esc(p.description)}</p>
        ${includes ? `<ul class="product-includes">${includes}</ul>` : ""}
        ${p.studioTemplate ? `<a class="studio-link" href="studio.html?template=${encodeURIComponent(p.studioTemplate)}">Try a free version in Studio ${icon("arrow")}</a>` : ""}
        <div class="product-foot">
          <span class="price">${money(p.price)}<small>USD</small></span>
          <a class="btn btn-primary btn-sm" href="${esc(p.buyUrl || "#")}" target="_blank" rel="noopener">Buy now ${icon("arrow")}</a>
        </div>
      </div>
    </article>`;
}

function renderShop() {
  renderFilters();
  const q = state.query.trim().toLowerCase();
  let list = PRODUCTS.filter((p) =>
    (state.category === "All" || p.category === state.category) &&
    (!q || [p.title, p.description, p.category, p.format, ...(p.includes || [])].join(" ").toLowerCase().includes(q)));

  if (state.sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);

  $("results-count").textContent =
    `Showing ${list.length} of ${PRODUCTS.length} products` + (state.category !== "All" ? ` in ${state.category}` : "");

  $("product-grid").innerHTML = list.length
    ? list.map(productCard).join("")
    : `<div class="empty">No products match “${esc(state.query)}”. Try another word or <button class="btn btn-secondary btn-sm" type="button" id="clear-search">clear the search</button></div>`;

  const clear = $("clear-search");
  if (clear) clear.addEventListener("click", () => { state.query = ""; $("search").value = ""; renderShop(); });
}

$("filters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cat]");
  if (b) { state.category = b.dataset.cat; renderShop(); }
});
$("search").addEventListener("input", (e) => { state.query = e.target.value; renderShop(); });
$("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderShop(); });

/* ---------- Bundle ---------- */
function renderBundle() {
  const value = PRODUCTS.reduce((sum, p) => sum + p.price, 0);
  const price = SHOP.bundle.price;
  $("bundle-count").textContent = `All ${PRODUCTS.length}`;
  $("bundle-value").textContent = money(value);
  $("bundle-price").textContent = money(price);
  $("bundle-save").textContent = value > price ? `Save ${money(value - price)} (${Math.round((1 - price / value) * 100)}% off)` : "";
  $("bundle-buy").href = SHOP.bundle.buyUrl || "#";
  $("fact-products").textContent = PRODUCTS.length;
}

/* ---------- Header: mobile menu + border on scroll ---------- */
const nav = $("nav"), toggle = $("menu-toggle");
function setMenu(open) {
  nav.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", open);
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  toggle.innerHTML = icon(open ? "close" : "menu");
}
toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Newsletter form ----------
   Right now this only shows a message. To collect real emails, connect it
   to a newsletter service such as Mailchimp, Kit (ConvertKit) or Beehiiv. */
$("signup-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("email"), note = $("form-note");
  if (!input.checkValidity()) {
    note.textContent = "Please enter a valid email address.";
    note.className = "form-note err";
    input.focus();
    return;
  }
  note.textContent = "Thanks! Check your inbox for your free template.";
  note.className = "form-note ok";
  e.target.reset();
});

/* ---------- Gentle fade-in on scroll ---------- */
function setupReveal() {
  const els = document.querySelectorAll(".section-head, .steps li, .testimonial, .bundle, .about, .newsletter, .reveal");
  els.forEach((el) => el.classList.add("reveal"));
  if (!("IntersectionObserver" in window)) { els.forEach((el) => el.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -60px 0px" });
  els.forEach((el) => io.observe(el));
}

/* ---------- Start ---------- */
$("year").textContent = new Date().getFullYear();
paintIcons();
renderHero();
renderCategories();
renderShop();
renderBundle();
setupReveal();
