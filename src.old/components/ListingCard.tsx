import { motion } from 'motion/react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR } from '../services/api';
import type { Listing } from '../types/marketplace';
import { ListingArtwork } from './ListingArtwork';
import { TiltSurface } from './MouseEffects';

interface ListingCardProps {
  listing: Listing;
  featuredWide?: boolean;
  index?: number;
}

export function ListingCard({
  listing,
  featuredWide = false,
  index = 0,
}: ListingCardProps) {
  const { navigate, isWishlisted, toggleWishlist } = useMarketplace();
  const saved = isWishlisted(listing.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.44,
        delay: Math.min(index * 0.05, 0.25),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={featuredWide ? 'md:col-span-2' : ''}
    >
      <TiltSurface
        className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_6px_26px_rgba(23,21,47,0.06)] ring-1 ring-[#17152F]/8 transition-shadow duration-300 hover:shadow-[0_22px_52px_rgba(23,21,47,0.14)] ${
          featuredWide ? 'md:flex-row' : ''
        }`}
      >
        <div
          onClick={() => navigate(`/listing/${listing.id}`)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              navigate(`/listing/${listing.id}`);
            }
          }}
          aria-label={`View ${listing.name}`}
          className={`relative cursor-pointer overflow-hidden bg-[#EDE7FF] ${
            featuredWide
              ? 'aspect-[4/3] w-full md:aspect-auto md:w-[52%]'
              : 'aspect-[4/3] w-full'
          }`}
        >
          <ListingArtwork
            listing={listing}
            className="h-full w-full"
            imageClassName="transition-transform duration-500 ease-out group-hover:scale-105"
          />

          <motion.button
            type="button"
            whileTap={{ scale: 0.8 }}
            animate={saved ? { scale: [1, 1.28, 1] } : { scale: 1 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(listing.id, listing.name);
            }}
            aria-label={
              saved
                ? `Remove ${listing.name} from wishlist`
                : `Save ${listing.name} to wishlist`
            }
            className={`absolute right-3.5 top-3.5 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full shadow-md transition-colors ${
              saved
                ? 'bg-[#FF6B8A] text-white'
                : 'bg-white/90 text-[#17152F] backdrop-blur-md hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
          </motion.button>
        </div>

        <div
          className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
            featuredWide ? 'md:p-7' : ''
          }`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#211D38]/60">
              <span>{listing.category}</span>
              <span aria-hidden="true">·</span>
              <span>{listing.subcategory}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{listing.type}</span>
            </div>

            <h3
              onClick={() => navigate(`/listing/${listing.id}`)}
              className={`font-display mt-2 cursor-pointer font-bold leading-snug text-[#17152F] transition-colors group-hover:text-[#5B45B8] ${
                featuredWide ? 'text-xl sm:text-2xl' : 'text-lg'
              }`}
            >
              {listing.name}
            </h3>

            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#211D38]/70 sm:text-sm">
              {listing.detail}
            </p>
          </div>

          <div className="mt-5 border-t border-[#17152F]/8 pt-4">
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-lg font-semibold tabular-nums text-[#17152F] sm:text-xl">
                  {formatINR(listing.price)}
                  {listing.priceUnit && (
                    <span className="ml-1 font-sans text-xs font-normal text-[#211D38]/60">
                      {listing.priceUnit}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#211D38]/60">
                  {listing.area}, {listing.city}, {listing.state},{' '}
                  {listing.country}
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/listing/${listing.id}`)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#EDE7FF] px-3.5 py-2 text-xs font-semibold text-[#17152F] transition-colors group-hover:bg-[#A78BFA] group-hover:text-[#17152F]"
              >
                <span>View Details</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </TiltSurface>
    </motion.div>
  );
}

export function ListingCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#17152F]/8">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#EDE7FF]" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-32 animate-pulse rounded bg-[#EDE7FF]" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-[#EDE7FF]" />
        <div className="h-3 w-full animate-pulse rounded bg-[#EDE7FF]" />
        <div className="mt-4 flex items-center justify-between border-t border-[#17152F]/8 pt-4">
          <div className="space-y-1.5">
            <div className="h-5 w-24 animate-pulse rounded bg-[#EDE7FF]" />
            <div className="h-3 w-40 animate-pulse rounded bg-[#EDE7FF]" />
          </div>
          <div className="h-8 w-24 animate-pulse rounded-xl bg-[#EDE7FF]" />
        </div>
      </div>
    </div>
  );
}
