import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronDown,
  Heart,
  Layers,
  LogOut,
  Menu,
  Plus,
  Settings,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { MagneticButton } from './MouseEffects';

export function Navbar() {
  const { route, navigate, wishlistIds, user, logout } = useMarketplace();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  const go = (path: string) => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
    navigate(path);
  };

  const navLinkClass = (active: boolean) =>
    `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
      active
        ? 'text-[#17152F]'
        : 'text-[#211D38]/70 hover:text-[#17152F]'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'border-b border-[#17152F]/10 bg-[#F8F5FF]/90 shadow-[0_10px_32px_rgba(23,21,47,0.07)] backdrop-blur-xl'
          : 'border-b border-[#17152F]/6 bg-[#F8F5FF]/75 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-4 sm:h-[74px] sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            go('/');
          }}
          className="font-display inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap text-2xl font-bold tracking-[-0.04em] text-[#17152F]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#17152F] to-[#2F2863] text-sm font-bold text-[#A78BFA] shadow-sm">
            V
          </span>
          <span>VYBORA</span>
        </a>

        {/* Zone 2: Primary Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          <a
            href="/explore"
            onClick={(e) => {
              e.preventDefault();
              go('/explore');
            }}
            className={navLinkClass(route.page === 'explore')}
          >
            Explore
            {route.page === 'explore' && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A]"
              />
            )}
          </a>

          <a
            href="/categories"
            onClick={(e) => {
              e.preventDefault();
              go('/categories');
            }}
            className={navLinkClass(
              route.page === 'categories' || route.page === 'category'
            )}
          >
            Categories
            {(route.page === 'categories' || route.page === 'category') && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A]"
              />
            )}
          </a>

          <a
            href="/locations"
            onClick={(e) => {
              e.preventDefault();
              go('/locations');
            }}
            className={navLinkClass(
              route.page === 'locations' ||
                route.page === 'city' ||
                route.page === 'city-category'
            )}
          >
            Locations
            {(route.page === 'locations' ||
              route.page === 'city' ||
              route.page === 'city-category') && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A]"
              />
            )}
          </a>

          <a
            href="/wishlist"
            onClick={(e) => {
              e.preventDefault();
              go('/wishlist');
            }}
            className={`${navLinkClass(route.page === 'wishlist')} inline-flex items-center gap-1.5`}
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                wishlistIds.length > 0
                  ? 'fill-[#FF6B8A] text-[#FF6B8A]'
                  : 'text-[#211D38]/70'
              }`}
            />
            <span>Wishlist</span>
            <span className="tabular-nums text-xs font-semibold text-[#211D38]/55">
              ({wishlistIds.length})
            </span>
            {route.page === 'wishlist' && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A]"
              />
            )}
          </a>

          <a
            href="/my-listings"
            onClick={(e) => {
              e.preventDefault();
              go('/my-listings');
            }}
            className={navLinkClass(
              route.page === 'my-listings' || route.page === 'edit-listing'
            )}
          >
            My Listings
            {(route.page === 'my-listings' || route.page === 'edit-listing') && (
              <motion.span
                layoutId="nav-underline"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A]"
              />
            )}
          </a>
        </nav>

        {/* Zone 3: Account Menu + Post an Ad CTA */}
        <div className="flex shrink-0 items-center gap-3">
          {/* Account Dropdown Menu */}
          <div ref={accountMenuRef} className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((o) => !o)}
              aria-expanded={accountMenuOpen}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-xl border border-[#17152F]/12 bg-white px-3 text-xs font-semibold text-[#211D38] shadow-xs transition-colors hover:border-[#A78BFA] hover:bg-[#EDE7FF]/50"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#17152F] text-[11px] font-bold text-[#A78BFA]">
                {user.fullName.charAt(0).toUpperCase()}
              </span>
              <span className="max-w-[110px] truncate">{user.fullName}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-[#211D38]/60 transition-transform duration-200 ${
                  accountMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {accountMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_20px_48px_rgba(23,21,47,0.16)] ring-1 ring-[#17152F]/10"
                >
                  <div className="border-b border-[#17152F]/8 px-3 py-2.5">
                    <p className="truncate text-xs font-bold text-[#17152F]">
                      {user.fullName}
                    </p>
                    <p className="truncate text-[11px] text-[#211D38]/60">
                      {user.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => go('/account')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#211D38] transition-colors hover:bg-[#EDE7FF]/70"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#A78BFA]" />
                      <span>Account Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('/my-listings')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#211D38] transition-colors hover:bg-[#EDE7FF]/70"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#A78BFA]" />
                      <span>My Listings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => go('/wishlist')}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#211D38] transition-colors hover:bg-[#EDE7FF]/70"
                    >
                      <Heart className="h-3.5 w-3.5 text-[#FF6B8A]" />
                      <span>Wishlist ({wishlistIds.length})</span>
                    </button>
                  </div>

                  <div className="border-t border-[#17152F]/8 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#FF6B8A] transition-colors hover:bg-[#FF6B8A]/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Logout</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <MagneticButton
            type="button"
            onClick={() => go('/post-ad')}
            className="hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#17152F] to-[#2B245B] px-4 py-2.5 text-xs font-bold tracking-wide text-[#F8F5FF] shadow-[0_8px_24px_rgba(23,21,47,0.18)] ring-1 ring-[#A78BFA]/30 transition-all hover:shadow-[0_10px_28px_rgba(167,139,250,0.3)] sm:inline-flex"
          >
            <Plus className="h-4 w-4 text-[#A78BFA]" />
            <span>Post an Ad</span>
          </MagneticButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#17152F]/15 bg-white text-[#17152F] transition-colors hover:bg-[#EDE7FF] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="border-t border-[#17152F]/10 bg-[#F8F5FF] px-4 pb-6 pt-4 shadow-xl lg:hidden"
          >
            <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#EDE7FF]/70 px-3.5 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#17152F] text-sm font-bold text-[#A78BFA]">
                  <UserIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#17152F]">
                    {user.fullName}
                  </p>
                  <p className="truncate text-xs text-[#211D38]/65">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  logout();
                }}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#FF6B8A] hover:bg-[#FF6B8A]/10"
              >
                Logout
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {[
                { label: 'Explore Listings', path: '/explore' },
                { label: 'Categories', path: '/categories' },
                { label: 'Locations & Cities', path: '/locations' },
                { label: `Wishlist (${wishlistIds.length})`, path: '/wishlist' },
                { label: 'My Listings', path: '/my-listings' },
                { label: 'Account Settings', path: '/account' },
              ].map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => go(item.path)}
                  className="flex min-h-[44px] items-center justify-between rounded-xl px-3 text-left text-base font-semibold text-[#211D38] transition-colors hover:bg-white"
                >
                  <span>{item.label}</span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => go('/post-ad')}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#17152F] px-5 text-sm font-bold text-[#F8F5FF] ring-1 ring-[#A78BFA]/40"
              >
                <Plus className="h-4 w-4 text-[#A78BFA]" />
                <span>Post an Ad</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
