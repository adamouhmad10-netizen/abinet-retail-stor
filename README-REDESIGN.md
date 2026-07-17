# Temima Cabinets — Redesign Notes

High-fidelity, responsive front-end prototype of the redesigned store.
This workspace is a static export (not the live WordPress install), so the
redesign is built as clean HTML/CSS/JS on the existing stack — every screen,
interaction and state is production-intent and maps 1:1 onto the WooCommerce
build (see “Porting to WordPress” below).

## Run it

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

## Pages

| Template        | File            | Notes |
|-----------------|-----------------|-------|
| Home            | `index.html`    | “Living Kitchen” hero + 10 sections |
| Product category| `shop.html`     | Filters, sort, chips, quick view, grid/list, empty & loading states |
| Product detail  | `product.html?p=<id>` | Gallery + zoom, width variations, accordions, related/recently viewed, sticky mobile ATC |
| Get a Free Quote| `quote.html`    | 5-step form, validation, draft persistence, uploads, honeypot |
| Cart            | `cart.html`     | Qty, remove, save-for-later, coupon `TEMIMA10`, shipping estimate, cross-sells |
| Checkout        | `checkout.html` | Distraction-free guest checkout, inline validation, order confirmation |

The original scraped homepage is preserved at `legacy/index-original.html`.
The scraped FAQ page (`pages/page.html`) is linked as-is.

## Architecture

- `styles/theme.css` — the whole design system: tokens (colors, type scale,
  spacing, motion), components, and per-page styles. Change brand colors and
  fonts in the `:root` block only.
- `scripts/catalog.js` — the product data layer. **In WordPress this is
  replaced by WooCommerce product data**; the shape mirrors variable products
  (widths = variations). Prices/shipping/coupons live here.
- `scripts/site.js` — shared runtime: header/footer components (edit nav and
  footer content here, one place for all pages), cart store (localStorage
  stand-in for the Woo session), quick view, accordions, toasts, reveals.
- `scripts/home.js` — hero engine: canvas cover-sizing, intro timeline,
  cursor parallax, cabinet hotspots, style transformation, before/after
  slider, material explorer.
- `scripts/shop.js`, `product.js`, `quote.js`, `cart-page.js`, `checkout.js`
  — per-page logic.

## The Living Kitchen hero

- The photo canvas keeps the master photo’s 16:9 ratio and covers the
  viewport, so hotspots anchored in `%` stay locked to the photographed
  cabinets at every size.
- **Hotspots** (`index.html`): the door/drawer boxes are `--hx/--hy/--hw/--hh`
  percentages of the photo. The moving faces are live crops of the photo —
  no extra image assets.
- **Style transformation** (`scripts/home.js` → `LOOKS`): Natural Oak and
  Statement Black are placeholder derivations of the master photo via CSS
  filters. To use dedicated photography later, shoot the same camera angle,
  drop files in `images/`, set them as `background-image` on
  `.hero__look--oak` / `--black` in `index.html` and delete the `filter`
  rules in `theme.css` (§11) — the crossfade architecture stays unchanged.
- Reduced motion: intro, parallax and animations are disabled via
  `prefers-reduced-motion`; content appears immediately.

## Assets that may still be supplied

1. Oak / black hero photography (same camera angle) — see above.
2. Per-SKU lifestyle photos for product galleries (currently shared
   lifestyle shots fill slots 2–4).
3. True “before” photos for the Before/After slider (currently a filtered
   derivation of the hero photo, labeled placeholder).
4. Style-finder photography per style (currently crops of the hero photo).

## Porting to WordPress / WooCommerce

- Keep all product data, URLs and SEO structure — templates here consume a
  catalog object, so wire `TC.PRODUCTS` to `wp-json/wc/store/v1/products`
  or render server-side with the same class names.
- Cart/checkout logic (`TC.cart`, `TC.totals`) is a UX stand-in: WooCommerce
  owns totals, tax, shipping, coupons and gateways in production.
- Quote form: set `QUOTE_ENDPOINT` in `scripts/quote.js` to the existing
  Elementor form action / CRM webhook. Honeypot field is `company_website`.
- Use a child theme; enqueue `theme.css` + scripts; don’t edit plugin/core.
- Fonts are local (`images/robotoslab-*.woff2`, `images/montserrat-*.woff2`)
  — no external font requests. Keep the two preloads.

## Performance notes

- Only the hero JPG (159 KB) + two woff2 fonts are preloaded; everything
  below the fold is `loading="lazy"` with explicit width/height (no CLS).
- Product images use the pre-rendered WebP renditions with `srcset`.
- No frameworks, no jQuery, no 3D engine: ~35 KB total custom JS, one CSS file.
