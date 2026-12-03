import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, ArrowUpRight, MapPin, Plus, Search } from 'lucide-react';
import { AnimatedCategoryIcon } from '../components/AnimatedCategoryIcon';
import { ListingArtwork } from '../components/ListingArtwork';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATEGORIES, LOCATION_HIERARCHY } from '../data/mockData';
import { formatINR, marketplaceApi } from '../services/api';
import type { CategorySlug, Listing, ListingType } from '../types/marketplace';

export function HomePage() {
  const { navigate, listingsVersion } = useMarketplace();
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<ListingType | 'all'>('all');
  const [selectedCountry, setSelectedCountry] = useState('India');
  const [selectedState, setSelectedState] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickFilter, setQuickFilter] = useState<
    'all' | 'product' | 'service' | 'bengaluru' | 'mumbai'
  >('all');
  const [hoveredCategory, setHoveredCategory] = useState<CategorySlug | null>(
    null
  );

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const card1X = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const card1Y = useTransform(springY, [-0.5, 0.5], [-12, 12]);
  const card2X = useTransform(springX, [-0.5, 0.5], [18, -18]);
  const card2Y = useTransform(springY, [-0.5, 0.5], [14, -14]);
  const shapeX = useTransform(springX, [-0.5, 0.5], [-24, 24]);
  const shapeY = useTransform(springY, [-0.5, 0.5], [-18, 18]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    marketplaceApi.getListings({ sortBy: 'newest' }).then((res) => {
      if (active) {
        setListings(res.data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [listingsVersion]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const countryNode = LOCATION_HIERARCHY.find(
    (c) => c.name === selectedCountry
  );
  const states = countryNode?.states ?? [];
  const stateNode = states.find((s) => s.name === selectedState);
  const cities = stateNode
    ? stateNode.cities
    : states.flatMap((s) => s.cities);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/explore', {
      query: searchQuery,
      type: searchType,
      country: selectedCountry,
      state: selectedState,
      city: selectedCity,
    });
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    listings.forEach((item) => {
      counts[item.categorySlug] = (counts[item.categorySlug] || 0) + 1;
    });
    return counts;
  }, [listings]);

  const featuredListings = useMemo(() => {
    const featured = listings.filter((l) => l.featured);
    return (featured.length > 0 ? featured : listings).slice(0, 4);
  }, [listings]);

  const recentListings = useMemo(() => {
    let items = listings;
    if (quickFilter === 'product') {
      items = listings.filter((l) => l.type === 'product');
    } else if (quickFilter === 'service') {
      items = listings.filter((l) => l.type === 'service');
    } else if (quickFilter === 'bengaluru') {
      items = listings.filter((l) => l.citySlug === 'bengaluru');
    } else if (quickFilter === 'mumbai') {
      items = listings.filter((l) => l.citySlug === 'mumbai');
    }
    return items.slice(0, 6);
  }, [listings, quickFilter]);

  const heroCards = listings.slice(0, 2);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        className="bg-violet-editorial-grid relative overflow-hidden border-b border-[#17152F]/10 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24 lg:pt-16"
      >
        <div
          aria-hidden="true"
          className="animate-orb-float pointer-events-none absolute -right-28 -top-28 h-[460px] w-[460px] rounded-full bg-[#A78BFA]/24 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 h-[380px] w-[380px] rounded-full bg-[#FF6B8A]/16 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-7">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#211D38]/65"
              >
                <span>VYBORA Marketplace</span>
                <span aria-hidden="true">·</span>
                <span>Products & Services</span>
                <span aria-hidden="true">·</span>
                <span>Local Connections</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="font-display mt-5 max-w-2xl text-balance text-5xl font-bold leading-[1.0] tracking-[-0.04em] text-[#17152F] sm:text-6xl lg:text-[4.35rem]"
              >
                Discover more.{' '}
                <span className="block">
                  Find your{' '}
                  <span className="relative inline-block">
                    <span className="relative z-10 bg-gradient-to-r from-[#5B45B8] via-[#A78BFA] to-[#FF6B8A] bg-clip-text text-transparent">
                      something.
                    </span>
                    <motion.span
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: 0.55,
                        delay: 0.35,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="absolute inset-x-0 bottom-1 h-2.5 origin-left rounded-full bg-[#EDE7FF]"
                    />
                  </span>
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.16,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-6 max-w-xl text-base leading-relaxed text-[#211D38]/75 sm:text-lg"
              >
                Explore products, services and opportunities from people and
                businesses around you.
              </motion.p>

              {/* Large Interactive Search Bar */}
              <motion.form
                onSubmit={handleHeroSearch}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.52,
                  delay: 0.24,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="mt-8 rounded-3xl bg-white/90 p-3.5 shadow-[0_20px_54px_rgba(23,21,47,0.09)] ring-1 ring-[#17152F]/10 backdrop-blur-md transition-shadow focus-within:ring-2 focus-within:ring-[#A78BFA] sm:p-4"
              >
                <div className="grid gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-4">
                    <label htmlFor="hero-type" className="sr-only">
                      Product or Service
                    </label>
                    <select
                      id="hero-type"
                      value={searchType}
                      onChange={(e) =>
                        setSearchType(e.target.value as ListingType | 'all')
                      }
                      className="h-12 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3.5 text-sm font-medium text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    >
                      <option value="all">Products & Services</option>
                      <option value="product">Products Only</option>
                      <option value="service">Services Only</option>
                    </select>
                  </div>

                  <div className="relative sm:col-span-8">
                    <label htmlFor="hero-query" className="sr-only">
                      Search keyword
                    </label>
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                    <input
                      id="hero-query"
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search laptops, motorcycles, tutoring, apartments..."
                      className="h-12 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] pl-10 pr-4 text-sm text-[#211D38] placeholder:text-[#211D38]/45 transition-colors focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-country" className="sr-only">
                      Country
                    </label>
                    <select
                      id="hero-country"
                      value={selectedCountry}
                      onChange={(e) => {
                        setSelectedCountry(e.target.value);
                        setSelectedState('all');
                        setSelectedCity('all');
                      }}
                      className="h-11 w-full rounded-xl border border-[#17152F]/10 bg-[#F8F5FF]/80 px-3 text-xs font-medium text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    >
                      {LOCATION_HIERARCHY.map((c) => (
                        <option key={c.code} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-state" className="sr-only">
                      State
                    </label>
                    <select
                      id="hero-state"
                      value={selectedState}
                      onChange={(e) => {
                        setSelectedState(e.target.value);
                        setSelectedCity('all');
                      }}
                      className="h-11 w-full rounded-xl border border-[#17152F]/10 bg-[#F8F5FF]/80 px-3 text-xs font-medium text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    >
                      <option value="all">All States</option>
                      {states.map((st) => (
                        <option key={st.code} value={st.name}>
                          {st.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="hero-city" className="sr-only">
                      City
                    </label>
                    <select
                      id="hero-city"
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#17152F]/10 bg-[#F8F5FF]/80 px-3 text-xs font-medium text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    >
                      <option value="all">All Cities</option>
                      {cities.map((ct) => (
                        <option key={ct.slug} value={ct.slug}>
                          {ct.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <MagneticButton
                      type="submit"
                      className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#17152F] to-[#2C2463] px-4 text-sm font-bold text-[#F8F5FF] shadow-sm ring-1 ring-[#A78BFA]/30 transition-all hover:shadow-[0_10px_24px_rgba(167,139,250,0.3)]"
                    >
                      <span>Search</span>
                      <ArrowRight className="h-4 w-4 text-[#A78BFA]" />
                    </MagneticButton>
                  </div>
                </div>
              </motion.form>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.34, duration: 0.45 }}
                className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#211D38]/65"
              >
                <span className="inline-flex items-center gap-1.5 text-[#17152F]">
                  <MapPin className="h-3.5 w-3.5 text-[#FF6B8A]" />
                  Explore cities:
                </span>
                {[
                  { label: 'Bengaluru', slug: 'bengaluru' },
                  { label: 'Mumbai', slug: 'mumbai' },
                  { label: 'New Delhi', slug: 'new-delhi' },
                  { label: 'Pune', slug: 'pune' },
                  { label: 'Hyderabad', slug: 'hyderabad' },
                ].map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => navigate(`/city/${c.slug}`)}
                    className="underline decoration-[#A78BFA]/50 underline-offset-4 transition-colors hover:text-[#17152F] hover:decoration-[#FF6B8A]"
                  >
                    {c.label}
                  </button>
                ))}
              </motion.div>
            </div>

            <div className="relative hidden min-h-[450px] lg:col-span-5 lg:block">
              <motion.div
                style={shouldReduceMotion ? undefined : { x: shapeX, y: shapeY }}
                aria-hidden="true"
                className="absolute right-4 top-2 h-64 w-64 rounded-[2.75rem] border border-[#A78BFA]/35 bg-gradient-to-br from-[#EDE7FF] to-[#F8F5FF]"
              />
              <motion.div
                animate={
                  shouldReduceMotion
                    ? undefined
                    : { y: [0, 10, 0], x: [0, -6, 0] }
                }
                transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden="true"
                className="absolute bottom-6 left-4 h-36 w-36 rounded-full bg-gradient-to-br from-[#FF6B8A]/80 to-[#A78BFA]/70 blur-[2px]"
              />

              {heroCards[0] && (
                <motion.div
                  style={shouldReduceMotion ? undefined : { x: card1X, y: card1Y }}
                  initial={{ opacity: 0, y: 24, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: -2 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.22,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ scale: 1.03, rotate: 0 }}
                  onClick={() => navigate(`/listing/${heroCards[0].id}`)}
                  className="absolute left-0 top-6 z-20 w-[290px] cursor-pointer overflow-hidden rounded-3xl bg-white p-3 shadow-[0_24px_54px_rgba(23,21,47,0.14)] ring-1 ring-[#17152F]/8"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                    <ListingArtwork
                      listing={heroCards[0]}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="mt-3 px-1 pb-1">
                    <p className="text-[11px] font-medium text-[#211D38]/55">
                      {heroCards[0].category} · {heroCards[0].city}
                    </p>
                    <p className="font-display mt-0.5 truncate text-sm font-bold text-[#17152F]">
                      {heroCards[0].name}
                    </p>
                    <p className="font-mono mt-1 text-sm font-semibold tabular-nums text-[#5B45B8]">
                      {formatINR(heroCards[0].price)}
                    </p>
                  </div>
                </motion.div>
              )}

              {heroCards[1] && (
                <motion.div
                  style={shouldReduceMotion ? undefined : { x: card2X, y: card2Y }}
                  initial={{ opacity: 0, y: 28, rotate: 2.5 }}
                  animate={{ opacity: 1, y: 0, rotate: 2.5 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.34,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{ scale: 1.03, rotate: 0 }}
                  onClick={() => navigate(`/listing/${heroCards[1].id}`)}
                  className="absolute bottom-2 right-0 z-30 w-[285px] cursor-pointer overflow-hidden rounded-3xl bg-[#17152F] p-3 text-white shadow-[0_26px_58px_rgba(23,21,47,0.3)] ring-1 ring-[#A78BFA]/25"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                    <ListingArtwork
                      listing={heroCards[1]}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="mt-3 px-1 pb-1">
                    <p className="text-[11px] font-medium text-[#EDE7FF]/60">
                      {heroCards[1].category} · {heroCards[1].area}
                    </p>
                    <p className="font-display mt-0.5 truncate text-sm font-bold text-white">
                      {heroCards[1].name}
                    </p>
                    <p className="font-mono mt-1 text-sm font-semibold tabular-nums text-[#A78BFA]">
                      {formatINR(heroCards[1].price)}
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY EXPLORATION */}
      <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#5B45B8]">
              Marketplace Departments
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
              Explore by Category
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#17152F] underline decoration-[#A78BFA] underline-offset-4 transition-colors hover:text-[#5B45B8] sm:self-auto"
          >
            <span>View all categories</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {CATEGORIES.map((category, idx) => {
            const isHovered = hoveredCategory === category.slug;
            const count = categoryCounts[category.slug] || 0;
            const accentHover =
              category.accentColor === 'lavender'
                ? 'group-hover:bg-[#A78BFA] group-hover:text-[#17152F]'
                : category.accentColor === 'coral'
                  ? 'group-hover:bg-[#FF6B8A] group-hover:text-white'
                  : 'group-hover:bg-[#17152F] group-hover:text-[#A78BFA]';

            return (
              <motion.button
                key={category.slug}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.36,
                  delay: Math.min(idx * 0.03, 0.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                onMouseEnter={() => setHoveredCategory(category.slug)}
                onMouseLeave={() => setHoveredCategory(null)}
                onClick={() => navigate(`/category/${category.slug}`)}
                className="group flex flex-col justify-between rounded-3xl bg-white p-5 text-left shadow-[0_4px_20px_rgba(23,21,47,0.04)] ring-1 ring-[#17152F]/8 transition-shadow hover:shadow-[0_16px_36px_rgba(167,139,250,0.2)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EDE7FF] text-[#17152F] transition-colors duration-200 ${accentHover}`}
                  >
                    <AnimatedCategoryIcon
                      slug={category.slug}
                      isHovered={isHovered}
                      className="h-5 w-5"
                    />
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[#211D38]/45">
                    {count}
                  </span>
                </div>

                <div className="mt-5">
                  <h3 className="font-display text-base font-bold text-[#17152F]">
                    {category.name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#211D38]/60">
                    {category.description}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED LISTINGS (Asymmetric Editorial Spotlight) */}
      <section className="border-t border-[#17152F]/8 bg-white/60 py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold text-[#5B45B8]">
                Editorial Spotlight
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
                Featured Listings
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/explore')}
              className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#17152F] underline decoration-[#A78BFA] underline-offset-4 sm:self-auto"
            >
              <span>Browse everything</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))
              : featuredListings.map((listing, idx) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    featuredWide={idx === 0}
                    index={idx}
                  />
                ))}
          </div>
        </div>
      </section>

      {/* 4. RECENTLY ADDED LISTINGS */}
      <section className="border-t border-[#17152F]/8 py-16 lg:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold text-[#5B45B8]">
                Latest Arrivals
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
                Recently Added Listings
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#EDE7FF]/75 p-1">
              {[
                { id: 'all', label: 'All Recent' },
                { id: 'product', label: 'Products' },
                { id: 'service', label: 'Services' },
                { id: 'bengaluru', label: 'Bengaluru' },
                { id: 'mumbai', label: 'Mumbai' },
              ].map((tab) => {
                const active = quickFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() =>
                      setQuickFilter(tab.id as typeof quickFilter)
                    }
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#17152F] text-[#F8F5FF] shadow-sm'
                        : 'text-[#211D38]/75 hover:text-[#17152F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <ListingCardSkeleton key={i} />
                ))
              : recentListings.map((listing, idx) => (
                  <ListingCard key={listing.id} listing={listing} index={idx} />
                ))}
          </div>

          <div className="mt-10 flex justify-center">
            <MagneticButton
              type="button"
              onClick={() => navigate('/explore')}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-[#17152F] px-7 py-3.5 text-sm font-bold text-[#F8F5FF] shadow-[0_14px_34px_rgba(23,21,47,0.18)] ring-1 ring-[#A78BFA]/30 transition-colors hover:bg-[#231F49]"
            >
              <span>Explore All Listings</span>
              <ArrowRight className="h-4 w-4 text-[#A78BFA]" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* 5. POST AN AD CALLOUT */}
      <section className="mx-auto max-w-[1320px] px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="bg-midnight-grid relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#17152F] via-[#221E48] to-[#131128] p-8 text-[#F8F5FF] shadow-[0_26px_70px_rgba(23,21,47,0.28)] sm:p-12 lg:p-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#A78BFA]/25 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 right-36 h-48 w-48 rounded-full bg-[#FF6B8A]/25 blur-3xl"
          />

          <div className="relative grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-[#A78BFA]">
                Local Selling & Services
              </p>
              <h2 className="font-display mt-2 text-balance text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl lg:text-5xl">
                Ready to list an item or offer your expertise?
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#EDE7FF]/75 sm:text-base">
                Create a complete listing in four guided steps with location
                hierarchy, INR pricing, and image preview.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
              <MagneticButton
                type="button"
                onClick={() => navigate('/post-ad')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] px-6 py-3.5 text-sm font-bold text-[#17152F] shadow-lg"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Post an Ad</span>
              </MagneticButton>
              <button
                type="button"
                onClick={() => navigate('/locations')}
                className="inline-flex items-center justify-center rounded-xl border border-white/20 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Browse Cities
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
