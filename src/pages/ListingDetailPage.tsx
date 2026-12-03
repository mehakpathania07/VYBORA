import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  Share2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ListingArtwork } from '../components/ListingArtwork';
import { ListingCard } from '../components/ListingCard';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, marketplaceApi } from '../services/api';
import type { Listing } from '../types/marketplace';

export function ListingDetailPage({ listingId }: { listingId: number }) {
  const { navigate, isWishlisted, toggleWishlist, addToast, listingsVersion } =
    useMarketplace();

  const [listing, setListing] = useState<Listing | null>(null);
  const [related, setRelated] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [messageText, setMessageText] = useState(
    'Hi, I saw your listing on VYBORA and would like to ask a few details.'
  );
  const [messageSent, setMessageSent] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setModalOpen(false);
    setMessageSent(false);

    marketplaceApi.getListingById(listingId).then(async (res) => {
      if (!active) return;
      setListing(res.data);
      if (res.data) {
        const relRes = await marketplaceApi.getListings({
          categorySlug: res.data.categorySlug,
        });
        if (active) {
          setRelated(
            relRes.data.filter((item) => item.id !== res.data?.id).slice(0, 3)
          );
        }
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [listingId, listingsVersion]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      addToast({
        title: 'Listing link copied',
        description: listing?.name,
        variant: 'success',
      });
    } catch {
      addToast({
        title: 'Ready to share',
        description: window.location.href,
        variant: 'info',
      });
    }
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !messageText.trim()) {
      addToast({
        title: 'Please complete all message fields',
        variant: 'error',
      });
      return;
    }
    setMessageSent(true);
    addToast({
      title: 'Inquiry prepared',
      description: `Addressed to ${listing?.seller.name}`,
      variant: 'success',
    });
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-[#EDE7FF] lg:col-span-7" />
          <div className="space-y-4 lg:col-span-5">
            <div className="h-5 w-40 animate-pulse rounded bg-[#EDE7FF]" />
            <div className="h-10 w-full animate-pulse rounded bg-[#EDE7FF]" />
            <div className="h-8 w-36 animate-pulse rounded bg-[#EDE7FF]" />
            <div className="h-44 w-full animate-pulse rounded-2xl bg-[#EDE7FF]" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold text-[#17152F]">
          Listing not found
        </h1>
        <p className="mt-2 text-sm text-[#211D38]/65">
          This listing could not be located.
        </p>
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="mt-6 rounded-xl bg-[#17152F] px-6 py-3 text-sm font-semibold text-white"
        >
          Back to Explore
        </button>
      </div>
    );
  }

  const saved = isWishlisted(listing.id);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#211D38]/60">
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="inline-flex items-center gap-1.5 text-[#17152F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Explore</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate(`/category/${listing.categorySlug}`)}
          className="hover:text-[#17152F] hover:underline"
        >
          {listing.category}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() =>
            navigate(`/city/${listing.citySlug}/category/${listing.categorySlug}`)
          }
          className="hover:text-[#17152F] hover:underline"
        >
          {listing.city}
        </button>
      </div>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8 lg:col-span-7"
        >
          <div className="overflow-hidden rounded-3xl bg-white p-2 shadow-[0_14px_42px_rgba(23,21,47,0.08)] ring-1 ring-[#17152F]/8">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <ListingArtwork listing={listing} className="h-full w-full" />
            </div>
          </div>

          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#17152F]/8 sm:p-8">
            <h2 className="font-display text-xl font-bold text-[#17152F]">
              Listing Details
            </h2>
            <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#211D38]/80">
              {listing.detail}
            </p>

            <div className="mt-8 border-t border-[#17152F]/10 pt-6">
              <h3 className="font-display text-sm font-bold text-[#17152F]">
                Specifications & Location
              </h3>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">Type</dt>
                  <dd className="mt-0.5 font-semibold capitalize text-[#17152F]">
                    {listing.type}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">
                    Category
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#17152F]">
                    {listing.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">
                    Subcategory
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#17152F]">
                    {listing.subcategory}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">
                    Country
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#17152F]">
                    {listing.country}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">
                    State
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#17152F]">
                    {listing.state}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-[#211D38]/55">
                    City & Area
                  </dt>
                  <dd className="mt-0.5 font-semibold text-[#17152F]">
                    {listing.area}, {listing.city}
                  </dd>
                </div>
              </dl>
            </div>
          </section>
        </motion.div>

        <motion.aside
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-5 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="rounded-3xl bg-white p-6 shadow-[0_16px_42px_rgba(23,21,47,0.08)] ring-1 ring-[#17152F]/10 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B45B8]">
              <span>{listing.category}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.subcategory}</span>
            </div>

            <h1 className="font-display mt-3 text-balance text-2xl font-bold leading-tight tracking-[-0.02em] text-[#17152F] sm:text-3xl">
              {listing.name}
            </h1>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold tabular-nums text-[#17152F] sm:text-4xl">
                {formatINR(listing.price)}
              </span>
              {listing.priceUnit && (
                <span className="text-sm font-medium text-[#211D38]/60">
                  {listing.priceUnit}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-[#211D38]/70">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#FF6B8A]" />
                {listing.area}, {listing.city}, {listing.state}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#A78BFA]" />
                Listed {listing.createdAt}
              </span>
            </div>

            <div className="mt-7 flex flex-col gap-3">
              <MagneticButton
                type="button"
                onClick={() => setModalOpen(true)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#17152F] to-[#2B245B] px-5 py-3 text-sm font-bold text-[#F8F5FF] shadow-sm ring-1 ring-[#A78BFA]/30 transition-colors hover:opacity-95"
              >
                <MessageSquare className="h-4 w-4 text-[#A78BFA]" />
                <span>Contact Seller</span>
              </MagneticButton>

              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => toggleWishlist(listing.id, listing.name)}
                  className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                    saved
                      ? 'border-[#FF6B8A] bg-[#FF6B8A]/10 text-[#17152F]'
                      : 'border-[#17152F]/15 bg-[#F8F5FF] text-[#211D38] hover:bg-[#EDE7FF]'
                  }`}
                >
                  <Heart
                    className={`h-4 w-4 ${
                      saved ? 'fill-[#FF6B8A] text-[#FF6B8A]' : ''
                    }`}
                  />
                  <span>{saved ? 'Saved' : 'Save Wishlist'}</span>
                </motion.button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-xs font-semibold text-[#211D38] transition-colors hover:bg-[#EDE7FF]"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share Link</span>
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#17152F] p-6 text-[#F8F5FF] shadow-lg ring-1 ring-[#A78BFA]/20">
            <p className="text-xs font-semibold text-[#A78BFA]">
              Seller Information
            </p>
            <div className="mt-4 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A78BFA] to-[#FF6B8A] font-display text-lg font-bold text-[#17152F]">
                {listing.seller.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="font-display truncate text-base font-bold text-white">
                  {listing.seller.name}
                </p>
                <p className="text-xs text-[#EDE7FF]/65">
                  {listing.seller.city} · Joined {listing.seller.memberSince}
                </p>
              </div>
            </div>
            <p className="mt-4 rounded-xl bg-white/8 px-3.5 py-2.5 text-xs leading-relaxed text-[#EDE7FF]/80">
              {listing.seller.responseNote}
            </p>
          </div>
        </motion.aside>
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-[#17152F]/10 pt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#17152F]">
              More in {listing.category}
            </h2>
            <button
              type="button"
              onClick={() => navigate(`/category/${listing.categorySlug}`)}
              className="text-xs font-semibold text-[#17152F] underline decoration-[#A78BFA] underline-offset-4"
            >
              See all
            </button>
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {related.map((item, idx) => (
              <ListingCard key={item.id} listing={item} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Contact Seller Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#17152F]/65 p-4 backdrop-blur-sm"
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-[#17152F]/10 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#5B45B8]">
                    Direct Inquiry
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[#17152F]">
                    Message {listing.seller.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="rounded-xl p-2 text-[#211D38]/60 hover:bg-[#EDE7FF] hover:text-[#17152F]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {messageSent ? (
                <div className="py-8 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-[#A78BFA]" />
                  <p className="font-display mt-3 text-lg font-bold text-[#17152F]">
                    Inquiry Prepared
                  </p>
                  <p className="mt-1.5 text-sm text-[#211D38]/70">
                    Connect your Laravel messaging endpoint to dispatch live
                    notifications to the seller.
                  </p>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="mt-6 rounded-xl bg-[#17152F] px-6 py-2.5 text-sm font-bold text-[#F8F5FF]"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleInquirySubmit} className="mt-5 space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#211D38]/75">
                      Your Name
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        type="text"
                        required
                        value={buyerName}
                        onChange={(e) => setBuyerName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] pl-10 pr-3 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#211D38]/75">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#211D38]/75">
                      Message
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      className="w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] p-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#17152F] to-[#2B245B] text-sm font-bold text-[#F8F5FF]"
                  >
                    <Send className="h-4 w-4 text-[#A78BFA]" />
                    <span>Send Inquiry</span>
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
