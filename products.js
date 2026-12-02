// =============================================================
//  YOUR PRODUCTS: this is the main file you edit.
//
//  Each product has:
//    title       Product name
//    category    One of the names in CATEGORIES below
//    price       Number, in dollars
//    description One or two sentences
//    includes    Short list of what's inside (2-3 items looks best)
//    format      What it works with
//    badge       Optional: "Bestseller" or "New" (or remove the line)
//    studioTemplate  Optional: a Studio template id (see studio-templates.js)
//                    to show a "Try a free version in Studio" link
//    buyUrl      Your Gumroad / Etsy / Shopify product link
// =============================================================

const SHOP = {
  currency: "$",
  bundle: {
    price: 99,                 // price of "The Complete Bundle"
    buyUrl: "#"                // link to the bundle checkout page
  }
};

// Category names, short descriptions, and the colors of their product covers.
const CATEGORIES = [
  { name: "Templates",    blurb: "Plug-and-play systems",       icon: "template", cover: "#DCE4EE", accent: "#2E4A7A", soft: "#E6ECF5" },
  { name: "Printables",   blurb: "Planners & worksheets",       icon: "printer",  cover: "#F1E4D6", accent: "#9A5B2E", soft: "#F6ECE1" },
  { name: "Guides",       blurb: "Step-by-step playbooks",      icon: "book",     cover: "#E3DDEE", accent: "#5B4A8A", soft: "#ECE8F4" },
  { name: "Presets",      blurb: "One-click photo edits",       icon: "sliders",  cover: "#F0DAD4", accent: "#9C4A3A", soft: "#F6E6E2" },
  { name: "Courses",      blurb: "Learn by doing, on video",    icon: "play",     cover: "#F2E8C9", accent: "#7A6220", soft: "#F7F0DA" },
  { name: "Spreadsheets", blurb: "Trackers & calculators",      icon: "grid",     cover: "#D9E7DF", accent: "#1F3D36", soft: "#E4ECE8" }
];

const PRODUCTS = [
  {
    title: "Small Business Budget Tracker",
    category: "Spreadsheets",
    price: 19,
    description: "Track income, expenses and profit month by month. Charts and totals update automatically.",
    includes: ["12-month dashboard with charts", "Expense categories & tax totals", "Video setup walkthrough"],
    format: "Google Sheets · Excel",
    badge: "Bestseller",
    buyUrl: "#"
  },
  {
    title: "Start Selling Online",
    category: "Guides",
    price: 12,
    description: "A 40-page playbook for launching your first digital product in a single weekend.",
    includes: ["Idea validation checklist", "Pricing & launch plan", "Email templates"],
    format: "PDF",
    badge: "Bestseller",
    buyUrl: "#"
  },
  {
    title: "Client Onboarding Kit",
    category: "Templates",
    price: 29,
    description: "Everything you need to welcome new clients professionally, from first email to kickoff.",
    includes: ["Welcome email & questionnaire", "Contract outline", "Project checklist"],
    format: "Notion · Google Docs",
    buyUrl: "#"
  },
  {
    title: "Digital Products 101",
    category: "Courses",
    price: 49,
    description: "Six focused video lessons that take you from idea to your first sale.",
    includes: ["6 video lessons (90 min)", "Workbook & templates", "Lifetime access"],
    format: "Watch online · any device",
    badge: "New",
    buyUrl: "#"
  },
  {
    title: "Weekly Planner Pack",
    category: "Printables",
    price: 9,
    description: "A clean, minimal planning system to organize your week and track your habits.",
    includes: ["12 printable pages", "A4 & US Letter sizes", "Fillable on tablets"],
    format: "PDF · GoodNotes",
    studioTemplate: "planner",
    buyUrl: "#"
  },
  {
    title: "Warm Film Presets",
    category: "Presets",
    price: 15,
    description: "Ten one-click presets for soft, warm, film-inspired photos with consistent color.",
    includes: ["10 presets", "Desktop & mobile versions", "Install guide"],
    format: "Lightroom",
    buyUrl: "#"
  },
  {
    title: "Content Calendar System",
    category: "Templates",
    price: 14,
    description: "Plan 90 days of social content with prompts, a posting schedule and results tracking.",
    includes: ["90-day planner", "100+ post prompts", "Analytics tracker"],
    format: "Notion · Google Sheets",
    buyUrl: "#"
  },
  {
    title: "Pricing Calculator",
    category: "Spreadsheets",
    price: 12,
    description: "Enter your costs and hours to find the exact price you need to reach your income goal.",
    includes: ["Hourly & project pricing", "Profit margin check", "Instructions tab"],
    format: "Google Sheets · Excel",
    buyUrl: "#"
  },
  {
    title: "Meal Planner & Grocery List",
    category: "Printables",
    price: 7,
    description: "A weekly meal planner with a matching grocery list to save time and money.",
    includes: ["Weekly planner", "Grocery checklist", "Recipe cards"],
    format: "PDF · GoodNotes",
    buyUrl: "#"
  }
];
