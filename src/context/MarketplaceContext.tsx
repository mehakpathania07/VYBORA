import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  getStoredUser,
  getStoredWishlistIds,
  marketplaceApi,
  saveWishlistIds,
} from '../services/api';

import type {
  Listing,
  ListingFilters,
  ToastMessage,
  User,
} from '../types/marketplace';

export type PageKey =
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'home'
  | 'explore'
  | 'categories'
  | 'category'
  | 'locations'
  | 'city'
  | 'city-category'
  | 'listing'
  | 'post-ad'
  | 'edit-listing'
  | 'wishlist'
  | 'my-listings'
  | 'account';

interface RouteMatch {
  path: string;
  page: PageKey;
  params: {
    categorySlug?: string;
    citySlug?: string;
    listingId?: number;
  };
}

// GitHub Pages deployment base path
const BASE_PATH = import.meta.env.BASE_URL.replace(/\/$/, '');

const PUBLIC_PAGES: PageKey[] = [
  'login',
  'register',
  'forgot-password',
];

// Convert browser pathname into an application-relative path
function getAppPath(pathname: string): string {
  let path = pathname;

  if (BASE_PATH && path.startsWith(BASE_PATH)) {
    path = path.slice(BASE_PATH.length) || '/';
  }

  return path.startsWith('/') ? path : `/${path}`;
}

// Convert application-relative path into browser URL
function getBrowserPath(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;

  if (!BASE_PATH) return cleanPath;

  return `${BASE_PATH}${cleanPath === '/' ? '/' : cleanPath}`;
}

function parseRoute(pathname: string): RouteMatch {
  const clean = getAppPath(pathname).replace(/\/+$/, '') || '/';

  if (clean === '/login') {
    return { path: clean, page: 'login', params: {} };
  }

  if (clean === '/register') {
    return { path: clean, page: 'register', params: {} };
  }

  if (clean === '/forgot-password') {
    return { path: clean, page: 'forgot-password', params: {} };
  }

  if (clean === '/') {
    return { path: clean, page: 'home', params: {} };
  }

  if (clean === '/explore') {
    return { path: clean, page: 'explore', params: {} };
  }

  if (clean === '/categories') {
    return { path: clean, page: 'categories', params: {} };
  }

  if (clean === '/locations') {
    return { path: clean, page: 'locations', params: {} };
  }

  if (clean === '/post-ad') {
    return { path: clean, page: 'post-ad', params: {} };
  }

  if (clean === '/wishlist') {
    return { path: clean, page: 'wishlist', params: {} };
  }

  if (clean === '/my-listings') {
    return { path: clean, page: 'my-listings', params: {} };
  }

  if (clean === '/account') {
    return { path: clean, page: 'account', params: {} };
  }

  const editMatch = clean.match(/^\/edit-listing\/(\d+)$/);

  if (editMatch) {
    return {
      path: clean,
      page: 'edit-listing',
      params: { listingId: Number(editMatch[1]) },
    };
  }

  const cityCategoryMatch = clean.match(
    /^\/city\/([^/]+)\/category\/([^/]+)$/
  );

  if (cityCategoryMatch) {
    return {
      path: clean,
      page: 'city-category',
      params: {
        citySlug: decodeURIComponent(cityCategoryMatch[1]),
        categorySlug: decodeURIComponent(cityCategoryMatch[2]),
      },
    };
  }

  const categoryMatch = clean.match(/^\/category\/([^/]+)$/);

  if (categoryMatch) {
    return {
      path: clean,
      page: 'category',
      params: {
        categorySlug: decodeURIComponent(categoryMatch[1]),
      },
    };
  }

  const cityMatch = clean.match(/^\/city\/([^/]+)$/);

  if (cityMatch) {
    return {
      path: clean,
      page: 'city',
      params: {
        citySlug: decodeURIComponent(cityMatch[1]),
      },
    };
  }

  const listingMatch = clean.match(/^\/listing\/(\d+)$/);

  if (listingMatch) {
    return {
      path: clean,
      page: 'listing',
      params: {
        listingId: Number(listingMatch[1]),
      },
    };
  }

  return { path: '/', page: 'home', params: {} };
}

interface MarketplaceContextValue {
  route: RouteMatch;
  intendedPath: string | null;
  clearIntendedPath: () => void;
  navigate: (
    path: string,
    initialFilters?: Partial<ListingFilters>
  ) => void;
  pendingFilters: Partial<ListingFilters> | null;
  clearPendingFilters: () => void;
  wishlistIds: number[];
  toggleWishlist: (listingId: number, listingName?: string) => void;
  isWishlisted: (listingId: number) => boolean;
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  listingsVersion: number;
  bumpListingsVersion: () => void;
  userListings: Listing[];
}

const MarketplaceContext =
  createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUserState] = useState<User | null>(() => getStoredUser());

  const [intendedPath, setIntendedPath] = useState<string | null>(() => {
    const initial = parseRoute(window.location.pathname);

    if (!getStoredUser() && !PUBLIC_PAGES.includes(initial.page)) {
      return initial.path !== '/' ? initial.path : null;
    }

    return null;
  });

  const [route, setRoute] = useState<RouteMatch>(() => {
    const parsed = parseRoute(window.location.pathname);

    if (!getStoredUser() && !PUBLIC_PAGES.includes(parsed.page)) {
      return { path: '/login', page: 'login', params: {} };
    }

    return parsed;
  });

  const [pendingFilters, setPendingFilters] =
    useState<Partial<ListingFilters> | null>(null);

  const [wishlistIds, setWishlistIds] = useState<number[]>(
    () => getStoredWishlistIds()
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [listingsVersion, setListingsVersion] = useState(0);

  const [userListings, setUserListings] = useState<Listing[]>(() =>
    marketplaceApi.getUserCreatedListings(getStoredUser()?.id)
  );

  const setUser = useCallback((nextUser: User | null) => {
    setUserState(nextUser);
    setUserListings(marketplaceApi.getUserCreatedListings(nextUser?.id));
  }, []);

  useEffect(() => {
    if (!user) return;

    let active = true;

    marketplaceApi
      .getWishlistIds()
      .then((ids) => {
        if (!active) return;

        setWishlistIds(ids);
        saveWishlistIds(ids);
      })
      .catch(() => {
        // Keep the locally cached wishlist if the API is unavailable.
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user && !PUBLIC_PAGES.includes(parseRoute(window.location.pathname).page)) {
      window.history.replaceState(
        {},
        '',
        getBrowserPath('/login')
      );

      setRoute({ path: '/login', page: 'login', params: {} });
    }
  }, [user]);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRoute(window.location.pathname);

      if (!user && !PUBLIC_PAGES.includes(parsed.page)) {
        setIntendedPath(parsed.path);

        window.history.replaceState(
          {},
          '',
          getBrowserPath('/login')
        );

        setRoute({ path: '/login', page: 'login', params: {} });
        return;
      }

      setRoute(parsed);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [user]);

  const bumpListingsVersion = useCallback(() => {
    setListingsVersion((version) => version + 1);
    setUserListings(marketplaceApi.getUserCreatedListings(user?.id));
  }, [user?.id]);

  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;

      setToasts((previous) => [
        ...previous.slice(-2),
        { ...toast, id },
      ]);

      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const clearIntendedPath = useCallback(() => {
    setIntendedPath(null);
  }, []);

  const navigate = useCallback(
    (path: string, initialFilters?: Partial<ListingFilters>) => {
      const target = parseRoute(path);

      if (!user && !PUBLIC_PAGES.includes(target.page)) {
        setIntendedPath(target.path);

        if (initialFilters) {
          setPendingFilters(initialFilters);
        }

        window.history.pushState(
          {},
          '',
          getBrowserPath('/login')
        );

        setRoute({ path: '/login', page: 'login', params: {} });

        addToast({
          title: 'Sign in required',
          description: 'Please log in or create an account to continue.',
          variant: 'info',
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (user && PUBLIC_PAGES.includes(target.page)) {
        window.history.pushState(
          {},
          '',
          getBrowserPath('/')
        );

        setRoute({ path: '/', page: 'home', params: {} });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (initialFilters) {
        setPendingFilters(initialFilters);
      }

      const browserPath = getBrowserPath(target.path);

      if (window.location.pathname !== browserPath) {
        window.history.pushState({}, '', browserPath);
      }

      setRoute(target);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [user, addToast]
  );

  const clearPendingFilters = useCallback(() => {
    setPendingFilters(null);
  }, []);

  const toggleWishlist = useCallback(
    (listingId: number, listingName?: string) => {
      if (!user) {
        setIntendedPath('/wishlist');

        window.history.pushState(
          {},
          '',
          getBrowserPath('/login')
        );

        setRoute({ path: '/login', page: 'login', params: {} });

        addToast({
          title: 'Sign in to save listings',
          variant: 'info',
        });

        return;
      }

      marketplaceApi.toggleWishlistRemote(listingId).catch(() => {});

      setWishlistIds((previous) => {
        const exists = previous.includes(listingId);

        const next = exists
          ? previous.filter((id) => id !== listingId)
          : [...previous, listingId];

        saveWishlistIds(next);

        addToast({
          title: exists ? 'Removed from Wishlist' : 'Saved to Wishlist',
          description: listingName,
          variant: exists ? 'info' : 'success',
        });

        return next;
      });
    },
    [user, addToast]
  );

  const isWishlisted = useCallback(
    (listingId: number) => wishlistIds.includes(listingId),
    [wishlistIds]
  );

  const logout = useCallback(async () => {
    await marketplaceApi.logout();

    setUser(null);
    setIntendedPath(null);

    window.history.pushState(
      {},
      '',
      getBrowserPath('/login')
    );

    setRoute({ path: '/login', page: 'login', params: {} });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    addToast({
      title: 'Signed out',
      description: 'Your session has been cleared.',
      variant: 'info',
    });
  }, [addToast, setUser]);

  return (
    <MarketplaceContext.Provider
      value={{
        route,
        intendedPath,
        clearIntendedPath,
        navigate,
        pendingFilters,
        clearPendingFilters,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        user,
        setUser,
        logout,
        toasts,
        addToast,
        dismissToast,
        listingsVersion,
        bumpListingsVersion,
        userListings,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);

  if (!context) {
    throw new Error(
      'useMarketplace must be used within MarketplaceProvider'
    );
  }

  return context;
}