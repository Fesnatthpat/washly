export type ServiceCategory =
  | "all"
  | "wash_fold"
  | "wash_iron"
  | "dry_clean"
  | "bedding"
  | "shoes_bags";

export interface ShopService {
  id: string;
  name: string;
  description: string;
  category: Exclude<ServiceCategory, "all">;
  price: number;
  unit: string;
  turnaroundHours: number;
  popular?: boolean;
}

export interface ShopReview {
  id: string;
  author: string;
  date: string;
  rating: number;
  comment: string;
  serviceUsed: string;
}

export interface LaundryShop {
  id: string;
  name: string;
  englishName: string;
  neighborhood: string;
  address: string;
  landmark: string;
  lat: number;
  lng: number;
  phone: string;
  lineId: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  usageCount: number;
  coverImage: string;
  gallery: { url: string; caption: string }[];
  tagline: string;
  story: string;
  openHours: string;
  isOpenNow: boolean;
  turnaroundText: string;
  startingPrice: number;
  startingUnit: string;
  deliveryFee: number;
  freeDeliveryMin: number;
  expressAvailable: boolean;
  categories: Exclude<ServiceCategory, "all">[];
  highlights: string[];
  services: ShopService[];
  coupons: PromoCoupon[];
  reviews: ShopReview[];
}

export interface CartItem {
  serviceId: string;
  quantity: number;
}

export type OrderStatusStep =
  | "confirmed"
  | "pickup"
  | "sorting"
  | "washing"
  | "ironing_qc"
  | "delivering"
  | "completed";

export interface OrderItemSummary {
  serviceId: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
}

export interface Order {
  id: string;
  shopId: string;
  shopName: string;
  shopNeighborhood: string;
  shopImage: string;
  createdAt: string;
  status: OrderStatusStep;
  items: OrderItemSummary[];
  subtotal: number;
  deliveryFee: number;
  expressFee: number;
  careFee: number;
  discount: number;
  total: number;
  promoCode?: string;
  isExpress: boolean;
  pickupSlot: string;
  deliveryEstimate: string;
  addressLabel: string;
  addressDetail: string;
  detergent: string;
  scent: string;
  finishing: string;
  note?: string;
  paymentMethod: string;
  rider?: {
    name: string;
    phone: string;
    plate: string;
    rating: number;
  };
  timeline: {
    step: OrderStatusStep;
    time?: string;
  }[];
  rating?: number;
  reviewComment?: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  detail: string;
  dropoffNote: string;
  isDefault: boolean;
}

export interface PromoCoupon {
  code: string;
  title: string;
  description: string;
  type: "percent" | "fixed" | "free_delivery";
  value: number;
  minSpend: number;
  maxDiscount?: number;
  expiresAt: string;
  shopId?: string;
  shopName?: string;
}

export interface UserProfile {
  name: string;
  nickname: string;
  phone: string;
  email: string;
  points: number;
  defaultPreferences: {
    detergentId: string;
    scentId: string;
    finishingId: string;
    noBleach: boolean;
    leaveAtLobby: boolean;
  };
}

export type ActiveTab = "explore" | "tracking" | "coupons" | "profile";
