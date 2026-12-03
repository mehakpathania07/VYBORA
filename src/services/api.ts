import {
  CATALOG_LISTINGS,
  CATEGORIES,
  LOCATION_HIERARCHY,
} from '../data/mockData';
import type {
  ApiResponse,
  Category,
  CategorySlug,
  CountryNode,
  Listing,
  ListingFilters,
  ListingStatus,
  LoginPayload,
  PostAdPayload,
  RegisterPayload,
  UpdateProfilePayload,
  User,
} from '../types/marketplace';

/**
 * Laravel PHP + MySQL REST API Integration Layer
 * ---------------------------------------------------------------------------
 * Set `VITE_API_BASE_URL` in `.env` (for example: http://localhost:8000/api)
 * to connect the React frontend to the Laravel backend located in `/backend`.
 */
export const API_CONFIG = {
  baseUrl: (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, ''),
  get isLaravelConnected(): boolean {
    return Boolean(this.baseUrl && this.baseUrl.trim().length > 0);
  },
};

const STORAGE_KEYS = {
  userListings: 'vybora_user_listings_v2',
  wishlist: 'vybora_wishlist_v2',
  user: 'vybora_auth_session_v2',
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function getAuthHeaders(): HeadersInit {
  const user = getStoredUser();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  };
  if (user?.token) {
    headers.Authorization = `Bearer ${user.token}`;
  }
  return headers;
}

async function laravelFetch<T>(
  path: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_CONFIG.baseUrl}${path}`, {
    ...options,
    headers: {
      ...getAuthHeaders(),
      ...(options?.headers || {}),
    },
  });

  const json = await res.json().catch(() => ({
    success: false,
    message: 'Unexpected response from Laravel API server.',
  }));

  if (!res.ok) {
    const firstValidationMsg =
      json?.errors && typeof json.errors === 'object'
        ? (Object.values(json.errors).flat()[0] as string)
        : undefined;
    throw new Error(
      firstValidationMsg || json?.message || `Request failed (${res.status})`
    );
  }

  return json;
}

function readStoredUserListings(): Listing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.userListings);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredUserListings(listings: Listing[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.userListings, JSON.stringify(listings));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getStoredWishlistIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.wishlist);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveWishlistIds(ids: number[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(ids));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function saveStoredUser(user: User | null): void {
  try {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.user);
    } else {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    }
  } catch {
    // Ignore storage quota restrictions
  }
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

async function briefDelay(ms = 140): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export const marketplaceApi = {
  async getCategories(): Promise<ApiResponse<Category[]>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Category[]>('/categories');
    }
    return {
      success: true,
      data: CATEGORIES,
      meta: { total: CATEGORIES.length, source: 'local_session' },
    };
  },

  async getLocations(): Promise<ApiResponse<CountryNode[]>> {
    // Location options are a static browse taxonomy in this version; the Laravel
    // API currently exposes categories and listings, not a /locations endpoint.
    return {
      success: true,
      data: LOCATION_HIERARCHY,
      meta: { total: LOCATION_HIERARCHY.length, source: 'local_session' },
    };
  },

  async getListings(filters?: ListingFilters): Promise<ApiResponse<Listing[]>> {
    if (API_CONFIG.isLaravelConnected) {
      const params = new URLSearchParams();
      if (filters) {
        Object.entries(filters).forEach(([k, v]) => {
          if (v && v !== 'all') params.set(k, String(v));
        });
      }
      return laravelFetch<Listing[]>(`/listings?${params.toString()}`);
    }

    await briefDelay(130);
    const allListings = [
      ...readStoredUserListings().filter((l) => l.status === 'active'),
      ...CATALOG_LISTINGS,
    ];

    let filtered = allListings.filter((item) => {
      if (filters?.query) {
        const q = filters.query.toLowerCase().trim();
        const match =
          item.name.toLowerCase().includes(q) ||
          item.detail.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.subcategory.toLowerCase().includes(q) ||
          item.country.toLowerCase().includes(q) ||
          item.state.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.area.toLowerCase().includes(q);
        if (!match) return false;
      }

      if (filters?.type && filters.type !== 'all' && item.type !== filters.type) {
        return false;
      }

      if (
        filters?.categorySlug &&
        filters.categorySlug !== 'all' &&
        item.categorySlug !== filters.categorySlug
      ) {
        return false;
      }

      if (
        filters?.subcategory &&
        filters.subcategory !== 'all' &&
        item.subcategory !== filters.subcategory
      ) {
        return false;
      }

      if (
        filters?.country &&
        filters.country !== 'all' &&
        item.country.toLowerCase() !== filters.country.toLowerCase()
      ) {
        return false;
      }

      if (
        filters?.state &&
        filters.state !== 'all' &&
        item.state.toLowerCase() !== filters.state.toLowerCase()
      ) {
        return false;
      }

      if (filters?.city && filters.city !== 'all') {
        const cityNorm = slugify(filters.city);
        if (
          item.citySlug !== cityNorm &&
          item.city.toLowerCase() !== filters.city.toLowerCase()
        ) {
          return false;
        }
      }

      if (
        filters?.area &&
        filters.area !== 'all' &&
        item.area.toLowerCase() !== filters.area.toLowerCase()
      ) {
        return false;
      }

      if (filters?.minPrice) {
        const min = Number(filters.minPrice);
        if (!Number.isNaN(min) && item.price < min) return false;
      }

      if (filters?.maxPrice) {
        const max = Number(filters.maxPrice);
        if (!Number.isNaN(max) && item.price > max) return false;
      }

      return true;
    });

    if (filters?.sortBy === 'price_asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (filters?.sortBy === 'price_desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else {
      filtered = [...filtered].sort((a, b) => {
        const dateCmp = b.createdAt.localeCompare(a.createdAt);
        return dateCmp !== 0 ? dateCmp : b.id - a.id;
      });
    }

    return {
      success: true,
      data: filtered,
      meta: { total: filtered.length, source: 'local_session' },
    };
  },

  async getListingById(id: number): Promise<ApiResponse<Listing | null>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Listing | null>(`/listings/${id}`);
    }

    await briefDelay(100);
    const allListings = [...readStoredUserListings(), ...CATALOG_LISTINGS];
    const found = allListings.find((item) => item.id === id) || null;
    return {
      success: Boolean(found),
      data: found,
      message: found ? undefined : 'Listing not found',
      meta: { total: found ? 1 : 0, source: 'local_session' },
    };
  },

  async getMyListings(currentUser: User): Promise<ApiResponse<Listing[]>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Listing[]>('/my-listings');
    }

    await briefDelay(120);
    const own = readStoredUserListings().filter(
      (item) => item.userId === currentUser.id
    );
    return {
      success: true,
      data: own,
      meta: { total: own.length, source: 'local_session' },
    };
  },

  async createListing(
    payload: PostAdPayload,
    currentUser: User
  ): Promise<ApiResponse<Listing>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Listing>('/listings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    await briefDelay(300);
    const newListing: Listing = {
      id: Date.now(),
      userId: currentUser.id,
      slug: slugify(payload.name),
      type: payload.type,
      status: payload.status || 'active',
      name: payload.name.trim(),
      detail: payload.detail.trim(),
      category: payload.category,
      categorySlug: payload.categorySlug as CategorySlug,
      subcategory: payload.subcategory,
      country: payload.country.trim(),
      state: payload.state.trim(),
      city: payload.city.trim(),
      citySlug: slugify(payload.city),
      area: payload.area.trim(),
      price: Number(payload.price),
      imageUrl: payload.imageUrl || undefined,
      illustrationKey: payload.imageUrl ? undefined : 'design',
      featured: false,
      isUserCreated: true,
      createdAt: new Date().toISOString().split('T')[0],
      seller: {
        id: currentUser.id,
        name: currentUser.fullName,
        city: payload.city.trim(),
        memberSince: '2026',
        responseNote:
          'Created in local browser session — connect Laravel API for MySQL persistence',
      },
    };

    const existing = readStoredUserListings();
    writeStoredUserListings([newListing, ...existing]);

    return {
      success: true,
      data: newListing,
      message:
        'Listing added to your local session. Connect Laravel + MySQL backend for permanent database storage.',
      meta: { total: 1, source: 'local_session' },
    };
  },

  async updateListing(
    id: number,
    payload: PostAdPayload,
    currentUser: User
  ): Promise<ApiResponse<Listing>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Listing>(`/listings/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
    }

    await briefDelay(240);
    const existing = readStoredUserListings();
    const target = existing.find((item) => item.id === id);

    if (!target) {
      throw new Error('Listing not found in your workspace.');
    }
    if (target.userId !== currentUser.id) {
      throw new Error('Forbidden: You can only edit your own listings.');
    }

    const updatedItem: Listing = {
      ...target,
      type: payload.type,
      status: payload.status || target.status,
      name: payload.name.trim(),
      slug: slugify(payload.name),
      detail: payload.detail.trim(),
      category: payload.category,
      categorySlug: payload.categorySlug,
      subcategory: payload.subcategory,
      country: payload.country.trim(),
      state: payload.state.trim(),
      city: payload.city.trim(),
      citySlug: slugify(payload.city),
      area: payload.area.trim(),
      price: Number(payload.price),
      imageUrl: payload.imageUrl,
    };

    writeStoredUserListings(
      existing.map((item) => (item.id === id ? updatedItem : item))
    );

    return {
      success: true,
      data: updatedItem,
      message: 'Listing updated in local browser session.',
      meta: { total: 1, source: 'local_session' },
    };
  },

  async updateListingStatus(
    id: number,
    status: ListingStatus,
    currentUser: User
  ): Promise<ApiResponse<Listing>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<Listing>(`/listings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
    }

    await briefDelay(140);
    const existing = readStoredUserListings();
    const target = existing.find((item) => item.id === id);
    if (!target || target.userId !== currentUser.id) {
      throw new Error('Forbidden: You can only update your own listings.');
    }
    const updatedItem: Listing = { ...target, status };
    writeStoredUserListings(
      existing.map((item) => (item.id === id ? updatedItem : item))
    );
    return {
      success: true,
      data: updatedItem,
      meta: { total: 1, source: 'local_session' },
    };
  },

  async deleteUserListing(
    id: number,
    currentUser: User
  ): Promise<ApiResponse<null>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<null>(`/listings/${id}`, {
        method: 'DELETE',
      });
    }

    await briefDelay(160);
    const existing = readStoredUserListings();
    const target = existing.find((item) => item.id === id);
    if (!target || target.userId !== currentUser.id) {
      throw new Error('Forbidden: You can only delete your own listings.');
    }
    writeStoredUserListings(existing.filter((item) => item.id !== id));
    return {
      success: true,
      data: null,
      message: 'Listing removed from local browser session.',
      meta: { total: 0, source: 'local_session' },
    };
  },

  getUserCreatedListings(userId?: number): Listing[] {
    const all = readStoredUserListings();
    if (!userId) return [];
    return all.filter((item) => item.userId === userId);
  },

  async getWishlistIds(): Promise<number[]> {
    if (!API_CONFIG.isLaravelConnected) return getStoredWishlistIds();
    const response = await laravelFetch<Listing[]>('/wishlist');
    return response.data.map((listing) => listing.id);
  },

  async toggleWishlistRemote(listingId: number): Promise<void> {
    if (!API_CONFIG.isLaravelConnected) return;
    await laravelFetch('/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ listing_id: listingId }),
    });
  },

  async login(payload: LoginPayload): Promise<ApiResponse<User>> {
    if (API_CONFIG.isLaravelConnected) {
      const res = await laravelFetch<User>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      saveStoredUser({ ...res.data, sessionMode: 'laravel_sanctum' });
      return res;
    }

    await briefDelay(440);
    const rawName = payload.email.split('@')[0] || 'Member';
    const formattedName = rawName
      .replace(/[._-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const previewUser: User = {
      id: 901,
      fullName: formattedName,
      email: payload.email.trim(),
      phone: '+91 98450 12345',
      city: 'Bengaluru',
      bio: 'Community buyer and seller on VYBORA.',
      sessionMode: 'local_preview',
    };

    saveStoredUser(previewUser);
    return {
      success: true,
      data: previewUser,
      message:
        'Local browser session started. Connect Laravel Sanctum backend for production authentication.',
    };
  },

  async register(payload: RegisterPayload): Promise<ApiResponse<User>> {
    if (API_CONFIG.isLaravelConnected) {
      const res = await laravelFetch<User>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          password: payload.password,
          password_confirmation: payload.passwordConfirmation,
        }),
      });
      saveStoredUser({ ...res.data, sessionMode: 'laravel_sanctum' });
      return res;
    }

    await briefDelay(480);
    const previewUser: User = {
      id: 901,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: 'Bengaluru',
      bio: 'Community buyer and seller on VYBORA.',
      sessionMode: 'local_preview',
    };

    saveStoredUser(previewUser);
    return {
      success: true,
      data: previewUser,
      message:
        'Local browser profile created. Connect Laravel Sanctum backend for MySQL registration.',
    };
  },

  async requestPasswordReset(email: string): Promise<ApiResponse<null>> {
    if (API_CONFIG.isLaravelConnected) {
      return laravelFetch<null>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
    }

    await briefDelay(400);
    return {
      success: true,
      data: null,
      message: `Password reset request prepared for ${email}. Connect Laravel Mail / Sanctum endpoint to send reset emails.`,
    };
  },

  async updateProfile(
    currentUser: User,
    payload: UpdateProfilePayload
  ): Promise<ApiResponse<User>> {
    if (API_CONFIG.isLaravelConnected) {
      const res = await laravelFetch<User>('/account/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: payload.fullName,
          email: payload.email,
          phone: payload.phone,
          city: payload.city,
          bio: payload.bio,
        }),
      });
      saveStoredUser({
        ...res.data,
        token: currentUser.token,
        sessionMode: 'laravel_sanctum',
      });
      return res;
    }

    await briefDelay(260);
    const updated: User = {
      ...currentUser,
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: payload.city.trim(),
      bio: payload.bio.trim(),
    };
    saveStoredUser(updated);
    return {
      success: true,
      data: updated,
      message:
        'Profile preferences updated in local browser session (connect Laravel API for MySQL persistence).',
    };
  },

  async logout(): Promise<void> {
    if (API_CONFIG.isLaravelConnected) {
      await laravelFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    }
    saveStoredUser(null);
  },
};
