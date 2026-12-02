import {
  AdminSettings,
  CartItem,
  Order,
  PartnerAccount,
  Product,
  ProductCategory,
  UserProfile,
} from '../types';

export const HERO_BANNER_IMAGE =
  '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg';

export const CATEGORY_FALLBACK_IMAGES: Record<
  Exclude<ProductCategory, 'All'>,
  string
> = {
  Kurti: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Women: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Fashion: '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  'Night Wear': '/src/assets/images/product_kurti_ethnic_1796194895382.jpg',
  Footwear: '/src/assets/images/product_sneakers_footwear_1796194896830.jpg',
  Electronics: '/src/assets/images/product_bluetooth_speaker_1796194895611.jpg',
  Jeans: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Men: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Shirt: '/src/assets/images/product_denim_jeans_1796194895283.jpg',
  Kids: '/src/assets/images/product_kids_jacket_1796194897812.jpg',
  Winter: '/src/assets/images/product_kids_jacket_1796194897812.jpg',
  Artificial: '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  'Home & Kitchen': '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  'Daily Essentials': '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
  Beauty: '/src/assets/images/hero_homeshop_showcase_1796194894488.jpg',
};

function makeStudioDetailSvg(label: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8f6f2"/><stop offset="100%" stop-color="#edeae4"/></linearGradient></defs><rect width="800" height="600" fill="url(#bg)"/><rect x="64" y="64" width="672" height="472" rx="24" fill="#ffffff" stroke="#e2ddd4" stroke-width="2"/><circle cx="400" cy="260" r="88" fill="${accent}" fill-opacity="0.12"/><path d="M360 260h80M400 220v80" stroke="${accent}" stroke-width="4" stroke-linecap="round"/><text x="400" y="395" text-anchor="middle" font-family="system-ui, sans-serif" font-size="24" font-weight="700" fill="#111827">${label}</text><text x="400" y="432" text-anchor="middle" font-family="system-ui, sans-serif" font-size="16" fill="#64748b">HomeShop Verified Quality View</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function ensureFourProductImages(
  primaryUrl: string,
  imagesList: string[] = [],
  fallbackUrl: string = HERO_BANNER_IMAGE
): string[] {
  const cleanPrimary =
    primaryUrl && primaryUrl.trim() ? primaryUrl.trim() : fallbackUrl;
  const deduped: string[] = [];
  const pushUnique = (u?: string) => {
    if (!u || !u.trim()) return;
    const trimmed = u.trim();
    if (!deduped.includes(trimmed)) {
      deduped.push(trimmed);
    }
  };

  pushUnique(cleanPrimary);
  for (const img of imagesList) {
    pushUnique(img);
  }

  const studioLabels = [
    { label: 'Front & Stitch Inspection', accent: '#ea580c' },
    { label: 'Material & Finish Closeup', accent: '#0f766e' },
    { label: 'Packaging & Dispatch Ready', accent: '#1d4ed8' },
  ];

  let idx = 0;
  while (deduped.length < 4 && idx < studioLabels.length) {
    const card = studioLabels[idx];
    pushUnique(makeStudioDetailSvg(card.label, card.accent));
    idx++;
  }

  return deduped.slice(0, 6);
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'hs-kurti-01',
    title: 'Sage & Ivory Chikankari Cotton Kurti',
    category: 'Kurti',
    image_url: CATEGORY_FALLBACK_IMAGES.Kurti,
    images: ensureFourProductImages(CATEGORY_FALLBACK_IMAGES.Kurti),
    sizes: ['Small', 'Medium', 'XL', 'XXL', 'XXXL'],
    colors: ['Sage Green', 'Ivory Cream'],
    prose:
      'Breathable handloom-feel cotton kurti detailed with floral neckline embroidery and side slits for effortless everyday comfort.',
    description:
      'Breathable handloom-feel cotton kurti detailed with floral neckline embroidery and side slits for effortless everyday comfort.',
    supplier_base_price: 540,
    product_link: 'https://www.meesho.com/sage-chikankari-kurti/p/hs01',
    stock_quantity: 42,
    rating: 4.7,
    reviews_count: 184,
    created_at: '2026-11-18T10:00:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
  {
    id: 'hs-shoes-02',
    title: 'PaceRun Slate & Cloud Athletic Sneakers',
    category: 'Footwear',
    image_url: CATEGORY_FALLBACK_IMAGES.Footwear,
    images: ensureFourProductImages(CATEGORY_FALLBACK_IMAGES.Footwear),
    sizes: ['6', '7', '8', '9', '10'],
    colors: ['Slate Blue', 'Cloud White'],
    prose:
      'Lightweight breathable knit upper paired with responsive EVA cushioning and high-traction rubber outsoles for daily miles.',
    description:
      'Lightweight breathable knit upper paired with responsive EVA cushioning and high-traction rubber outsoles for daily miles.',
    supplier_base_price: 920,
    product_link: 'https://www.flipkart.com/pacerun-athletic-sneakers/p/hs02',
    stock_quantity: 28,
    rating: 4.8,
    reviews_count: 239,
    created_at: '2026-11-19T12:30:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
  {
    id: 'hs-speaker-03',
    title: 'Sonus Pulse 360° Portable Bluetooth Speaker',
    category: 'Electronics',
    image_url: CATEGORY_FALLBACK_IMAGES.Electronics,
    images: ensureFourProductImages(CATEGORY_FALLBACK_IMAGES.Electronics),
    sizes: [],
    colors: [],
    prose:
      'Compact acoustic mesh wireless speaker featuring 14-hour USB-C playback, crisp vocal tuning, and IPX5 splash protection.',
    description:
      'Compact acoustic mesh wireless speaker featuring 14-hour USB-C playback, crisp vocal tuning, and IPX5 splash protection.',
    supplier_base_price: 1180,
    product_link: 'https://www.amazon.in/dp/B0SONUS360',
    stock_quantity: 35,
    rating: 4.6,
    reviews_count: 312,
    created_at: '2026-11-20T09:15:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
  {
    id: 'hs-jeans-04',
    title: 'Raw Indigo Selvedge Slim-Fit Denim Jeans',
    category: 'Jeans',
    image_url: CATEGORY_FALLBACK_IMAGES.Jeans,
    images: ensureFourProductImages(CATEGORY_FALLBACK_IMAGES.Jeans),
    sizes: ['Small', 'Medium', 'XL', 'XXL'],
    colors: ['Deep Indigo', 'Washed Charcoal'],
    prose:
      'Mid-weight 12oz stretch selvedge denim crafted with reinforced copper rivets and a clean tapered leg silhouette.',
    description:
      'Mid-weight 12oz stretch selvedge denim crafted with reinforced copper rivets and a clean tapered leg silhouette.',
    supplier_base_price: 780,
    product_link: 'https://www.myntra.com/jeans/selvedge-slim/hs04/buy',
    stock_quantity: 50,
    rating: 4.5,
    reviews_count: 147,
    created_at: '2026-11-21T14:40:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
  {
    id: 'hs-kids-05',
    title: 'Ochre & Navy Sherpa-Lined Kids Winter Puffer',
    category: 'Kids',
    image_url: CATEGORY_FALLBACK_IMAGES.Kids,
    images: ensureFourProductImages(CATEGORY_FALLBACK_IMAGES.Kids),
    sizes: ['Child', 'Small', 'Medium'],
    colors: ['Ochre Navy'],
    prose:
      'Windproof quilted winter parka with plush fleece hood lining, snap-flap pockets, and smooth storm zipper.',
    description:
      'Windproof quilted winter parka with plush fleece hood lining, snap-flap pockets, and smooth storm zipper.',
    supplier_base_price: 690,
    product_link: 'https://www.firstcry.com/kids-winter-puffer/hs05',
    stock_quantity: 22,
    rating: 4.9,
    reviews_count: 96,
    created_at: '2026-11-22T08:00:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
  {
    id: 'hs-charger-06',
    title: 'VoltEdge 65W Dual USB-C GaN Fast Charger',
    category: 'Electronics',
    image_url: HERO_BANNER_IMAGE,
    images: ensureFourProductImages(HERO_BANNER_IMAGE),
    sizes: [],
    colors: ['Matte Black', 'Arctic White'],
    prose:
      'Ultra-compact gallium nitride wall adapter delivering simultaneous 65W laptop and smartphone fast charging.',
    description:
      'Ultra-compact gallium nitride wall adapter delivering simultaneous 65W laptop and smartphone fast charging.',
    supplier_base_price: 840,
    product_link: 'https://www.croma.com/voltedge-65w-gan/p/hs06',
    stock_quantity: 60,
    rating: 4.7,
    reviews_count: 205,
    created_at: '2026-11-23T11:20:00Z',
    seller_id: 'admin',
    seller_role: 'admin',
    seller_name: 'HomeShop Direct',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Aarav Sharma',
  mobile: '9876543210',
  email: 'aarav.sharma@example.com',
  avatarUrl: '',
  addresses: [
    {
      id: 'addr-default-1',
      label: 'Home',
      fullName: 'Aarav Sharma',
      mobile: '9876543210',
      street: '42, Green Park Residency, Sector 14',
      landmark: 'Near Metro Gate 2',
      city: 'Gurugram',
      state: 'Haryana',
      pincode: '122001',
      isDefault: true,
    },
  ],
  bankAccount: null,
  upi: null,
};

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  resellerId: 'HS-RESELLER-101',
  resellerStoreName: 'HomeShop Direct',
  markupPercent: 28,
  settlementUpi: {
    upiId: 'homeshop.payout@okaxis',
    verified: true,
    linkedAt: '2026-11-15T10:00:00Z',
  },
  settlementBank: null,
  lastSyncedAt: null,
  knownOrderIds: [],
};

export const RETURN_POLICY_EXTRA_DISCOUNT_PERCENT = 5;

export function getListingPrice(
  supplierBasePrice: number,
  markupPercent: number
): number {
  const safeBase = Math.max(1, Number(supplierBasePrice) || 1);
  const safeMarkup = Math.max(0, Number(markupPercent) || 0);
  return Math.round(safeBase * (1 + safeMarkup / 100));
}

export function getAppDiscountPercent(productId: string): number {
  let hash = 0;
  for (let i = 0; i < productId.length; i++) {
    hash = (hash * 31 + productId.charCodeAt(i)) % 1000;
  }
  return 6 + (hash % 7); // 6% to 12% app discount
}

export function getFinalUnitPrice(
  supplierBasePrice: number,
  markupPercent: number,
  productId: string
): number {
  const listing = getListingPrice(supplierBasePrice, markupPercent);
  const disc = getAppDiscountPercent(productId);
  return Math.max(
    Math.round(supplierBasePrice * 1.04),
    Math.round(listing * (1 - disc / 100))
  );
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount || 0));
}

const KEYS = {
  PRODUCTS: 'homeshop_products_v3',
  CART: 'homeshop_cart_v3',
  WISHLIST: 'homeshop_wishlist_v3',
  ORDERS: 'homeshop_orders_v3',
  PROFILE: 'homeshop_profile_v3',
  ADMIN: 'homeshop_admin_v3',
  PARTNERS: 'homeshop_partners_v3',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const storage = {
  getProducts: (): Product[] => safeRead(KEYS.PRODUCTS, INITIAL_PRODUCTS),
  setProducts: (products: Product[]) => safeWrite(KEYS.PRODUCTS, products),

  getCart: (): CartItem[] => safeRead(KEYS.CART, []),
  setCart: (cart: CartItem[]) => safeWrite(KEYS.CART, cart),

  getWishlist: (): string[] => safeRead(KEYS.WISHLIST, []),
  setWishlist: (ids: string[]) => safeWrite(KEYS.WISHLIST, ids),

  getOrders: (): Order[] => safeRead(KEYS.ORDERS, []),
  setOrders: (orders: Order[]) => safeWrite(KEYS.ORDERS, orders),

  getProfile: (): UserProfile => safeRead(KEYS.PROFILE, DEFAULT_PROFILE),
  setProfile: (profile: UserProfile) => safeWrite(KEYS.PROFILE, profile),

  getAdminSettings: (): AdminSettings =>
    safeRead(KEYS.ADMIN, DEFAULT_ADMIN_SETTINGS),
  setAdminSettings: (settings: AdminSettings) =>
    safeWrite(KEYS.ADMIN, settings),

  getPartners: (): PartnerAccount[] => safeRead(KEYS.PARTNERS, []),
  setPartners: (partners: PartnerAccount[]) => safeWrite(KEYS.PARTNERS, partners),
};
