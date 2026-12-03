import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  CATEGORIES,
  LOCATION_HIERARCHY,
  STUDIO_IMAGE_PRESETS,
} from '../data/mockData';
import { API_CONFIG, formatINR, marketplaceApi } from '../services/api';
import type { CategorySlug, Listing, ListingType } from '../types/marketplace';

interface FormState {
  type: ListingType | '';
  name: string;
  detail: string;
  categorySlug: CategorySlug | '';
  subcategory: string;
  country: string;
  state: string;
  city: string;
  area: string;
  price: string;
  imageUrl: string;
}

const STEPS = [
  { id: 1, title: 'Type & Title' },
  { id: 2, title: 'Category & Price' },
  { id: 3, title: 'Location' },
  { id: 4, title: 'Photo & Review' },
];

export function PostAdPage({ editListingId }: { editListingId?: number }) {
  const { navigate, user, addToast, bumpListingsVersion } = useMarketplace();
  const isEditing = Boolean(editListingId);

  const [step, setStep] = useState(1);
  const [loadingExisting, setLoadingExisting] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [savedListing, setSavedListing] = useState<Listing | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>(
    {}
  );

  const [form, setForm] = useState<FormState>({
    type: 'product',
    name: '',
    detail: '',
    categorySlug: '',
    subcategory: '',
    country: 'India',
    state: 'Karnataka',
    city: 'Bengaluru',
    area: '',
    price: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (!editListingId || !user) return;
    let active = true;
    setLoadingExisting(true);
    marketplaceApi.getListingById(editListingId).then((res) => {
      if (!active) return;
      if (!res.data) {
        addToast({
          title: 'Listing not found for editing',
          variant: 'error',
        });
        navigate('/my-listings');
        return;
      }
      if (res.data.userId !== user.id) {
        addToast({
          title: 'Access denied',
          description: 'You can only edit listings owned by your account.',
          variant: 'error',
        });
        navigate('/my-listings');
        return;
      }

      setForm({
        type: res.data.type,
        name: res.data.name,
        detail: res.data.detail,
        categorySlug: res.data.categorySlug,
        subcategory: res.data.subcategory,
        country: res.data.country,
        state: res.data.state,
        city: res.data.city,
        area: res.data.area,
        price: String(res.data.price),
        imageUrl: res.data.imageUrl || '',
      });
      setLoadingExisting(false);
    });
    return () => {
      active = false;
    };
  }, [editListingId, user, addToast, navigate]);

  const selectedCategory = CATEGORIES.find(
    (c) => c.slug === form.categorySlug
  );
  const selectedCountry = LOCATION_HIERARCHY.find(
    (c) => c.name === form.country
  );
  const states = selectedCountry?.states ?? [];
  const selectedState = states.find((s) => s.name === form.state);
  const cities = selectedState?.cities ?? [];
  const selectedCity = cities.find((c) => c.name === form.city);
  const areaSuggestions = selectedCity?.areas ?? [];

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validateStep = (targetStep: number): boolean => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};

    if (targetStep === 1) {
      if (!form.type) nextErrors.type = 'Please select Product or Service.';
      if (form.name.trim().length < 4) {
        nextErrors.name = 'Name must be at least 4 characters.';
      }
      if (form.detail.trim().length < 15) {
        nextErrors.detail = 'Please provide at least 15 characters of detail.';
      }
    }

    if (targetStep === 2) {
      if (!form.categorySlug) nextErrors.categorySlug = 'Please select a category.';
      if (!form.subcategory)
        nextErrors.subcategory = 'Please select a subcategory.';
      const numericPrice = Number(form.price);
      if (!form.price || Number.isNaN(numericPrice) || numericPrice <= 0) {
        nextErrors.price = 'Enter a valid price greater than 0 INR.';
      }
    }

    if (targetStep === 3) {
      if (!form.country.trim()) nextErrors.country = 'Please select a country.';
      if (!form.state.trim()) nextErrors.state = 'Please select a state.';
      if (!form.city.trim()) nextErrors.city = 'Please select a city.';
      if (form.area.trim().length < 2) {
        nextErrors.area = 'Please enter an area / locality.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const handlePrev = () => {
    setStep((s) => Math.max(1, s - 1));
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast({
        title: 'Unsupported file type',
        description: 'Please upload a JPG, PNG, or WebP image.',
        variant: 'error',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateField('imageUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!validateStep(1) || !validateStep(2) || !validateStep(3)) {
      addToast({
        title: 'Missing required details',
        description: 'Please review the previous steps.',
        variant: 'error',
      });
      return;
    }

    setSubmitting(true);
    try {
      const cat = CATEGORIES.find((c) => c.slug === form.categorySlug)!;
      const payload = {
        type: form.type as ListingType,
        name: form.name,
        detail: form.detail,
        category: cat.name,
        categorySlug: cat.slug,
        subcategory: form.subcategory,
        country: form.country,
        state: form.state,
        city: form.city,
        area: form.area,
        price: Number(form.price),
        imageUrl: form.imageUrl || undefined,
      };

      if (editListingId) {
        const res = await marketplaceApi.updateListing(
          editListingId,
          payload,
          user
        );
        bumpListingsVersion();
        setSavedListing(res.data);
        addToast({
          title: 'Listing updated',
          description: res.data.name,
          variant: 'success',
        });
      } else {
        const res = await marketplaceApi.createListing(payload, user);
        bumpListingsVersion();
        setSavedListing(res.data);
        addToast({
          title: API_CONFIG.isLaravelConnected
            ? 'Listing saved to database'
            : 'Listing added to active session',
          description: res.data.name,
          variant: 'success',
        });
      }
    } catch (err) {
      addToast({
        title: 'Submission failed',
        description:
          err instanceof Error ? err.message : 'Unable to save listing',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingExisting) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-[#EDE7FF]" />
      </div>
    );
  }

  if (savedListing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-white p-8 text-center shadow-[0_22px_58px_rgba(23,21,47,0.12)] ring-1 ring-[#17152F]/10 sm:p-12"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 20, delay: 0.1 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A78BFA] to-[#FF6B8A] text-[#17152F]"
          >
            <CheckCircle2 className="h-8 w-8" />
          </motion.div>

          <p className="mt-5 text-xs font-semibold text-[#5B45B8]">
            {isEditing ? 'Changes Saved' : 'Listing Published'}
          </p>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-[#17152F]">
            {isEditing
              ? 'Your listing has been updated!'
              : 'Your listing is live on VYBORA!'}
          </h1>
          <p className="mt-2.5 text-sm text-[#211D38]/70">
            <strong className="text-[#17152F]">{savedListing.name}</strong> is
            now visible on the marketplace frontend for{' '}
            {savedListing.city}.{' '}
            {!API_CONFIG.isLaravelConnected &&
              'Connect your Laravel + MySQL backend via VITE_API_BASE_URL for permanent server database storage.'}
          </p>

          <div className="mt-7 rounded-2xl bg-[#F8F5FF] p-4 text-left ring-1 ring-[#17152F]/8">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#211D38]/60">
                  {savedListing.category} · {savedListing.subcategory}
                </p>
                <p className="font-display mt-0.5 font-bold text-[#17152F]">
                  {savedListing.name}
                </p>
                <p className="mt-0.5 text-xs text-[#211D38]/65">
                  {savedListing.area}, {savedListing.city},{' '}
                  {savedListing.state}, {savedListing.country}
                </p>
              </div>
              <p className="font-mono text-lg font-bold tabular-nums text-[#5B45B8]">
                {formatINR(savedListing.price)}
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => navigate(`/listing/${savedListing.id}`)}
              className="rounded-xl bg-[#17152F] px-6 py-3 text-sm font-bold text-[#F8F5FF] hover:bg-[#231F49]"
            >
              View Listing
            </button>
            <button
              type="button"
              onClick={() => navigate('/my-listings')}
              className="rounded-xl bg-[#EDE7FF] px-6 py-3 text-sm font-semibold text-[#17152F] hover:bg-[#DFD4FF]"
            >
              Go to My Listings
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#5B45B8]">
          {isEditing ? 'Edit Existing Listing' : 'Guided Listing Submission'}
        </p>
        <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
          {isEditing ? 'Edit Your Ad' : 'Post an Ad on VYBORA'}
        </h1>
        <p className="mt-2 text-sm text-[#211D38]/70">
          {isEditing
            ? 'Update your listing details, pricing, location, or imagery.'
            : 'Publish a product or local service in four guided steps.'}
        </p>
      </div>

      {/* Multi-Step Progress Indicator */}
      <div className="mb-8">
        <div className="grid grid-cols-4 gap-2 sm:gap-4">
          {STEPS.map((s) => {
            const done = step > s.id;
            const active = step === s.id;
            return (
              <div key={s.id} className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                      done
                        ? 'bg-[#A78BFA] text-[#17152F]'
                        : active
                          ? 'bg-[#17152F] text-[#A78BFA]'
                          : 'bg-[#EDE7FF] text-[#211D38]/55'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : s.id}
                  </span>
                  <span
                    className={`hidden truncate text-xs font-semibold sm:inline ${
                      active || done ? 'text-[#17152F]' : 'text-[#211D38]/50'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDE7FF]">
                  <motion.div
                    initial={false}
                    animate={{ width: done || active ? '100%' : '0%' }}
                    transition={{ duration: 0.3 }}
                    className={`h-full rounded-full ${
                      done
                        ? 'bg-[#A78BFA]'
                        : 'bg-gradient-to-r from-[#17152F] to-[#A78BFA]'
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-3xl bg-white p-6 shadow-[0_16px_44px_rgba(23,21,47,0.06)] ring-1 ring-[#17152F]/8 sm:p-9"
      >
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#17152F]">
                  1. Product or Service & Details
                </h2>
                <p className="mt-1 text-xs text-[#211D38]/60">
                  Choose whether you are listing a physical item or offering a
                  service.
                </p>
              </div>

              <div>
                <label
                  htmlFor="ad-type"
                  className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                >
                  Product/Service *
                </label>
                <select
                  id="ad-type"
                  value={form.type}
                  onChange={(e) =>
                    updateField('type', e.target.value as ListingType)
                  }
                  className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm font-medium text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                >
                  <option value="product">Product</option>
                  <option value="service">Service</option>
                </select>
                {errors.type && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                    {errors.type}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ad-name"
                  className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                >
                  Name *
                </label>
                <input
                  id="ad-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="e.g., MacBook Air M2 or Piano Lessons"
                  className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] placeholder:text-[#211D38]/40 focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ad-detail"
                  className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                >
                  Detail *
                </label>
                <textarea
                  id="ad-detail"
                  rows={5}
                  value={form.detail}
                  onChange={(e) => updateField('detail', e.target.value)}
                  placeholder="Describe condition, specifications, dimensions, or service scope..."
                  className="w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] p-4 text-sm text-[#211D38] placeholder:text-[#211D38]/40 focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                />
                {errors.detail && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                    {errors.detail}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#17152F]">
                  2. Category, Subcategory & Price
                </h2>
                <p className="mt-1 text-xs text-[#211D38]/60">
                  Classify your listing so buyers can filter directly to it.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ad-category"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    Category *
                  </label>
                  <select
                    id="ad-category"
                    value={form.categorySlug}
                    onChange={(e) => {
                      updateField(
                        'categorySlug',
                        e.target.value as CategorySlug
                      );
                      updateField('subcategory', '');
                    }}
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {errors.categorySlug && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.categorySlug}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ad-subcategory"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    Subcategory *
                  </label>
                  <select
                    id="ad-subcategory"
                    disabled={!selectedCategory}
                    value={form.subcategory}
                    onChange={(e) => updateField('subcategory', e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none disabled:opacity-55"
                  >
                    <option value="">Select Subcategory</option>
                    {selectedCategory?.subcategories.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                  {errors.subcategory && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.subcategory}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="ad-price"
                  className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                >
                  Price (INR ₹) *
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm font-bold text-[#5B45B8]">
                    ₹
                  </span>
                  <input
                    id="ad-price"
                    type="number"
                    min={1}
                    value={form.price}
                    onChange={(e) => updateField('price', e.target.value)}
                    placeholder="25000"
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] pl-9 pr-4 font-mono text-sm tabular-nums text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  />
                </div>
                {form.price && Number(form.price) > 0 && (
                  <p className="mt-1.5 font-mono text-xs text-[#211D38]/65">
                    Formatted price: {formatINR(Number(form.price))}
                  </p>
                )}
                {errors.price && (
                  <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                    {errors.price}
                  </p>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#17152F]">
                  3. Location Hierarchy
                </h2>
                <p className="mt-1 text-xs text-[#211D38]/60">
                  Help nearby people discover your listing.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ad-country"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    Country *
                  </label>
                  <select
                    id="ad-country"
                    value={form.country}
                    onChange={(e) => {
                      const nextCountry = LOCATION_HIERARCHY.find(
                        (c) => c.name === e.target.value
                      );
                      const firstState = nextCountry?.states[0];
                      const firstCity = firstState?.cities[0];
                      setForm((prev) => ({
                        ...prev,
                        country: e.target.value,
                        state: firstState?.name || '',
                        city: firstCity?.name || '',
                        area: '',
                      }));
                    }}
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  >
                    {LOCATION_HIERARCHY.map((c) => (
                      <option key={c.code} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {errors.country && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.country}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ad-state"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    State *
                  </label>
                  <select
                    id="ad-state"
                    value={form.state}
                    onChange={(e) => {
                      const nextState = states.find(
                        (s) => s.name === e.target.value
                      );
                      setForm((prev) => ({
                        ...prev,
                        state: e.target.value,
                        city: nextState?.cities[0]?.name || '',
                        area: '',
                      }));
                    }}
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select State</option>
                    {states.map((st) => (
                      <option key={st.code} value={st.name}>
                        {st.name}
                      </option>
                    ))}
                  </select>
                  {errors.state && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.state}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ad-city"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    City *
                  </label>
                  <select
                    id="ad-city"
                    value={form.city}
                    onChange={(e) => updateField('city', e.target.value)}
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  >
                    <option value="">Select City</option>
                    {cities.map((ct) => (
                      <option key={ct.slug} value={ct.name}>
                        {ct.name}
                      </option>
                    ))}
                  </select>
                  {errors.city && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="ad-area"
                    className="mb-1.5 block text-xs font-semibold text-[#17152F]"
                  >
                    Area *
                  </label>
                  <input
                    id="ad-area"
                    type="text"
                    list="vybora-area-suggestions"
                    value={form.area}
                    onChange={(e) => updateField('area', e.target.value)}
                    placeholder="e.g., Indiranagar, Bandra West"
                    className="h-12 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                  />
                  <datalist id="vybora-area-suggestions">
                    {areaSuggestions.map((area) => (
                      <option key={area} value={area} />
                    ))}
                  </datalist>
                  {errors.area && (
                    <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                      {errors.area}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-display text-xl font-bold text-[#17152F]">
                  4. Upload Photo & Review
                </h2>
                <p className="mt-1 text-xs text-[#211D38]/60">
                  Add an image and review your listing details before submitting.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#17152F]">
                  Listing Image
                </label>

                {form.imageUrl ? (
                  <div className="relative overflow-hidden rounded-2xl border border-[#17152F]/12 bg-[#EDE7FF]">
                    <img
                      src={form.imageUrl}
                      alt="Uploaded listing preview"
                      className="h-56 w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => updateField('imageUrl', '')}
                      className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-xl bg-[#17152F] px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#FF6B8A]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#A78BFA]/55 bg-[#F8F5FF] px-6 py-8 text-center transition-colors hover:border-[#17152F] hover:bg-[#EDE7FF]/50">
                    <ImagePlus className="h-8 w-8 text-[#5B45B8]" />
                    <span className="mt-2 text-sm font-semibold text-[#17152F]">
                      Click to upload an image
                    </span>
                    <span className="mt-1 text-xs text-[#211D38]/55">
                      PNG, JPG, or WebP previewed directly in browser
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="hidden"
                    />
                  </label>
                )}

                <div className="mt-3">
                  <p className="mb-1.5 text-[11px] font-semibold text-[#211D38]/55">
                    Quick studio image presets:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateField('imageUrl', preset.url)}
                        className="rounded-lg bg-[#EDE7FF] px-3 py-1.5 text-xs font-medium text-[#17152F] hover:bg-[#A78BFA]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8F5FF] p-5 ring-1 ring-[#17152F]/8">
                <div className="flex items-center justify-between border-b border-[#17152F]/10 pb-3">
                  <span className="text-xs font-semibold text-[#5B45B8]">
                    Review Summary
                  </span>
                  <span className="font-mono text-base font-bold tabular-nums text-[#17152F]">
                    {formatINR(Number(form.price || 0))}
                  </span>
                </div>
                <dl className="mt-3 grid gap-2.5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[#211D38]/55">Name & Type</dt>
                    <dd className="font-semibold text-[#17152F]">
                      {form.name} ({form.type})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#211D38]/55">Category</dt>
                    <dd className="font-semibold text-[#17152F]">
                      {selectedCategory?.name} · {form.subcategory}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#211D38]/55">Location</dt>
                    <dd className="font-semibold text-[#17152F]">
                      {form.area}, {form.city}, {form.state}, {form.country}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-[#211D38]/55">Detail</dt>
                    <dd className="mt-0.5 line-clamp-3 text-xs leading-relaxed text-[#211D38]/80">
                      {form.detail}
                    </dd>
                  </div>
                </dl>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#17152F]/10 pt-6">
          <button
            type="button"
            disabled={step === 1}
            onClick={handlePrev}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#17152F]/15 px-5 text-sm font-semibold text-[#211D38] transition-colors hover:bg-[#EDE7FF] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          {step < 4 ? (
            <MagneticButton
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#17152F] px-6 text-sm font-bold text-[#F8F5FF] transition-colors hover:bg-[#231F49]"
            >
              <span>Next Step</span>
              <ArrowRight className="h-4 w-4 text-[#A78BFA]" />
            </MagneticButton>
          ) : (
            <MagneticButton
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] px-7 text-sm font-bold text-[#17152F] shadow-sm disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isEditing ? 'Saving...' : 'Submitting...'}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>{isEditing ? 'Save Changes' : 'Submit Listing'}</span>
                </>
              )}
            </MagneticButton>
          )}
        </div>
      </form>
    </div>
  );
}
