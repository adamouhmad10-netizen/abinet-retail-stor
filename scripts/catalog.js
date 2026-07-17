/* =========================================================================
   Temima Cabinets — Product Catalog (prototype data layer)
   -------------------------------------------------------------------------
   In the WordPress build this file is replaced by WooCommerce product data
   (wp-json/wc/store/v1/products). The shape below mirrors a WooCommerce
   variable product: one product per door style, widths as variations.
   Images reference the real product photography already in /images, which
   ships in 100/150/300/600/768/1024 px renditions.
   ========================================================================= */

window.TC = window.TC || {};

TC.SHIPPING = { freeThreshold: 1999, flatRate: 149 };
TC.COUPONS = { TEMIMA10: { type: 'percent', amount: 10, label: '10% off the entire store' } };
TC.LEAD_TIME = 'Ships in 3–5 business days';

TC.CATEGORY = {
  slug: 'white-shaker-cabinets',
  name: 'White Shaker Cabinets',
  intro: 'Our signature White Shaker collection — solid wood doors, dovetailed plywood boxes and soft-close hardware on every cabinet. Ready to assemble, CARB2-certified, and priced 40–60% below retail showrooms.'
};

/* img: basename in /images — renditions exist as `${img}-600x600.webp` etc. */
TC.PRODUCTS = [
  {
    id: 'base-door-drawer',
    name: 'Single Door & Drawer Base Cabinet',
    type: 'base',
    img: 'cupboards-2',
    badge: 'Bestseller',
    rating: 4.9, reviews: 214,
    blurb: 'The workhorse of every kitchen — full-depth adjustable shelf, dovetailed soft-close drawer.',
    widths: [
      { sku: 'B12', label: '12" W', price: 169 },
      { sku: 'B15', label: '15" W', price: 185 },
      { sku: 'B18', label: '18" W', price: 199 },
      { sku: 'B21', label: '21" W', price: 215 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['Soft-close hinges & drawer glides', '5/8" dovetailed solid wood drawer box', 'Full-depth adjustable shelf', '1/2" plywood box construction']
  },
  {
    id: 'base-three-drawer',
    name: 'Three Drawer Base Cabinet',
    type: 'base',
    img: 'DrawersResized1',
    badge: 'Bestseller',
    rating: 4.8, reviews: 146,
    blurb: 'Deep, dovetailed drawer storage for pots, pans and everything in between.',
    widths: [
      { sku: 'DB12', label: '12" W', price: 259 },
      { sku: 'DB15', label: '15" W', price: 279 },
      { sku: 'DB18', label: '18" W', price: 299 },
      { sku: 'DB24', label: '24" W', price: 339 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['Three full-extension drawers', 'Undermount soft-close glides', 'Dovetailed solid wood drawer boxes', '75 lb dynamic load rating per drawer']
  },
  {
    id: 'base-sink',
    name: 'Sink Base Cabinet',
    type: 'base',
    img: 'cupboards-3',
    rating: 4.9, reviews: 98,
    blurb: 'A reinforced open interior built to carry farmhouse and undermount sinks.',
    widths: [
      { sku: 'SB24', label: '24" W', price: 219 },
      { sku: 'SB30', label: '30" W', price: 239 },
      { sku: 'SB36', label: '36" W', price: 259 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['False drawer front included', 'Reinforced sink rails', 'Moisture-resistant interior finish', 'Soft-close doors']
  },
  {
    id: 'base-spice-pullout',
    name: 'Spice Pull-Out Base Cabinet',
    type: 'specialty',
    img: 'cupboards-1',
    rating: 4.7, reviews: 41,
    blurb: 'A slim full-height pull-out that turns dead space into organized storage.',
    widths: [
      { sku: 'SP09', label: '9" W', price: 229 },
      { sku: 'SP12', label: '12" W', price: 249 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['Full-extension pull-out rack', 'Chrome storage baskets', 'Soft-close slide system', 'Ideal beside ranges and cooktops']
  },
  {
    id: 'base-tray-divider',
    name: 'Tray Divider Base Cabinet',
    type: 'specialty',
    img: 'cupboards-9',
    rating: 4.8, reviews: 33,
    blurb: 'Vertical dividers keep sheet pans, cutting boards and platters upright and within reach.',
    widths: [
      { sku: 'TD09', label: '9" W', price: 189 },
      { sku: 'TD12', label: '12" W', price: 205 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['Two vertical tray dividers', 'Full-height shaker door', 'Soft-close hinges', 'Perfect flanking a range']
  },
  {
    id: 'base-corner-sink',
    name: 'Diagonal Corner Sink Base',
    type: 'specialty',
    img: 'Untitled-1-1',
    rating: 4.6, reviews: 27,
    blurb: 'Turns a hard corner into a functional sink or prep station.',
    widths: [
      { sku: 'DCSB36', label: '36" W', price: 389 }
    ],
    dims: { d: '24"', h: '34.5"' },
    features: ['Diagonal front for corner installs', 'Reinforced sink platform', 'Soft-close door and drawer', 'Maximizes corner real estate']
  },
  {
    id: 'wall-single-door',
    name: 'Single Door Wall Cabinet',
    type: 'wall',
    img: 'cupboards-6-1',
    badge: 'Bestseller',
    rating: 4.9, reviews: 187,
    blurb: 'Clean single-door uppers with two adjustable shelves and concealed soft-close hinges.',
    widths: [
      { sku: 'W1230', label: '12" × 30"', price: 129 },
      { sku: 'W1530', label: '15" × 30"', price: 145 },
      { sku: 'W1830', label: '18" × 30"', price: 159 },
      { sku: 'W2130', label: '21" × 30"', price: 175 }
    ],
    dims: { d: '12"', h: '30"' },
    features: ['Two adjustable shelves', 'Concealed soft-close hinges', 'Reversible door swing', 'Hanging rail installed']
  },
  {
    id: 'wall-tall-door',
    name: 'Tall Single Door Wall Cabinet',
    type: 'wall',
    img: 'Cabinet-Base-Resized-6',
    rating: 4.8, reviews: 64,
    blurb: '42" uppers that run to the ceiling for a built-in, architectural look.',
    widths: [
      { sku: 'W0942', label: '9" × 42"', price: 139 },
      { sku: 'W1242', label: '12" × 42"', price: 155 },
      { sku: 'W1542', label: '15" × 42"', price: 172 }
    ],
    dims: { d: '12"', h: '42"' },
    features: ['Three adjustable shelves', 'Ceiling-height proportions', 'Concealed soft-close hinges', 'Pairs with crown molding']
  },
  {
    id: 'wall-open-shelf',
    name: 'Open Shelf Wall Cabinet',
    type: 'wall',
    img: 'Cabinet-Base-Resized-7',
    rating: 4.7, reviews: 52,
    blurb: 'Framed open shelving for glassware, cookbooks and everyday styling.',
    widths: [
      { sku: 'WOS09', label: '9" × 42"', price: 119 },
      { sku: 'WOS12', label: '12" × 42"', price: 135 }
    ],
    dims: { d: '12"', h: '42"' },
    features: ['Two fixed display shelves', 'Finished interior on all sides', 'Framed shaker profile', 'Great for breaking up long runs']
  },
  {
    id: 'wall-end-shelf',
    name: 'Open End Shelf Unit',
    type: 'wall',
    img: 'cupboards-5',
    rating: 4.8, reviews: 39,
    blurb: 'A finished open end that softens the last cabinet in a run.',
    widths: [
      { sku: 'ES0642', label: '6" × 42"', price: 149 },
      { sku: 'ES1242', label: '12" × 42"', price: 179 }
    ],
    dims: { d: '12"', h: '42"' },
    features: ['Three open display shelves', 'Finished on all visible sides', 'Rounded front edge option', 'Anchors the end of a cabinet run']
  },
  {
    id: 'tall-pantry',
    name: 'Utility Pantry Cabinet',
    type: 'tall',
    img: 'Cabinet-Base-Resized-15',
    badge: 'Premium',
    rating: 5.0, reviews: 71,
    blurb: 'Floor-to-ceiling storage with four adjustable shelves behind full-height shaker doors.',
    widths: [
      { sku: 'PC1884', label: '18" × 84"', price: 689 },
      { sku: 'PC2484', label: '24" × 84"', price: 779 },
      { sku: 'PC2490', label: '24" × 90"', price: 829 }
    ],
    dims: { d: '24"', h: '84–90"' },
    features: ['Four adjustable + one fixed shelf', 'Two-piece door design', 'Soft-close hinges throughout', 'Converts to oven or fridge surround']
  }
];

TC.TYPES = [
  { key: 'base', label: 'Base Cabinets' },
  { key: 'wall', label: 'Wall Cabinets' },
  { key: 'tall', label: 'Tall & Pantry' },
  { key: 'specialty', label: 'Specialty & Storage' }
];

/* ---------- helpers ---------- */

TC.product = function (id) {
  return TC.PRODUCTS.find(function (p) { return p.id === id; }) || null;
};

TC.minPrice = function (p) {
  return Math.min.apply(null, p.widths.map(function (w) { return w.price; }));
};

TC.money = function (n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
};

/* Responsive image helpers for the pre-rendered WordPress renditions */
TC.imgSrc = function (base, size) {
  return 'images/' + base + '-' + size + 'x' + size + '.webp';
};

TC.imgSet = function (base) {
  return [300, 600, 768, 1024].map(function (s) {
    return TC.imgSrc(base, s) + ' ' + s + 'w';
  }).join(', ');
};
