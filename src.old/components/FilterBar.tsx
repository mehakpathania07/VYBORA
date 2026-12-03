import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { CATEGORIES, LOCATION_HIERARCHY } from '../data/mockData';
import type { ListingFilters, ListingType } from '../types/marketplace';

interface FilterBarProps {
  filters: ListingFilters;
  onChange: (next: ListingFilters) => void;
  onReset: () => void;
  lockCategory?: boolean;
  lockCity?: boolean;
}

export function FilterBar({
  filters,
  onChange,
  onReset,
  lockCategory = false,
  lockCity = false,
}: FilterBarProps) {
  const selectedCategory = CATEGORIES.find(
    (c) => c.slug === filters.categorySlug
  );
  const subcategories = selectedCategory?.subcategories ?? [];

  const selectedCountry = LOCATION_HIERARCHY.find(
    (c) => c.name === (filters.country || 'India')
  );
  const states = selectedCountry?.states ?? [];

  const selectedState = states.find((s) => s.name === filters.state);
  const cities = selectedState
    ? selectedState.cities
    : states.flatMap((s) => s.cities);

  const selectedCityNode = cities.find(
    (c) =>
      c.name.toLowerCase() === (filters.city || '').toLowerCase() ||
      c.slug === (filters.city || '').toLowerCase()
  );
  const areas = selectedCityNode?.areas ?? [];

  const update = (patch: Partial<ListingFilters>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <div className="rounded-3xl bg-white p-5 shadow-[0_6px_28px_rgba(23,21,47,0.05)] ring-1 ring-[#17152F]/8 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#17152F]/8 pb-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#17152F]">
          <SlidersHorizontal className="h-4 w-4 text-[#A78BFA]" />
          <span>Refine Listings</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-[#EDE7FF]/70 p-1">
            {(['all', 'product', 'service'] as Array<ListingType | 'all'>).map(
              (t) => {
                const active = (filters.type || 'all') === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update({ type: t })}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#17152F] text-[#F8F5FF] shadow-sm'
                        : 'text-[#211D38]/70 hover:text-[#17152F]'
                    }`}
                  >
                    {t === 'all' ? 'All Types' : `${t}s`}
                  </button>
                );
              }
            )}
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#211D38]/70 transition-colors hover:bg-[#EDE7FF] hover:text-[#17152F]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Search Products or Services
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#211D38]/45" />
            <input
              type="text"
              value={filters.query || ''}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="MacBook, Royal Enfield, tutoring, Indiranagar..."
              className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] pl-10 pr-4 text-sm text-[#211D38] placeholder:text-[#211D38]/45 transition-colors focus:border-[#A78BFA] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Category
          </label>
          <select
            disabled={lockCategory}
            value={filters.categorySlug || 'all'}
            onChange={(e) =>
              update({ categorySlug: e.target.value, subcategory: 'all' })
            }
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-60"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Subcategory
          </label>
          <select
            disabled={!selectedCategory}
            value={filters.subcategory || 'all'}
            onChange={(e) => update({ subcategory: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-55"
          >
            <option value="all">All Subcategories</option>
            {subcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Country
          </label>
          <select
            disabled={lockCity}
            value={filters.country || 'all'}
            onChange={(e) =>
              update({
                country: e.target.value,
                state: 'all',
                city: 'all',
                area: 'all',
              })
            }
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-60"
          >
            <option value="all">All Countries</option>
            {LOCATION_HIERARCHY.map((country) => (
              <option key={country.code} value={country.name}>
                {country.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            State
          </label>
          <select
            disabled={lockCity}
            value={filters.state || 'all'}
            onChange={(e) =>
              update({ state: e.target.value, city: 'all', area: 'all' })
            }
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-60"
          >
            <option value="all">All States</option>
            {states.map((st) => (
              <option key={st.code} value={st.name}>
                {st.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            City
          </label>
          <select
            disabled={lockCity}
            value={filters.city || 'all'}
            onChange={(e) => update({ city: e.target.value, area: 'all' })}
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-60"
          >
            <option value="all">All Cities</option>
            {cities.map((ct) => (
              <option key={ct.slug} value={ct.slug}>
                {ct.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Area / Locality
          </label>
          <select
            disabled={areas.length === 0}
            value={filters.area || 'all'}
            onChange={(e) => update({ area: e.target.value })}
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-55"
          >
            <option value="all">All Areas</option>
            {areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Min Price (INR)
          </label>
          <input
            type="number"
            min={0}
            value={filters.minPrice || ''}
            onChange={(e) => update({ minPrice: e.target.value })}
            placeholder="₹ 0"
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm tabular-nums text-[#211D38] placeholder:text-[#211D38]/45 focus:border-[#A78BFA] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Max Price (INR)
          </label>
          <input
            type="number"
            min={0}
            value={filters.maxPrice || ''}
            onChange={(e) => update({ maxPrice: e.target.value })}
            placeholder="₹ 2,00,000"
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm tabular-nums text-[#211D38] placeholder:text-[#211D38]/45 focus:border-[#A78BFA] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-[#211D38]/70">
            Sort Order
          </label>
          <select
            value={filters.sortBy || 'newest'}
            onChange={(e) =>
              update({
                sortBy: e.target.value as ListingFilters['sortBy'],
              })
            }
            className="h-11 w-full rounded-xl border border-[#17152F]/12 bg-[#F8F5FF] px-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
          >
            <option value="newest">Newest Listed First</option>
            <option value="price_asc">Price: Low to High (INR)</option>
            <option value="price_desc">Price: High to Low (INR)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
