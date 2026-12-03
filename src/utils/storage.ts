import {
  ADMIN_EMAIL,
  Order,
  Product,
  ProductCategory,
  StockInventory,
  UserProfile,
} from '../types/store';

export const STORAGE_KEYS = {
  USER: 'redeem_hub_lk_v1_user',
  PRODUCTS: 'redeem_hub_lk_v1_products',
  ORDERS: 'redeem_hub_lk_v1_orders',
  STOCK: 'redeem_hub_lk_v1_stock',
  RECENT_ACCOUNTS: 'redeem_hub_lk_v1_recent_accounts',
} as const;

export const HERO_IMAGE_PATH = '/src/assets/images/hero_gaming_hub_1796298718611.jpg';
export const FREEFIRE_CARD_IMAGE = '/src/assets/images/freefire_diamonds_card_1796298719953.jpg';
export const GOOGLEPLAY_CARD_IMAGE = '/src/assets/images/google_play_card_1796298719646.jpg';

export const INITIAL_PRODUCTS: Product[] = [
  // Tab 1: Garena Free Fire Redeem Codes / Vouchers
  {
    id: 'ff-100',
    category: 'freefire',
    title: '100 Diamonds Voucher',
    subtitle: 'Official Garena PIN · Direct UID or Redeem Portal',
    priceLkr: 320,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: '100 Diamonds',
  },
  {
    id: 'ff-310',
    category: 'freefire',
    title: '310 Diamonds Voucher',
    subtitle: 'Official Garena PIN · Instant Digital Delivery',
    priceLkr: 950,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: '310 Diamonds',
  },
  {
    id: 'ff-520',
    category: 'freefire',
    title: '520 Diamonds Voucher',
    subtitle: 'Official Garena PIN · Popular Top-Up Tier',
    priceLkr: 1550,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: '520 Diamonds',
  },
  {
    id: 'ff-1060',
    category: 'freefire',
    title: '1060 Diamonds Voucher',
    subtitle: 'Official Garena PIN · High-Value Bundle',
    priceLkr: 3100,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: '1060 Diamonds',
  },
  {
    id: 'ff-weekly',
    category: 'freefire',
    title: 'Weekly Membership Code',
    subtitle: '7-Day Diamond Pass & Daily Rewards',
    priceLkr: 580,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: 'Weekly Pass',
  },
  {
    id: 'ff-monthly',
    category: 'freefire',
    title: 'Monthly Membership Code',
    subtitle: '30-Day VIP Pass & Bonus Diamonds',
    priceLkr: 2850,
    defaultRegion: 'Global',
    imageUrl: FREEFIRE_CARD_IMAGE,
    denominationLabel: 'Monthly Pass',
  },

  // Tab 2: Google Play Store Gift Cards (With Region Selector: US / Singapore)
  {
    id: 'gp-5',
    category: 'googleplay',
    title: '$5 Google Play Code',
    subtitle: 'Digital Gift Code · US / Singapore Account',
    priceLkr: 1650,
    defaultRegion: 'US',
    imageUrl: GOOGLEPLAY_CARD_IMAGE,
    denominationLabel: '$5 USD / SGD',
  },
  {
    id: 'gp-10',
    category: 'googleplay',
    title: '$10 Google Play Code',
    subtitle: 'Digital Gift Code · Apps, Games & In-App Credits',
    priceLkr: 3250,
    defaultRegion: 'US',
    imageUrl: GOOGLEPLAY_CARD_IMAGE,
    denominationLabel: '$10 USD / SGD',
  },
  {
    id: 'gp-15',
    category: 'googleplay',
    title: '$15 Google Play Code',
    subtitle: 'Digital Gift Code · Instant Email & Portal Delivery',
    priceLkr: 4850,
    defaultRegion: 'US',
    imageUrl: GOOGLEPLAY_CARD_IMAGE,
    denominationLabel: '$15 USD / SGD',
  },
  {
    id: 'gp-25',
    category: 'googleplay',
    title: '$25 Google Play Code',
    subtitle: 'Digital Gift Code · Verified Store Balance',
    priceLkr: 7950,
    defaultRegion: 'US',
    imageUrl: GOOGLEPLAY_CARD_IMAGE,
    denominationLabel: '$25 USD / SGD',
  },
  {
    id: 'gp-50',
    category: 'googleplay',
    title: '$50 Google Play Code',
    subtitle: 'Digital Gift Code · Maximum Store Credit',
    priceLkr: 15800,
    defaultRegion: 'US',
    imageUrl: GOOGLEPLAY_CARD_IMAGE,
    denominationLabel: '$50 USD / SGD',
  },
];

export const INITIAL_STOCK: StockInventory = {
  'ff-100': ['FFLK-100D-8842-91XK', 'FFLK-100D-3319-74MP', 'FFLK-100D-5590-22ZT'],
  'ff-310': ['FFLK-310D-4912-66QA', 'FFLK-310D-7720-18NR'],
  'ff-520': ['FFLK-520D-9034-51BW', 'FFLK-520D-6182-39CV'],
  'ff-1060': ['FFLK-1060-2477-80DL'],
  'ff-weekly': ['FFWK-7DAY-6401-95HS', 'FFWK-7DAY-1923-44KP'],
  'ff-monthly': ['FFMO-30DY-8155-30VX'],
  'gp-5': ['GPLAY-5USD-94K2-M7PL-88QX', 'GPLAY-5USD-31R8-T4NV-62WZ'],
  'gp-10': ['GPLAY-10US-77B4-J2YM-51DF', 'GPLAY-10US-60C9-P8LK-19TR'],
  'gp-15': ['GPLAY-15US-48N1-X6QW-73BV'],
  'gp-25': ['GPLAY-25US-82F5-Z9HG-40MC'],
  'gp-50': ['GPLAY-50US-16D3-W5KP-94JS'],
};

export const INITIAL_SEED_ORDERS: Order[] = [
  {
    id: 'RHLK-10482',
    productId: 'ff-520',
    productTitle: '520 Diamonds Voucher',
    category: 'freefire',
    region: 'Global',
    quantity: 1,
    unitPriceLkr: 1550,
    totalPriceLkr: 1550,
    playerUid: '2489103745',
    buyerName: 'Dilshan Fernando',
    buyerEmail: 'dilshan.f@gmail.com',
    whatsappNumber: '0774128901',
    ezCashRef: 'EZC-9942018-0774128901',
    status: 'pending',
    redeemCodes: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
  {
    id: 'RHLK-10479',
    productId: 'gp-10',
    productTitle: '$10 Google Play Code',
    category: 'googleplay',
    region: 'US',
    quantity: 1,
    unitPriceLkr: 3250,
    totalPriceLkr: 3250,
    recipientEmail: 'kavindu.play@gmail.com',
    buyerName: 'Kavindu Jayawardena',
    buyerEmail: 'kavindu.play@gmail.com',
    whatsappNumber: '0719083321',
    ezCashRef: 'EZC-8831204-0719083321',
    status: 'pending',
    redeemCodes: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
  },
];

export const DEFAULT_DEMO_ACCOUNTS: UserProfile[] = [
  {
    email: 'kasun.gaming@gmail.com',
    name: 'Kasun Perera',
    avatarInitials: 'KP',
    signedInAt: new Date().toISOString(),
  },
];

export function isAdminUser(user: UserProfile | null | undefined): boolean {
  if (!user?.email) return false;
  return user.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function formatLkr(amount: number): string {
  return `LKR ${Math.round(amount).toLocaleString('en-LK')}`;
}

export function computeInitials(name: string, email: string): string {
  const cleanName = name.trim();
  if (cleanName) {
    const parts = cleanName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return cleanName.slice(0, 2).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export function generateVoucherCode(category: ProductCategory, region: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg = (len: number) =>
    Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  if (category === 'freefire') {
    return `FFLK-${seg(4)}-${seg(4)}-${seg(4)}`;
  }
  const rCode = region === 'SG' ? 'SG' : 'US';
  return `GP${rCode}-${seg(4)}-${seg(4)}-${seg(4)}`;
}

export function generateOrderId(): string {
  const num = Math.floor(10500 + Math.random() * 89499);
  return `RHLK-${num}`;
}

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors cleanly
  }
}
