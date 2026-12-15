export type ImageKey =
  | 'hero_editorial'
  | 'perfume_oud_amber'
  | 'perfume_rose_saffron'
  | 'perfume_incense_wood'
  | 'perfume_jasmine_musk'
  | 'decant_discovery_set'
  | 'image_unavailable';

export type FragranceFamily =
  | 'Oud & Woody'
  | 'Amber Spicy'
  | 'Floral Oriental'
  | 'Gourmand';

export interface ProductVariant {
  id: string;
  label: string;
  sizeCategory: '5ml' | '10ml' | '30ml' | 'Full Bottle';
  sku: string;
  price: number;
  stock: number;
}

export interface ProductReview {
  id: string;
  authorLabel: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
}

export interface FragranceProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  origin: string;
  concentration: string;
  accordSummary: string;
  family: FragranceFamily;
  description: string;
  editorialStory: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  longevity: string;
  sillage: string;
  season: string;
  imageKey: ImageKey;
  customImageUrl?: string;
  galleryKeys: ImageKey[];
  variants: ProductVariant[];
  reviews: ProductReview[];
  isNewArrival?: boolean;
  isBestseller?: boolean;
  popularityScore: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  variantId: string;
}

export interface OrderItemSummary {
  productId: string;
  productName: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  date: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  itemsSummary: string;
  items: OrderItemSummary[];
  status: 'Processing' | 'Shipped' | 'Delivered';
  total: number;
}

export interface CustomerProfile {
  name: string;
  email: string;
  preferredNotes: string;
  shippingAddressLine1: string;
  shippingAddressLine2: string;
  isSignedIn: boolean;
}
