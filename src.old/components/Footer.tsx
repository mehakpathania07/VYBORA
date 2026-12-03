import { ArrowUpRight } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATEGORIES } from '../data/mockData';
import { MagneticButton } from './MouseEffects';

export function Footer() {
  const { navigate, user, logout } = useMarketplace();

  if (!user) return null;

  const popularCities = [
    { name: 'Bengaluru', slug: 'bengaluru' },
    { name: 'Mumbai', slug: 'mumbai' },
    { name: 'New Delhi', slug: 'new-delhi' },
    { name: 'Pune', slug: 'pune' },
    { name: 'Hyderabad', slug: 'hyderabad' },
    { name: 'Chennai', slug: 'chennai' },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-[#A78BFA]/15 bg-[#17152F] text-[#F8F5FF]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#A78BFA]/12 blur-3xl"
      />
      <div className="relative mx-auto max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="font-display inline-flex items-center gap-2.5 text-2xl font-bold tracking-[-0.04em] text-white"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#A78BFA] to-[#FF6B8A] text-sm font-bold text-[#17152F]">
                V
              </span>
              <span>VYBORA</span>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#EDE7FF]/70">
              Explore products, services, and opportunities from people and
              businesses around you.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <MagneticButton
                type="button"
                onClick={() => navigate('/post-ad')}
                className="inline-flex items-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-xs font-bold tracking-wide text-[#17152F] transition-colors hover:bg-[#B9A3FC]"
              >
                <span>Post an Ad</span>
                <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
              <button
                type="button"
                onClick={() => logout()}
                className="rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#EDE7FF]/80 transition-colors hover:border-[#FF6B8A]/50 hover:text-[#FF6B8A]"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Marketplace
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#EDE7FF]/70">
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/explore')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    Explore All
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/categories')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    Categories
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/locations')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    Locations
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/wishlist')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    Wishlist
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/my-listings')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    My Listings
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/account')}
                    className="transition-colors hover:text-[#A78BFA]"
                  >
                    Account Settings
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Categories
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#EDE7FF]/70">
                {CATEGORIES.slice(0, 6).map((cat) => (
                  <li key={cat.slug}>
                    <button
                      type="button"
                      onClick={() => navigate(`/category/${cat.slug}`)}
                      className="transition-colors hover:text-[#A78BFA]"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                Cities
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#EDE7FF]/70">
                {popularCities.map((city) => (
                  <li key={city.slug}>
                    <button
                      type="button"
                      onClick={() => navigate(`/city/${city.slug}`)}
                      className="transition-colors hover:text-[#A78BFA]"
                    >
                      {city.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#EDE7FF]/55 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} VYBORA Marketplace.</p>
          <p>REST interface prepared for Laravel PHP & MySQL backend</p>
        </div>
      </div>
    </footer>
  );
}
