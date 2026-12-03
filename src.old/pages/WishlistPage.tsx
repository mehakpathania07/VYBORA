import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Heart } from 'lucide-react';
import { ListingCard, ListingCardSkeleton } from '../components/ListingCard';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { marketplaceApi } from '../services/api';
import type { Listing } from '../types/marketplace';

export function WishlistPage() {
  const { wishlistIds, navigate, listingsVersion } = useMarketplace();
  const [savedListings, setSavedListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    marketplaceApi.getListings().then((res) => {
      if (active) {
        setSavedListings(
          res.data.filter((item) => wishlistIds.includes(item.id))
        );
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [wishlistIds, listingsVersion]);

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#17152F]/10 pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-xs font-semibold text-[#5B45B8]">
            Saved Collection
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
            Your Wishlist
          </h1>
          <p className="mt-2 text-sm text-[#211D38]/70">
            Keep track of products and local services you want to revisit.
          </p>
        </div>

        <p className="font-mono text-xs font-medium tabular-nums text-[#211D38]/60">
          {savedListings.length} saved items
        </p>
      </motion.div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : savedListings.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedListings.map((item, idx) => (
              <ListingCard key={item.id} listing={item} index={idx} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-[#17152F]/8">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE7FF] text-[#FF6B8A]">
              <Heart className="h-6 w-6" />
            </span>
            <h2 className="font-display mt-4 text-2xl font-bold text-[#17152F]">
              Your wishlist is empty
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#211D38]/65">
              Tap the heart icon on any listing across VYBORA to bookmark it
              here.
            </p>
            <MagneticButton
              type="button"
              onClick={() => navigate('/explore')}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#17152F] px-6 py-3 text-sm font-bold text-[#F8F5FF] hover:bg-[#231F49]"
            >
              <span>Explore Marketplace</span>
              <ArrowRight className="h-4 w-4 text-[#A78BFA]" />
            </MagneticButton>
          </div>
        )}
      </div>
    </div>
  );
}
