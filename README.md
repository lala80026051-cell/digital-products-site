# Shortcut Shop – digital products website

A simple website for selling digital products (templates, printables, guides, presets, courses, spreadsheets).

## View it on your computer
Open PowerShell in this folder and run:

```
node server.js
```

Then open http://localhost:3000 in your browser. Press `Ctrl + C` in PowerShell to stop it.

## What to edit
| File | What's in it |
|---|---|
| `products.js` | Your products: names, prices, descriptions and **buy links** (Gumroad, Etsy or Shopify) |
| `index.html` | The page text: headline, About story, FAQ, footer links |
| `styles.css` | Colors and fonts. Change the values at the top (`--accent` is the main color) |
| `script.js` | Builds the product cards and filters. You usually don't need to touch it |

## Studio (free design editor)
Open http://localhost:3000/studio.html. Visitors can start from a template or a blank size, add text, shapes and their own photos, then download as PNG, JPG or PDF. Designs save automatically in the visitor's own browser. Nothing is sent to a server.

| File | What's in it |
|---|---|
| `studio-templates.js` | Page sizes, categories and the 29 templates. Copy a template block to make a new one |
| `studio-library.js` | Icons, stickers and gradient backgrounds |
| `studio.html` / `studio.css` / `studio.js` | The editor itself |

Studio features: multi-page designs, template search and categories, shapes, icons, stickers, photo frames, uploads (drag & drop or paste), crop, photo filters, text effects, layers panel, snap guides, align tools, group/ungroup, copy/paste, right-click menu, undo/redo, autosave, and downloads as PNG, JPG, PDF (all pages) or a ZIP of images.

To link a product to a Studio template, add `studioTemplate: "planner"` (any template id) to that product in `products.js`.

## Before you go live
1. Change the shop name "Shortcut Shop" in `index.html` (header, footer, page title) and the letter in `favicon.svg`.
2. Replace every `buyUrl: "#"` in `products.js` with your real product links, and set the bundle price and link in `SHOP`.
3. Write your own About story, add your photo and fill in "Years of experience".
4. **Replace the sample reviews** with real reviews from real customers, or delete that section. Never publish made-up reviews.
5. Replace `hello@example.com` with your email, and link real Terms, Privacy and License pages.
6. Connect the email sign-up form to a newsletter service (Mailchimp, Kit, Beehiiv, etc.).
7. Publish the folder for free with GitHub Pages, Netlify or Cloudflare Pages.
