export const ADMIN_EMAIL = 'yenuraakash080@gmail.com';
export const EZ_CASH_NUMBER = '0758500536';

export type ProductCategory = 'freefire' | 'googleplay';
export type PlayRegion = 'US' | 'SG';
export type ProductRegion = 'Global' | 'US' | 'SG';
export type OrderStatus = 'pending' | 'approved' | 'rejected';

export interface Product {
  id: string;
  category: ProductCategory;
  title: string;
  subtitle: string;
  priceLkr: number;
  defaultRegion: ProductRegion;
  imageUrl: string;
  denominationLabel: string;
}

export interface UserProfile {
  email: string;
  name: string;
  avatarInitials: string;
  signedInAt: string;
}

export interface Order {
  id: string;
  productId: string;
  productTitle: string;
  category: ProductCategory;
  region: ProductRegion;
  quantity: number;
  unitPriceLkr: number;
  totalPriceLkr: number;
  // For Free Fire: playerUid is set; for Google Play: recipientEmail is set
  playerUid?: string;
  recipientEmail?: string;
  buyerName: string;
  buyerEmail: string;
  whatsappNumber: string;
  ezCashRef: string;
  screenshotDataUrl?: string;
  status: OrderStatus;
  redeemCodes: string[];
  createdAt: string;
  updatedAt: string;
  adminNote?: string;
}

export type StockInventory = Record<string, string[]>;

export type ActiveTab = 'store' | 'orders' | 'guide' | 'admin';
