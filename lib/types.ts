export type Vendor = {
  id: string;
  owner_id: string;
  shop_name: string;
  owner_name: string;
  phone: string;
  address: string;
  city: string;
  lat: number | null;
  lng: number | null;
  photo_url: string | null;
  delivery_mode: 'self' | 'platform' | 'both';
  delivery_fee: number;
  status: 'pending' | 'approved' | 'rejected';
  is_open: boolean;
  commission_pct: number;
};

export type Product = {
  id: string;
  vendor_id: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: 'bouquet' | 'single_rose' | 'petals' | 'garland' | 'other';
  photo_url: string | null;
  is_active: boolean;
};

export const CATEGORIES: { value: Product['category']; label: string }[] = [
  { value: 'bouquet', label: 'Bouquet' },
  { value: 'single_rose', label: 'Single rose' },
  { value: 'petals', label: 'Petals' },
  { value: 'garland', label: 'Garland' },
  { value: 'other', label: 'Other' },
];

export const DELIVERY_LABEL = {
  self: 'Shop delivers',
  platform: 'Rose21 rider delivers',
  both: 'Shop or Rose21 rider',
} as const;
