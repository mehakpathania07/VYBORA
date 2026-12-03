import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, RotateCcw } from 'lucide-react';
import { FilterBar } from '../components/FilterBar';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATEGORIES, LOCATION_HIERARCHY } from '../data/mockData';
import { marketplaceApi } from '../services/api';
import type { Listing, ListingFilters } from '../types/marketplace';

interface ListingsPageProps {
  mode: 'explore' | 'categories' | 'category' | 'locations' | 'city' | 'city-category';
  categorySlug?: string;
  citySlug?: string;
}

const ALL_CITIES = LOCATION_HIERARCHY.flatMap((country) =>
  country.states.flatMap((state) =>
    state.cities.map((city) => ({
      ...city,
      stateName: state.name,
      countryName: country.name,
    }))
  )
);

export function ListingsPage({
  mode,
  categorySlug,
  citySlug,
}: ListingsPageProps) {
  const { navigate, pendingFilters, clearPendingFilters, listingsVersion } =
    useMarketplace();

  const [filters, setFilters] = useState<ListingFilters>(() => ({
    query: '',
    type: 'all',
    categorySlug: categorySlug || 'all',
    subcategory: 'all',
    country: 'all',
    state: 'all',
    city: citySlug || 'all',
    area: 'all',
    minPrice: '',
    maxPrice: '',
    sortBy: 'newest',
  }));

  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFilters((prev) => {
      const next: ListingFilters = {
        ...prev,
        categorySlug: categorySlug || (pendingFilters?.categorySlug ?? 'all'),
        city: citySlug || (pendingFilters?.city ?? 'all'),
      };
      if (pendingFilters) {
        if (pendingFilters.query !== undefined) next.query = pendingFilters.query;
        if (pendingFilters.type !== undefined) next.type = pendingFilters.type;
        if (pendingFilters.country !== undefined)
          next.country = pendingFilters.country;
        if (pendingFilters.state !== undefined) next.state = pendingFilters.state;
        if (pendingFilters.city !== undefined) next.city = pendingFilters.city;
      }
      return next;
    });

    if (pendingFilters) {
      clearPendingFilters();
    }
  }, [categorySlug, citySlug, pendingFilters, clearPendingFilters]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    marketplaceApi.getListings(filters).then((res) => {
      if (active) {
        setListings(res.data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [filters, listingsVersion]);

  const activeCategory = CATEGORIES.find(
    (c) => c.slug === (categorySlug || filters.categorySlug)
  );
  const activeCity = ALL_CITIES.find(
    (c) => c.slug === (citySlug || filters.city)
  );

  const pageHeading = (() => {
    if (mode === 'city-category' && activeCity && activeCategory) {
      return `${activeCategory.name} in ${activeCity.name}`;
    }
    if (mode === 'category' && activeCategory) {
      return activeCategory.name;
    }
    if (mode === 'city' && activeCity) {
      return `Marketplace in ${activeCity.name}`;
    }
    if (mode === 'categories') {
      return 'Browse by Category';
    }
    if (mode === 'locations') {
      return 'Browse by City & Location';
    }
    return 'Explore All Listings';
  })();

  const pageSubtitle = (() => {
    if (mode === 'city-category' && activeCity && activeCategory) {
      return `Showing ${activeCategory.name.toLowerCase()} listings across ${activeCity.name}, ${activeCity.stateName}.`;
    }
    if (mode === 'category' && activeCategory) {
      return activeCategory.description;
    }
    if (mode === 'city' && activeCity) {
      return `Discover local products and services across ${activeCity.areas.join(', ')}.`;
    }
    if (mode === 'categories') {
      return 'Select a department below or combine filters to discover local listings.';
    }
    if (mode === 'locations') {
      return 'Pick a city to explore nearby listings or combine with a category filter.';
    }
    return 'Search and filter local products and services across India.';
  })();

  const handleReset = () => {
    setFilters({
      query: '',
      type: 'all',
      categorySlug: categorySlug || 'all',
      subcategory: 'all',
      country: 'all',
      state: 'all',
      city: citySlug || 'all',
      area: 'all',
      minPrice: '',
      maxPrice: '',
      sortBy: 'newest',
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#211D38]/60">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1 text-[#17152F] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>Marketplace</span>
          {activeCity && (
            <>
              <span aria-hidden="true">/</span>
              <button
                type="button"
                onClick={() => navigate(`/city/${activeCity.slug}`)}
                className="hover:text-[#17152F] hover:underline"
              >
                {activeCity.name}
              </button>
            </>
          )}
          {activeCategory && (
            <>
              <span aria-hidden="true">/</span>
              <span className="text-[#17152F]">{activeCategory.name}</span>
            </>
          )}
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl lg:text-5xl">
              {pageHeading}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#211D38]/70 sm:text-base">
              {pageSubtitle}
            </p>
          </div>
          <p className="font-mono text-xs font-medium tabular-nums text-[#211D38]/60">
            {loading ? 'Loading listings...' : `${listings.length} listings shown`}
          </p>
        </div>
      </motion.div>

      {/* Category Navigation Strip */}
      {(mode === 'categories' ||
        mode === 'category' ||
        mode === 'city' ||
        mode === 'city-category') && (
        <div className="mt-7">
          <p className="mb-2.5 text-xs font-semibold text-[#211D38]/60">
            {activeCity
              ? `Filter ${activeCity.name} by Category`
              : 'Jump to Category'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(activeCity ? `/city/${activeCity.slug}` : '/explore')
              }
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                !categorySlug
                  ? 'bg-[#17152F] text-[#A78BFA]'
                  : 'bg-white text-[#211D38] ring-1 ring-[#17152F]/12 hover:bg-[#EDE7FF]'
              }`}
            >
              All Categories
            </button>
            {CATEGORIES.map((cat) => {
              const isSelected = categorySlug === cat.slug;
              const targetPath = activeCity
                ? `/city/${activeCity.slug}/category/${cat.slug}`
                : `/category/${cat.slug}`;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate(targetPath)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#17152F] text-[#A78BFA]'
                      : 'bg-white text-[#211D38] ring-1 ring-[#17152F]/12 hover:bg-[#EDE7FF]'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* City Navigation Strip */}
      {(mode === 'locations' ||
        mode === 'city' ||
        mode === 'category' ||
        mode === 'city-category') && (
        <div className="mt-5">
          <p className="mb-2.5 text-xs font-semibold text-[#211D38]/60">
            {activeCategory
              ? `Explore ${activeCategory.name} by City`
              : 'Jump to City'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(
                  activeCategory ? `/category/${activeCategory.slug}` : '/explore'
                )
              }
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                !citySlug
                  ? 'bg-[#A78BFA] text-[#17152F]'
                  : 'bg-white text-[#211D38] ring-1 ring-[#17152F]/12 hover:bg-[#EDE7FF]'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>All Cities</span>
            </button>
            {ALL_CITIES.map((ct) => {
              const isSelected = citySlug === ct.slug;
              const targetPath = activeCategory
                ? `/city/${ct.slug}/category/${activeCategory.slug}`
                : `/city/${ct.slug}`;
              return (
                <button
                  key={ct.slug}
                  type="button"
                  onClick={() => navigate(targetPath)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'bg-[#A78BFA] text-[#17152F]'
                      : 'bg-white text-[#211D38] ring-1 ring-[#17152F]/12 hover:bg-[#EDE7FF]'
                  }`}
                >
                  {ct.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-7">
        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={handleReset}
          lockCategory={mode === 'category' || mode === 'city-category'}
          lockCity={mode === 'city' || mode === 'city-category'}
        />
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <ListingCardSkeleton key={idx} />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {listings.map((item, idx) => (
              <ListingCard key={item.id} listing={item} index={idx} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-[#17152F]/8"
          >
            <p className="font-display text-2xl font-bold text-[#17152F]">
              No matching listings found
            </p>
            <p className="mt-2 max-w-md text-sm text-[#211D38]/65">
              Try widening your price range, clearing the area filter, or
              exploring all categories and cities.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 rounded-xl bg-[#17152F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#231F49]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Clear Filters</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/explore')}
                className="rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-bold text-[#17152F] hover:bg-[#B9A3FC]"
              >
                Explore All Listings
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
