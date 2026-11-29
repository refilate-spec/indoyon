# indoyon
# Digital Finance Hub

A production-oriented, zero-backend **Digital Finance & Smart Banking Discovery Portal** engineered with semantic HTML5, scoped CSS3 (`#dfh-app` / `.dfh-*`), Tailwind CSS & DaisyUI CDNs, and modular Vanilla ES6+ JavaScript.

## Core Capabilities

- **Product Discovery Engine (`products.json`, `products.js`, `filters.js`)**: Live debounced search, category filters (`Instant UPI`, `Zero-Balance Accounts`, `Credit Cards`, `Credit Lines`, `Smart Savings`, `Digital Gold`), featured toggles, sorting, skeleton loaders, and empty states.
- **Financial Education Magazine (`articles.json`, `articles.js`)**: 8 structured guides with Table of Contents, comparison tables, callouts, accessible `<details>/<summary>` FAQs, reference sources, and previous/next navigation.
- **Permanent Content Share ID System (`share.js`, `router.js`)**:
  - Permanent IDs (e.g., `product-paytm-upi-001`, `article-upi-safety-001`, `offer-digital-savings-001`, `category-credit-cards`) never tied to array indices or timestamps.
  - Resolves both `?share=<id>` query links and `#/<type>/<id>` hash routes directly to the target detail view.
  - Keeps Content Share IDs strictly separate from Affiliate Tracking IDs (`?ref=...`).
- **Side-by-Side Comparison (`comparison.js`)**: Compare up to 3 financial products with LocalStorage persistence and shareable comparison URLs (`#/compare?ids=...`).
- **Daily Offers & Spotlight Modal (`offers.json`, `offers.js`)**: Timezone-aware date window validation, once-per-day display logic, "Don't show again today" persistence, Escape/backdrop closing, and scroll locking.
- **Dual Deployment Support**: Standard modular deployment (`index.html` + JSON files) for GitHub Pages / Cloudflare Pages, plus a self-contained single-file `blogger-embed.html` for Blogger pages/posts.

## Static Metadata Limitation Note

Because static hosting (GitHub Pages and Blogger) delivers static HTML before client-side JavaScript executes, social media link crawlers (such as WhatsApp, Facebook, X, or LinkedIn scrapers) read the static Open Graph tags present in the initial HTML document rather than dynamically mutated DOM meta tags. For crawler-specific per-item link previews, generate static redirect/landing HTML pages per Share ID during build or use edge workers.

## Security & Privacy Architecture

- Never collects sensitive personal or financial credentials (Aadhaar, PAN, OTP, PIN, passwords, or bank account credentials).
- Renders all JSON fields using safe DOM APIs (`document.createElement` and `textContent`) to prevent XSS.
- Validates external URLs to allow only `http:` and `https:` protocols and enforces `rel="noopener noreferrer"`.
