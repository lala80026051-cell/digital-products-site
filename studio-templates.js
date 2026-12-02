// =============================================================
//  STUDIO TEMPLATES & SIZES
//  A template has a size, a category, and either:
//    background + objects          (one page), or
//    pages: [{ background, objects }, ...]   (several pages)
//
//  Object types:
//    text   { text, left, top, width, fontSize, fontFamily, fontWeight, fill, textAlign, ... }
//    rect   { left, top, width, height, rx, fill, stroke, strokeWidth }
//    circle { left, top, radius, fill }
//    line   { x1, y1, x2, y2, stroke, strokeWidth }
//    star   { left, top, size, fill }
//    icon   { name, left, top, size, color }        (names: see studio-library.js)
//    photo  { left, top, width, height, frame }     (frame: none, circle, rounded, arch, star, heart, oval, square)
//  Background: a color like "#FFFFFF" or { gradient: ["#color1", "#color2"], dir: "vertical" | "horizontal" | "diagonal" }
//  Any object can also have opacity (0–1).
// =============================================================

const STUDIO_SIZES = [
  { id: "ig-post",   name: "Instagram Post",    width: 1080, height: 1080 },
  { id: "ig-portrait", name: "Portrait Post",   width: 1080, height: 1350 },
  { id: "ig-story",  name: "Story / Reel",      width: 1080, height: 1920 },
  { id: "slides",    name: "Presentation",      width: 1920, height: 1080 },
  { id: "a4",        name: "A4 Document",       width: 794,  height: 1123 },
  { id: "letter",    name: "US Letter",         width: 816,  height: 1056 },
  { id: "yt-thumb",  name: "YouTube Thumbnail", width: 1280, height: 720 },
  { id: "card",      name: "Business Card",     width: 1050, height: 600 },
  { id: "email",     name: "Email Header",      width: 1200, height: 400 }
];

const STUDIO_CATEGORIES = ["All", "Social media", "Print", "Business", "Presentation", "Cards & invites"];

/* ---------- Helpers that build repeated parts ---------- */
function plannerBoxes() {
  const days = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY", "NOTES"];
  const out = [];
  days.forEach((d, i) => {
    const left = 60 + (i % 2) * 347;
    const top = 170 + Math.floor(i / 2) * 225;
    out.push({ type: "rect", left, top, width: 327, height: 205, rx: 12, fill: i === 7 ? "#E4ECE8" : "#F7F5F0" });
    out.push({ type: "text", text: d, left: left + 20, top: top + 18, width: 287, fontSize: 14, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#1F3D36" });
    [70, 115, 160].forEach((y) => out.push({ type: "line", x1: left + 20, y1: top + y, x2: left + 307, y2: top + y, stroke: "#DAD7CE", strokeWidth: 1.5 }));
  });
  return out;
}

function habitRows() {
  const habits = ["Drink water", "Read 20 min", "Move my body", "No phone in bed", "Journal", "Plan tomorrow", "", ""];
  const out = [];
  const x0 = 214, step = 16.5;
  for (let d = 0; d < 31; d++) {
    out.push({ type: "text", text: String(d + 1), left: x0 + d * step - 4, top: 172, width: 20, textAlign: "center", fontSize: 9, fontFamily: "Inter", fill: "#767C85" });
  }
  habits.forEach((h, r) => {
    const top = 200 + r * 52;
    out.push({ type: "text", text: h || "________", left: 60, top: top + 2, width: 140, fontSize: 13, fontFamily: "Inter", fontWeight: "600", fill: h ? "#15171A" : "#CFCCC3" });
    for (let d = 0; d < 31; d++) {
      out.push({ type: "circle", left: x0 + d * step - 1, top: top + 2, radius: 6, fill: "transparent", stroke: "#CFCCC3", strokeWidth: 1.2 });
    }
    out.push({ type: "line", x1: 60, y1: top + 34, x2: 734, y2: top + 34, stroke: "#F0EEE8", strokeWidth: 1 });
  });
  return out;
}

function checkRows(startTop, count, step) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const top = startTop + i * step;
    out.push({ type: "rect", left: 60, top, width: 22, height: 22, rx: 5, fill: "transparent", stroke: "#1F3D36", strokeWidth: 2 });
    out.push({ type: "line", x1: 100, y1: top + 22, x2: 734, y2: top + 22, stroke: "#E3E1DA", strokeWidth: 1.5 });
  }
  return out;
}

function invoiceRows() {
  const rows = [["Brand template pack", "1", "$29.00", "$29.00"], ["Custom design hours", "3", "$40.00", "$120.00"], ["Rush delivery", "1", "$25.00", "$25.00"]];
  const out = [];
  rows.forEach((r, i) => {
    const top = 420 + i * 52;
    const base = { top, fontSize: 15, fontFamily: "Inter", fill: "#15171A" };
    out.push({ type: "text", text: r[0], left: 76, width: 340, ...base });
    out.push({ type: "text", text: r[1], left: 430, width: 60, textAlign: "center", ...base });
    out.push({ type: "text", text: r[2], left: 500, width: 100, textAlign: "right", ...base });
    out.push({ type: "text", text: r[3], left: 614, width: 104, textAlign: "right", ...base });
    out.push({ type: "line", x1: 60, y1: top + 38, x2: 734, y2: top + 38, stroke: "#E3E1DA", strokeWidth: 1 });
  });
  return out;
}

function priceRows() {
  const items = [["Budget Tracker", "Google Sheets & Excel", "$19"], ["Weekly Planner", "Printable PDF", "$9"], ["Client Onboarding Kit", "Notion & Google Docs", "$29"],
                 ["Photo Presets", "Lightroom desktop & mobile", "$15"], ["Starter Guide", "40-page PDF", "$12"], ["Mini Course", "6 video lessons", "$49"]];
  const out = [];
  items.forEach((it, i) => {
    const top = 290 + i * 112;
    out.push({ type: "text", text: it[0], left: 80, top, width: 460, fontSize: 26, fontFamily: "Inter", fontWeight: "600", fill: "#15171A" });
    out.push({ type: "text", text: it[1], left: 80, top: top + 38, width: 460, fontSize: 16, fontFamily: "Inter", fill: "#767C85" });
    out.push({ type: "text", text: it[2], left: 554, top: top + 2, width: 160, textAlign: "right", fontSize: 34, fontFamily: "Instrument Serif", fill: "#9A5B2E" });
    out.push({ type: "line", x1: 80, y1: top + 86, x2: 714, y2: top + 86, stroke: "#E3DBCC", strokeWidth: 1.5 });
  });
  return out;
}

function tipRows() {
  const tips = ["Start with what it saves your buyer", "Compare 3 similar products", "Test a launch price for 2 weeks"];
  const out = [];
  tips.forEach((t, i) => {
    const top = 560 + i * 130;
    out.push({ type: "circle", left: 80, top, radius: 32, fill: "#E4ECE8" });
    out.push({ type: "text", text: String(i + 1), left: 80, top: top + 12, width: 64, textAlign: "center", fontSize: 34, fontFamily: "Inter", fontWeight: "700", fill: "#1F3D36" });
    out.push({ type: "text", text: t, left: 180, top: top + 10, width: 820, fontSize: 40, fontFamily: "Inter", fill: "#4A4F57" });
  });
  return out;
}

function agendaRows() {
  const items = [["Where we are", "Results from the last quarter"], ["What we learned", "Wins, misses and surprises"], ["The plan", "Priorities for next quarter"], ["Questions", "Open discussion"]];
  const out = [];
  items.forEach((it, i) => {
    const top = 220 + i * 185;
    out.push({ type: "text", text: "0" + (i + 1), left: 760, top, width: 120, fontSize: 70, fontFamily: "Instrument Serif", fill: "#C8763C" });
    out.push({ type: "text", text: it[0], left: 900, top: top + 8, width: 900, fontSize: 50, fontFamily: "Inter", fontWeight: "600", fill: "#15171A" });
    out.push({ type: "text", text: it[1], left: 900, top: top + 74, width: 900, fontSize: 30, fontFamily: "Inter", fill: "#767C85" });
  });
  return out;
}

function statBars() {
  const h = [180, 300, 450, 640], out = [];
  h.forEach((v, i) => {
    out.push({ type: "rect", left: 1150 + i * 170, top: 900 - v, width: 120, height: v, rx: 10, fill: i === 3 ? "#C8763C" : "#2A4E45" });
    out.push({ type: "text", text: "Q" + (i + 1), left: 1150 + i * 170, top: 925, width: 120, textAlign: "center", fontSize: 30, fontFamily: "Inter", fill: "#A9AEB5" });
  });
  return out;
}

/* ---------- The templates ---------- */
const STUDIO_TEMPLATES = [
  /* ===== Social media ===== */
  {
    id: "quote-post", name: "Quote Post", category: "Social media", tags: "instagram motivation",
    width: 1080, height: 1080, background: "#1F3D36",
    objects: [
      { type: "circle", left: 700, top: -160, radius: 300, fill: "#2A4E45" },
      { type: "text", text: "“", left: 92, top: 60, width: 300, fontSize: 260, fontFamily: "Instrument Serif", fill: "#E8B48A" },
      { type: "text", text: "Small steps every day add up to big results.", left: 100, top: 330, width: 880, fontSize: 96, fontFamily: "Instrument Serif", fill: "#F7F3EC", lineHeight: 1.05 },
      { type: "line", x1: 100, y1: 820, x2: 220, y2: 820, stroke: "#E8B48A", strokeWidth: 4 },
      { type: "text", text: "@yourbrand", left: 100, top: 850, width: 600, fontSize: 34, fontFamily: "Inter", fill: "#C9D6D1" }
    ]
  },
  {
    id: "sale-post", name: "Sale Announcement", category: "Social media", tags: "discount promo offer",
    width: 1080, height: 1080, background: "#F1E4D6",
    objects: [
      { type: "rect", left: 60, top: 60, width: 960, height: 960, rx: 28, fill: "transparent", stroke: "#1F1B16", strokeWidth: 3 },
      { type: "text", text: "LIMITED TIME", left: 90, top: 190, width: 900, textAlign: "center", fontSize: 40, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#9A5B2E" },
      { type: "text", text: "40% OFF", left: 90, top: 250, width: 900, textAlign: "center", fontSize: 250, fontFamily: "Bebas Neue", fill: "#1F1B16" },
      { type: "text", text: "Everything in the shop, this weekend only", left: 140, top: 540, width: 800, textAlign: "center", fontSize: 46, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "rect", left: 340, top: 720, width: 400, height: 100, rx: 50, fill: "#1F3D36" },
      { type: "text", text: "SHOP NOW", left: 340, top: 748, width: 400, textAlign: "center", fontSize: 38, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#FFFFFF" },
      { type: "text", text: "yourshop.com", left: 90, top: 900, width: 900, textAlign: "center", fontSize: 30, fontFamily: "Inter", fill: "#767C85" }
    ]
  },
  {
    id: "tip-post", name: "Tips Post", category: "Social media", tags: "instagram list education",
    width: 1080, height: 1080, background: "#FAFAF7",
    objects: [
      { type: "rect", left: 0, top: 0, width: 1080, height: 180, fill: "#1F3D36" },
      { type: "text", text: "TIP #07", left: 80, top: 62, width: 400, fontSize: 44, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#E8B48A" },
      { type: "icon", name: "lightbulb", left: 910, top: 45, size: 90, color: "#E8B48A" },
      { type: "text", text: "3 ways to price your digital product", left: 80, top: 250, width: 920, fontSize: 84, fontFamily: "Instrument Serif", fill: "#15171A", lineHeight: 1.05 },
      ...tipRows(),
      { type: "text", text: "@yourbrand", left: 80, top: 985, width: 500, fontSize: 30, fontFamily: "Inter", fill: "#767C85" },
      { type: "text", text: "Save for later →", left: 600, top: 985, width: 400, textAlign: "right", fontSize: 30, fontFamily: "Inter", fontWeight: "700", fill: "#1F3D36" }
    ]
  },
  {
    id: "giveaway", name: "Giveaway", category: "Social media", tags: "contest win prize",
    width: 1080, height: 1080, background: { gradient: ["#5B4A8A", "#E3A6C8"], dir: "diagonal" },
    objects: [
      { type: "text", text: "🎁", left: 440, top: 110, width: 200, textAlign: "center", fontSize: 160, fontFamily: "Inter" },
      { type: "text", text: "GIVEAWAY", left: 60, top: 330, width: 960, textAlign: "center", fontSize: 210, fontFamily: "Bebas Neue", fill: "#FFFFFF" },
      { type: "text", text: "Win our complete bundle worth $166", left: 140, top: 560, width: 800, textAlign: "center", fontSize: 48, fontFamily: "Inter", fontWeight: "600", fill: "#FFFFFF" },
      { type: "rect", left: 190, top: 690, width: 700, height: 230, rx: 30, fill: "#FFFFFF", opacity: 0.18 },
      { type: "text", text: "1. Follow @yourbrand\n2. Like this post\n3. Tag 2 friends", left: 230, top: 716, width: 620, textAlign: "center", fontSize: 40, fontFamily: "Inter", fill: "#FFFFFF", lineHeight: 1.4 },
      { type: "text", text: "Ends Sunday · Good luck!", left: 90, top: 970, width: 900, textAlign: "center", fontSize: 30, fontFamily: "Inter", fill: "#F7EAF4" }
    ]
  },
  {
    id: "testimonial", name: "Customer Review", category: "Social media", tags: "testimonial quote stars",
    width: 1080, height: 1080, background: "#F7F3EC",
    objects: [
      { type: "text", text: "★★★★★", left: 90, top: 170, width: 900, textAlign: "center", fontSize: 70, fontFamily: "Inter", fill: "#C8763C", charSpacing: 200 },
      { type: "text", text: "“This template saved me a whole weekend of work. Worth every penny.”", left: 120, top: 300, width: 840, textAlign: "center", fontSize: 76, fontFamily: "Instrument Serif", fill: "#15171A", lineHeight: 1.1 },
      { type: "photo", left: 480, top: 700, width: 120, height: 120, frame: "circle" },
      { type: "text", text: "Customer Name", left: 90, top: 850, width: 900, textAlign: "center", fontSize: 38, fontFamily: "Inter", fontWeight: "700", fill: "#15171A" },
      { type: "text", text: "Verified buyer", left: 90, top: 902, width: 900, textAlign: "center", fontSize: 28, fontFamily: "Inter", fill: "#767C85" }
    ]
  },
  {
    id: "before-after", name: "Before & After", category: "Social media", tags: "comparison photo",
    width: 1080, height: 1080, background: "#FFFFFF",
    objects: [
      { type: "photo", left: 0, top: 0, width: 540, height: 1080 },
      { type: "photo", left: 540, top: 0, width: 540, height: 1080 },
      { type: "line", x1: 540, y1: 0, x2: 540, y2: 1080, stroke: "#FFFFFF", strokeWidth: 8 },
      { type: "rect", left: 40, top: 40, width: 210, height: 70, rx: 35, fill: "#15171A" },
      { type: "text", text: "BEFORE", left: 40, top: 58, width: 210, textAlign: "center", fontSize: 30, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#FFFFFF" },
      { type: "rect", left: 830, top: 40, width: 210, height: 70, rx: 35, fill: "#C8763C" },
      { type: "text", text: "AFTER", left: 830, top: 58, width: 210, textAlign: "center", fontSize: 30, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#FFFFFF" }
    ]
  },
  {
    id: "carousel-cover", name: "Carousel Cover", category: "Social media", tags: "instagram portrait swipe",
    width: 1080, height: 1350, background: "#1F3D36",
    objects: [
      { type: "circle", left: 700, top: 1000, radius: 260, fill: "#2A4E45" },
      { type: "text", text: "SWIPE →", left: 80, top: 90, width: 400, fontSize: 34, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#8CC1AE" },
      { type: "text", text: "5 mistakes new sellers make", left: 80, top: 360, width: 900, fontSize: 140, fontFamily: "Instrument Serif", fill: "#F7F3EC", lineHeight: 1 },
      { type: "text", text: "(and how to avoid them)", left: 80, top: 830, width: 900, fontSize: 64, fontFamily: "Caveat", fill: "#E8B48A" },
      { type: "text", text: "@yourbrand", left: 80, top: 1220, width: 500, fontSize: 32, fontFamily: "Inter", fill: "#C9D6D1" }
    ]
  },
  {
    id: "story-launch", name: "New Product Story", category: "Social media", tags: "instagram story launch",
    width: 1080, height: 1920, background: "#E4ECE8",
    objects: [
      { type: "text", text: "NEW RELEASE", left: 90, top: 190, width: 900, textAlign: "center", fontSize: 44, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#C8763C" },
      { type: "photo", left: 90, top: 340, width: 900, height: 1000, frame: "rounded" },
      { type: "text", text: "Budget Tracker", left: 90, top: 1420, width: 900, textAlign: "center", fontSize: 128, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "Link in bio →", left: 90, top: 1650, width: 900, textAlign: "center", fontSize: 50, fontFamily: "Inter", fontWeight: "700", fill: "#1F3D36" }
    ]
  },
  {
    id: "announcement-story", name: "Big News Story", category: "Social media", tags: "instagram story announcement",
    width: 1080, height: 1920, background: { gradient: ["#F1E4D6", "#E8B48A"], dir: "vertical" },
    objects: [
      { type: "text", text: "BIG NEWS", left: 90, top: 300, width: 900, textAlign: "center", fontSize: 52, fontFamily: "Inter", fontWeight: "700", charSpacing: 400, fill: "#9A5B2E" },
      { type: "text", text: "We're launching something new", left: 90, top: 420, width: 900, textAlign: "center", fontSize: 150, fontFamily: "Instrument Serif", fill: "#15171A", lineHeight: 1 },
      { type: "photo", left: 190, top: 960, width: 700, height: 600, frame: "arch" },
      { type: "text", text: "Coming Friday", left: 90, top: 1650, width: 900, textAlign: "center", fontSize: 70, fontFamily: "Caveat", fontWeight: "700", fill: "#1F3D36" }
    ]
  },
  {
    id: "podcast-cover", name: "Podcast Cover", category: "Social media", tags: "podcast audio show",
    width: 1400, height: 1400, background: "#15171A",
    objects: [
      { type: "circle", left: 350, top: 150, radius: 350, fill: "#C8763C" },
      { type: "icon", name: "mic", left: 590, top: 380, size: 220, color: "#15171A" },
      { type: "text", text: "THE SHORTCUT", left: 100, top: 960, width: 1200, textAlign: "center", fontSize: 170, fontFamily: "Bebas Neue", fill: "#F7F3EC", charSpacing: 100 },
      { type: "text", text: "A podcast for creators", left: 100, top: 1160, width: 1200, textAlign: "center", fontSize: 56, fontFamily: "Inter", fill: "#A9AEB5" }
    ]
  },
  {
    id: "yt-thumb", name: "YouTube Thumbnail", category: "Social media", tags: "video youtube",
    width: 1280, height: 720, background: "#F2E8C9",
    objects: [
      { type: "photo", left: 720, top: 0, width: 560, height: 720 },
      { type: "text", text: "I MADE $1,000", left: 60, top: 150, width: 660, fontSize: 150, fontFamily: "Bebas Neue", fill: "#15171A", lineHeight: 0.9 },
      { type: "text", text: "with ONE template", left: 60, top: 300, width: 660, fontSize: 64, fontFamily: "Caveat", fontWeight: "700", fill: "#C8763C" },
      { type: "rect", left: 60, top: 450, width: 300, height: 70, rx: 12, fill: "#15171A" },
      { type: "text", text: "STEP BY STEP", left: 60, top: 468, width: 300, textAlign: "center", fontSize: 30, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#FFFFFF" }
    ]
  },

  /* ===== Print ===== */
  {
    id: "planner", name: "Weekly Planner", category: "Print", tags: "printable schedule week",
    width: 794, height: 1123, background: "#FFFFFF",
    objects: [
      { type: "text", text: "Weekly Planner", left: 60, top: 52, width: 460, fontSize: 58, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "WEEK OF ________", left: 474, top: 84, width: 260, textAlign: "right", fontSize: 15, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#767C85" },
      { type: "line", x1: 60, y1: 140, x2: 734, y2: 140, stroke: "#15171A", strokeWidth: 2 },
      ...plannerBoxes()
    ]
  },
  {
    id: "habit-tracker", name: "Habit Tracker", category: "Print", tags: "printable month habits",
    width: 794, height: 1123, background: "#FFFFFF",
    objects: [
      { type: "text", text: "Habit Tracker", left: 60, top: 52, width: 460, fontSize: 58, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "MONTH ________", left: 474, top: 84, width: 260, textAlign: "right", fontSize: 15, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#767C85" },
      { type: "line", x1: 60, y1: 140, x2: 734, y2: 140, stroke: "#15171A", strokeWidth: 2 },
      ...habitRows(),
      { type: "rect", left: 60, top: 640, width: 674, height: 420, rx: 12, fill: "#F7F5F0" },
      { type: "text", text: "NOTES & WINS", left: 84, top: 664, width: 400, fontSize: 14, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#1F3D36" }
    ]
  },
  {
    id: "todo", name: "To-Do List", category: "Print", tags: "printable checklist tasks",
    width: 794, height: 1123, background: "#FFFFFF",
    objects: [
      { type: "rect", left: 0, top: 0, width: 794, height: 220, fill: "#E4ECE8" },
      { type: "text", text: "To-Do List", left: 60, top: 72, width: 460, fontSize: 70, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "DATE ________", left: 494, top: 106, width: 240, textAlign: "right", fontSize: 15, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#4A4F57" },
      { type: "text", text: "TOP 3 PRIORITIES", left: 60, top: 260, width: 400, fontSize: 14, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#C8763C" },
      ...checkRows(300, 3, 50),
      { type: "text", text: "TASKS", left: 60, top: 480, width: 400, fontSize: 14, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#1F3D36" },
      ...checkRows(520, 10, 48),
      { type: "text", text: "You've got this ✨", left: 60, top: 1030, width: 674, textAlign: "center", fontSize: 32, fontFamily: "Caveat", fill: "#1F3D36" }
    ]
  },
  {
    id: "event-flyer", name: "Event Flyer", category: "Print", tags: "poster workshop event",
    width: 794, height: 1123, background: "#2E4A7A",
    objects: [
      { type: "circle", left: 470, top: -180, radius: 340, fill: "#3A5A91" },
      { type: "text", text: "COMMUNITY WORKSHOP", left: 60, top: 120, width: 674, fontSize: 22, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#F2E8C9" },
      { type: "text", text: "Learn to Sell Digital Products", left: 60, top: 170, width: 640, fontSize: 92, fontFamily: "Instrument Serif", fill: "#FFFFFF", lineHeight: 1 },
      { type: "line", x1: 60, y1: 570, x2: 734, y2: 570, stroke: "#F2E8C9", strokeWidth: 2 },
      { type: "text", text: "SATURDAY, MAY 24\n10:00 AM – 2:00 PM", left: 60, top: 610, width: 674, fontSize: 32, fontFamily: "Inter", fontWeight: "700", fill: "#FFFFFF", lineHeight: 1.35 },
      { type: "text", text: "Community Center, Main Street\nFree entry · Bring a laptop", left: 60, top: 730, width: 674, fontSize: 24, fontFamily: "Inter", fill: "#C9D3E6", lineHeight: 1.5 },
      { type: "rect", left: 60, top: 960, width: 300, height: 80, rx: 40, fill: "#F2E8C9" },
      { type: "text", text: "Register now", left: 60, top: 983, width: 300, textAlign: "center", fontSize: 26, fontFamily: "Inter", fontWeight: "700", fill: "#2E4A7A" }
    ]
  },
  {
    id: "certificate", name: "Certificate", category: "Print", tags: "award course completion",
    width: 1123, height: 794, background: "#FFFFFF",
    objects: [
      { type: "rect", left: 30, top: 30, width: 1063, height: 734, fill: "transparent", stroke: "#7A6220", strokeWidth: 3 },
      { type: "rect", left: 46, top: 46, width: 1031, height: 702, fill: "transparent", stroke: "#7A6220", strokeWidth: 1 },
      { type: "text", text: "CERTIFICATE", left: 60, top: 120, width: 1003, textAlign: "center", fontSize: 66, fontFamily: "Instrument Serif", charSpacing: 200, fill: "#15171A" },
      { type: "text", text: "OF COMPLETION", left: 60, top: 208, width: 1003, textAlign: "center", fontSize: 20, fontFamily: "Inter", fontWeight: "700", charSpacing: 500, fill: "#7A6220" },
      { type: "text", text: "This certifies that", left: 60, top: 290, width: 1003, textAlign: "center", fontSize: 22, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "text", text: "Recipient Name", left: 60, top: 335, width: 1003, textAlign: "center", fontSize: 90, fontFamily: "Caveat", fontWeight: "700", fill: "#15171A" },
      { type: "line", x1: 311, y1: 465, x2: 811, y2: 465, stroke: "#7A6220", strokeWidth: 1.5 },
      { type: "text", text: "has successfully completed the Digital Products 101 course", left: 160, top: 490, width: 803, textAlign: "center", fontSize: 22, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "star", left: 531, top: 575, size: 60, fill: "#C8763C" },
      { type: "line", x1: 140, y1: 650, x2: 400, y2: 650, stroke: "#15171A", strokeWidth: 1 },
      { type: "text", text: "Instructor", left: 120, top: 662, width: 300, textAlign: "center", fontSize: 18, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "line", x1: 723, y1: 650, x2: 983, y2: 650, stroke: "#15171A", strokeWidth: 1 },
      { type: "text", text: "Date", left: 703, top: 662, width: 300, textAlign: "center", fontSize: 18, fontFamily: "Inter", fill: "#4A4F57" }
    ]
  },
  {
    id: "ebook", name: "Mini Ebook (3 pages)", category: "Print", tags: "guide book pdf multi page",
    width: 794, height: 1123,
    pages: [
      { background: "#1F3D36", objects: [
        { type: "text", text: "THE STARTER GUIDE", left: 60, top: 110, width: 674, fontSize: 18, fontFamily: "Inter", fontWeight: "700", charSpacing: 400, fill: "#8CC1AE" },
        { type: "text", text: "Launch your first digital product", left: 60, top: 160, width: 674, fontSize: 86, fontFamily: "Instrument Serif", fill: "#F7F3EC", lineHeight: 1 },
        { type: "photo", left: 60, top: 520, width: 674, height: 420, frame: "rounded" },
        { type: "text", text: "By Your Name", left: 60, top: 1000, width: 674, fontSize: 22, fontFamily: "Inter", fill: "#C9D6D1" }
      ]},
      { background: "#FFFFFF", objects: [
        { type: "text", text: "CHAPTER 1", left: 60, top: 80, width: 674, fontSize: 15, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#C8763C" },
        { type: "text", text: "Find your idea", left: 60, top: 110, width: 674, fontSize: 64, fontFamily: "Instrument Serif", fill: "#15171A" },
        { type: "text", text: "The best digital products solve a problem you have already solved for yourself. Look at the tools, checklists and systems you use every week. Which of them would save someone else time?\n\nWrite down five ideas. For each one, ask: who needs this, and what would they pay to skip the work of building it themselves?\n\nPick the idea you can finish in a weekend. A small product that ships beats a big one that never does.", left: 60, top: 220, width: 674, fontSize: 18, fontFamily: "Inter", fill: "#4A4F57", lineHeight: 1.6 },
        { type: "rect", left: 60, top: 760, width: 674, height: 170, rx: 14, fill: "#E4ECE8" },
        { type: "icon", name: "lightbulb", left: 90, top: 800, size: 44, color: "#1F3D36" },
        { type: "text", text: "Tip: start with a problem you've already solved for yourself.", left: 156, top: 806, width: 540, fontSize: 22, fontFamily: "Inter", fontWeight: "600", fill: "#1F3D36", lineHeight: 1.4 },
        { type: "text", text: "2", left: 60, top: 1050, width: 674, textAlign: "center", fontSize: 14, fontFamily: "Inter", fill: "#767C85" }
      ]},
      { background: "#F7F3EC", objects: [
        { type: "icon", name: "heart", left: 362, top: 330, size: 70, color: "#C8763C" },
        { type: "text", text: "Thank you for reading", left: 60, top: 430, width: 674, textAlign: "center", fontSize: 72, fontFamily: "Instrument Serif", fill: "#15171A" },
        { type: "text", text: "Find more templates at yourshop.com", left: 60, top: 540, width: 674, textAlign: "center", fontSize: 22, fontFamily: "Inter", fill: "#4A4F57" }
      ]}
    ]
  },

  /* ===== Business ===== */
  {
    id: "invoice", name: "Invoice", category: "Business", tags: "bill payment freelance",
    width: 794, height: 1123, background: "#FFFFFF",
    objects: [
      { type: "text", text: "INVOICE", left: 60, top: 60, width: 400, fontSize: 44, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#15171A" },
      { type: "text", text: "Your Business Name\nyou@yourbusiness.com\nyourbusiness.com", left: 434, top: 60, width: 300, textAlign: "right", fontSize: 14, fontFamily: "Inter", fill: "#4A4F57", lineHeight: 1.5 },
      { type: "line", x1: 60, y1: 170, x2: 734, y2: 170, stroke: "#15171A", strokeWidth: 2 },
      { type: "text", text: "BILL TO", left: 60, top: 200, width: 300, fontSize: 12, fontFamily: "Inter", fontWeight: "700", charSpacing: 200, fill: "#767C85" },
      { type: "text", text: "Client Name\nClient Company\nclient@company.com", left: 60, top: 222, width: 300, fontSize: 15, fontFamily: "Inter", fill: "#15171A", lineHeight: 1.5 },
      { type: "text", text: "INVOICE #  0001\nDATE  01/01/2027\nDUE  01/15/2027", left: 434, top: 200, width: 300, textAlign: "right", fontSize: 14, fontFamily: "Inter", fill: "#15171A", lineHeight: 1.7 },
      { type: "rect", left: 60, top: 360, width: 674, height: 44, fill: "#F2F1EC" },
      { type: "text", text: "DESCRIPTION", left: 76, top: 375, width: 300, fontSize: 12, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#4A4F57" },
      { type: "text", text: "QTY", left: 430, top: 375, width: 60, textAlign: "center", fontSize: 12, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#4A4F57" },
      { type: "text", text: "PRICE", left: 500, top: 375, width: 100, textAlign: "right", fontSize: 12, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#4A4F57" },
      { type: "text", text: "TOTAL", left: 614, top: 375, width: 104, textAlign: "right", fontSize: 12, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#4A4F57" },
      ...invoiceRows(),
      { type: "text", text: "Subtotal\nTax (0%)", left: 434, top: 600, width: 160, fontSize: 15, fontFamily: "Inter", fill: "#4A4F57", lineHeight: 1.8 },
      { type: "text", text: "$174.00\n$0.00", left: 614, top: 600, width: 104, textAlign: "right", fontSize: 15, fontFamily: "Inter", fill: "#15171A", lineHeight: 1.8 },
      { type: "rect", left: 434, top: 680, width: 300, height: 56, rx: 8, fill: "#1F3D36" },
      { type: "text", text: "TOTAL DUE", left: 452, top: 699, width: 140, fontSize: 13, fontFamily: "Inter", fontWeight: "700", charSpacing: 150, fill: "#FFFFFF" },
      { type: "text", text: "$174.00", left: 594, top: 694, width: 124, textAlign: "right", fontSize: 22, fontFamily: "Inter", fontWeight: "700", fill: "#FFFFFF" },
      { type: "text", text: "Thank you for your business!\nPayment is due within 14 days.", left: 60, top: 1000, width: 500, fontSize: 14, fontFamily: "Inter", fill: "#767C85", lineHeight: 1.6 }
    ]
  },
  {
    id: "business-card", name: "Business Card", category: "Business", tags: "contact card",
    width: 1050, height: 600, background: "#1F3D36",
    objects: [
      { type: "rect", left: 650, top: 0, width: 400, height: 600, fill: "#F7F3EC" },
      { type: "text", text: "Your Name", left: 70, top: 190, width: 540, fontSize: 76, fontFamily: "Instrument Serif", fill: "#F7F3EC" },
      { type: "text", text: "DESIGNER & CREATOR", left: 70, top: 290, width: 540, fontSize: 22, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#E8B48A" },
      { type: "icon", name: "mail", left: 690, top: 200, size: 34, color: "#1F3D36" },
      { type: "text", text: "you@yourname.com", left: 740, top: 203, width: 290, fontSize: 22, fontFamily: "Inter", fill: "#15171A" },
      { type: "icon", name: "phone", left: 690, top: 272, size: 34, color: "#1F3D36" },
      { type: "text", text: "+1 234 567 890", left: 740, top: 275, width: 290, fontSize: 22, fontFamily: "Inter", fill: "#15171A" },
      { type: "icon", name: "globe", left: 690, top: 344, size: 34, color: "#1F3D36" },
      { type: "text", text: "yourname.com", left: 740, top: 347, width: 290, fontSize: 22, fontFamily: "Inter", fill: "#15171A" }
    ]
  },
  {
    id: "price-list", name: "Price List", category: "Business", tags: "menu prices services",
    width: 794, height: 1123, background: "#F7F3EC",
    objects: [
      { type: "text", text: "Price List", left: 60, top: 80, width: 674, textAlign: "center", fontSize: 84, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "DIGITAL PRODUCTS · 2027", left: 60, top: 190, width: 674, textAlign: "center", fontSize: 16, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#9A5B2E" },
      ...priceRows(),
      { type: "text", text: "yourshop.com", left: 60, top: 1010, width: 674, textAlign: "center", fontSize: 18, fontFamily: "Inter", fill: "#4A4F57" }
    ]
  },
  {
    id: "logo", name: "Simple Logo", category: "Business", tags: "brand badge",
    width: 800, height: 800, background: "#FFFFFF",
    objects: [
      { type: "circle", left: 200, top: 110, radius: 200, fill: "#1F3D36" },
      { type: "text", text: "S", left: 200, top: 150, width: 400, textAlign: "center", fontSize: 280, fontFamily: "Instrument Serif", fill: "#F7F3EC" },
      { type: "text", text: "STUDIO NAME", left: 60, top: 570, width: 680, textAlign: "center", fontSize: 56, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#15171A" },
      { type: "text", text: "EST. 2027", left: 60, top: 655, width: 680, textAlign: "center", fontSize: 22, fontFamily: "Inter", charSpacing: 400, fill: "#767C85" }
    ]
  },
  {
    id: "email-header", name: "Email Header", category: "Business", tags: "newsletter banner",
    width: 1200, height: 400, background: { gradient: ["#1F3D36", "#2E4A7A"], dir: "horizontal" },
    objects: [
      { type: "text", text: "THE WEEKLY SHORTCUT", left: 80, top: 115, width: 800, fontSize: 26, fontFamily: "Inter", fontWeight: "700", charSpacing: 400, fill: "#8CC1AE" },
      { type: "text", text: "Tips, tools & new templates", left: 80, top: 160, width: 820, fontSize: 74, fontFamily: "Instrument Serif", fill: "#FFFFFF" },
      { type: "circle", left: 930, top: 80, radius: 120, fill: "#C8763C", opacity: 0.9 },
      { type: "icon", name: "mail", left: 990, top: 140, size: 120, color: "#FFFFFF" }
    ]
  },

  /* ===== Presentation ===== */
  {
    id: "slide-title", name: "Title Slide", category: "Presentation", tags: "slides deck cover",
    width: 1920, height: 1080, background: "#15171A",
    objects: [
      { type: "circle", left: 1280, top: 240, radius: 440, fill: "#1F3D36" },
      { type: "circle", left: 1560, top: 140, radius: 110, fill: "#C8763C" },
      { type: "text", text: "QUARTERLY STRATEGY", left: 140, top: 300, width: 1000, fontSize: 34, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#E8B48A" },
      { type: "text", text: "Your presentation title goes here", left: 140, top: 370, width: 1100, fontSize: 128, fontFamily: "Instrument Serif", fill: "#F7F3EC", lineHeight: 1 },
      { type: "text", text: "Presenter name  ·  Date", left: 140, top: 740, width: 900, fontSize: 36, fontFamily: "Inter", fill: "#A9AEB5" }
    ]
  },
  {
    id: "agenda-slide", name: "Agenda Slide", category: "Presentation", tags: "slides list",
    width: 1920, height: 1080, background: "#FAFAF7",
    objects: [
      { type: "rect", left: 0, top: 0, width: 640, height: 1080, fill: "#1F3D36" },
      { type: "text", text: "Agenda", left: 100, top: 430, width: 480, fontSize: 150, fontFamily: "Instrument Serif", fill: "#F7F3EC" },
      ...agendaRows()
    ]
  },
  {
    id: "stat-slide", name: "Big Number Slide", category: "Presentation", tags: "slides chart growth stats",
    width: 1920, height: 1080, background: "#15171A",
    objects: [
      { type: "text", text: "OUR GROWTH", left: 140, top: 200, width: 800, fontSize: 34, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#E8B48A" },
      { type: "text", text: "3×", left: 130, top: 230, width: 800, fontSize: 440, fontFamily: "Instrument Serif", fill: "#F7F3EC" },
      { type: "text", text: "more sales since launching our new templates", left: 140, top: 760, width: 820, fontSize: 52, fontFamily: "Inter", fill: "#A9AEB5", lineHeight: 1.25 },
      ...statBars()
    ]
  },
  {
    id: "photo-slide", name: "Photo + Text Slide", category: "Presentation", tags: "slides image",
    width: 1920, height: 1080, background: "#F7F3EC",
    objects: [
      { type: "photo", left: 1000, top: 0, width: 920, height: 1080 },
      { type: "text", text: "WHY IT WORKS", left: 140, top: 300, width: 760, fontSize: 32, fontFamily: "Inter", fontWeight: "700", charSpacing: 300, fill: "#C8763C" },
      { type: "text", text: "Make it once, sell it many times", left: 140, top: 360, width: 760, fontSize: 110, fontFamily: "Instrument Serif", fill: "#15171A", lineHeight: 1 },
      { type: "text", text: "Digital products have no shipping, no stock and no limit on how many you can sell.", left: 140, top: 680, width: 740, fontSize: 36, fontFamily: "Inter", fill: "#4A4F57", lineHeight: 1.45 }
    ]
  },

  /* ===== Cards & invites ===== */
  {
    id: "thank-you", name: "Thank-You Card", category: "Cards & invites", tags: "customer card",
    width: 1050, height: 1500, background: "#F7F0DA",
    objects: [
      { type: "rect", left: 50, top: 50, width: 950, height: 1400, fill: "transparent", stroke: "#7A6220", strokeWidth: 2 },
      { type: "star", left: 485, top: 360, size: 80, fill: "#C8763C" },
      { type: "text", text: "Thank you", left: 75, top: 500, width: 900, textAlign: "center", fontSize: 200, fontFamily: "Caveat", fontWeight: "700", fill: "#7A6220" },
      { type: "text", text: "for supporting my small business", left: 125, top: 770, width: 800, textAlign: "center", fontSize: 42, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "text", text: "— Your Name", left: 75, top: 1220, width: 900, textAlign: "center", fontSize: 56, fontFamily: "Caveat", fill: "#15171A" }
    ]
  },
  {
    id: "birthday-card", name: "Birthday Card", category: "Cards & invites", tags: "celebration party",
    width: 1050, height: 1500, background: "#F0DAD4",
    objects: [
      { type: "text", text: "🎈", left: 110, top: 140, width: 200, textAlign: "center", fontSize: 170, fontFamily: "Inter" },
      { type: "text", text: "🎉", left: 740, top: 190, width: 200, textAlign: "center", fontSize: 150, fontFamily: "Inter" },
      { type: "text", text: "Happy", left: 75, top: 450, width: 900, textAlign: "center", fontSize: 210, fontFamily: "Caveat", fontWeight: "700", fill: "#9C4A3A" },
      { type: "text", text: "BIRTHDAY", left: 75, top: 690, width: 900, textAlign: "center", fontSize: 160, fontFamily: "Bebas Neue", fill: "#15171A", charSpacing: 200 },
      { type: "text", text: "Wishing you a year full of good things", left: 125, top: 900, width: 800, textAlign: "center", fontSize: 42, fontFamily: "Inter", fill: "#4A4F57" },
      { type: "text", text: "🎂", left: 425, top: 1110, width: 200, textAlign: "center", fontSize: 180, fontFamily: "Inter" }
    ]
  },
  {
    id: "invitation", name: "Party Invitation", category: "Cards & invites", tags: "invite event wedding",
    width: 1050, height: 1500, background: "#F7F3EC",
    objects: [
      { type: "photo", left: 225, top: 130, width: 600, height: 650, frame: "arch" },
      { type: "text", text: "YOU'RE INVITED", left: 75, top: 850, width: 900, textAlign: "center", fontSize: 30, fontFamily: "Inter", fontWeight: "700", charSpacing: 400, fill: "#9A5B2E" },
      { type: "text", text: "Garden Party", left: 75, top: 900, width: 900, textAlign: "center", fontSize: 130, fontFamily: "Instrument Serif", fill: "#15171A" },
      { type: "text", text: "Saturday, June 14 · 4 PM\n123 Rose Lane", left: 75, top: 1100, width: 900, textAlign: "center", fontSize: 36, fontFamily: "Inter", fill: "#4A4F57", lineHeight: 1.5 },
      { type: "text", text: "RSVP by June 1", left: 75, top: 1300, width: 900, textAlign: "center", fontSize: 48, fontFamily: "Caveat", fontWeight: "700", fill: "#1F3D36" }
    ]
  }
];
