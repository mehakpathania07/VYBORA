export type ListingType = 'product' | 'service';
export type ListingStatus = 'active' | 'paused' | 'sold';

export type CategorySlug =
  | 'electronics'
  | 'mobiles'
  | 'vehicles'
  | 'fashion'
  | 'home-furniture'
  | 'property'
  | 'services'
  | 'books-education'
  | 'sports-hobbies'
  | 'others';

export interface Category {
  id: number;
  slug: CategorySlug;
  name: string;
  description: string;
  subcategories: string[];
  accentColor: 'lavender' | 'coral' | 'violet';
}

export interface CityNode {
  slug: string;
  name: string;
  areas: string[];
}

export interface StateNode {
  code: string;
  name: string;
  cities: CityNode[];
}

export interface CountryNode {
  code: string;
  name: string;
  currency: string;
  states: StateNode[];
}

export interface SellerSummary {
  id: number;
  name: string;
  city: string;
  memberSince: string;
  responseNote: string;
}

export interface Listing {
  id: number;
  userId: number;
  slug: string;
  type: ListingType;
  status: ListingStatus;
  name: string;
  detail: string;
  category: string;
  categorySlug: CategorySlug;
  subcategory: string;
  country: string;
  state: string;
  city: string;
  citySlug: string;
  area: string;
  price: number;
  priceUnit?: string;
  imageUrl?: string;
  illustrationKey?:
    | 'smartphone'
    | 'jacket'
    | 'bicycle'
    | 'guitar'
    | 'espresso'
    | 'design';
  featured?: boolean;
  isUserCreated?: boolean;
  createdAt: string;
  seller: SellerSummary;
}

export interface ListingFilters {
  query?: string;
  type?: ListingType | 'all';
  categorySlug?: string;
  subcategory?: string;
  country?: string;
  state?: string;
  city?: string;
  area?: string;
  minPrice?: string;
  maxPrice?: string;
  sortBy?: 'newest' | 'price_asc' | 'price_desc';
}

export interface PostAdPayload {
  type: ListingType;
  name: string;
  detail: string;
  category: string;
  categorySlug: CategorySlug;
  subcategory: string;
  country: string;
  state: string;
  city: string;
  area: string;
  price: number;
  imageUrl?: string;
  status?: ListingStatus;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  bio?: string;
  token?: string;
  sessionMode: 'laravel_sanctum' | 'local_preview';
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface UpdateProfilePayload {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    total: number;
    source: 'local_session' | 'laravel_api';
  };
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'error';
}
