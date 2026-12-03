import { motion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  PauseCircle,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { ListingArtwork } from '../components/ListingArtwork';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { formatINR, marketplaceApi } from '../services/api';
import type { ListingStatus } from '../types/marketplace';

export function MyListingsPage() {
  const { userListings, navigate, bumpListingsVersion, addToast, user } =
    useMarketplace();

  if (!user) return null;

  const handleDelete = async (id: number, name: string) => {
    try {
      await marketplaceApi.deleteUserListing(id, user);
      bumpListingsVersion();
      addToast({
        title: 'Listing removed',
        description: name,
        variant: 'info',
      });
    } catch (err) {
      addToast({
        title: 'Action not allowed',
        description: err instanceof Error ? err.message : 'Unable to delete',
        variant: 'error',
      });
    }
  };

  const handleToggleStatus = async (
    id: number,
    currentStatus: ListingStatus
  ) => {
    const nextStatus: ListingStatus =
      currentStatus === 'active' ? 'paused' : 'active';
    try {
      await marketplaceApi.updateListingStatus(id, nextStatus, user);
      bumpListingsVersion();
      addToast({
        title: `Listing marked ${nextStatus}`,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Action not allowed',
        description: err instanceof Error ? err.message : 'Unable to update status',
        variant: 'error',
      });
    }
  };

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
            Account: {user.fullName}
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
            My Listings
          </h1>
          <p className="mt-2 text-sm text-[#211D38]/70">
            Manage, update status, edit, or delete listings owned by your
            account.
          </p>
        </div>

        <MagneticButton
          type="button"
          onClick={() => navigate('/post-ad')}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-gradient-to-r from-[#17152F] to-[#2B245B] px-5 py-3 text-xs font-bold tracking-wide text-[#F8F5FF] shadow-sm ring-1 ring-[#A78BFA]/30 sm:self-auto"
        >
          <Plus className="h-4 w-4 text-[#A78BFA]" />
          <span>Post New Ad</span>
        </MagneticButton>
      </motion.div>

      <div className="mt-8">
        {userListings.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {userListings.map((listing, idx) => {
              const isActive = listing.status === 'active';
              return (
                <motion.article
                  key={listing.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-[#17152F]/8"
                >
                  <div
                    onClick={() => navigate(`/listing/${listing.id}`)}
                    className="aspect-[4/3] cursor-pointer overflow-hidden bg-[#EDE7FF]"
                  >
                    <ListingArtwork
                      listing={listing}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-[#5B45B8]">
                          {listing.category} · {listing.subcategory}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold capitalize ${
                            isActive ? 'text-[#0E7A5F]' : 'text-[#211D38]/60'
                          }`}
                        >
                          {isActive ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <PauseCircle className="h-3.5 w-3.5" />
                          )}
                          <span>{listing.status}</span>
                        </span>
                      </div>

                      <h2 className="font-display mt-1.5 text-lg font-bold text-[#17152F]">
                        {listing.name}
                      </h2>
                      <p className="mt-1 text-xs text-[#211D38]/65">
                        {listing.area}, {listing.city}, {listing.state},{' '}
                        {listing.country}
                      </p>
                      <p className="font-mono mt-3 text-lg font-bold tabular-nums text-[#17152F]">
                        {formatINR(listing.price)}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#17152F]/8 pt-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/listing/${listing.id}`)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#EDE7FF] px-3 py-2 text-xs font-semibold text-[#17152F] hover:bg-[#A78BFA]"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => navigate(`/edit-listing/${listing.id}`)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#F8F5FF] px-3 py-2 text-xs font-semibold text-[#17152F] ring-1 ring-[#17152F]/12 hover:bg-[#EDE7FF]"
                        >
                          <Pencil className="h-3.5 w-3.5 text-[#5B45B8]" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleToggleStatus(listing.id, listing.status)
                          }
                          className="rounded-xl px-2.5 py-2 text-xs font-semibold text-[#211D38]/75 hover:bg-[#EDE7FF]"
                        >
                          {isActive ? 'Pause' : 'Activate'}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(listing.id, listing.name)}
                        className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold text-[#FF6B8A] transition-colors hover:bg-[#FF6B8A]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-[#17152F]/8">
            <h2 className="font-display text-2xl font-bold text-[#17152F]">
              No listings created yet
            </h2>
            <p className="mt-2 max-w-md text-sm text-[#211D38]/65">
              Use the guided Post an Ad flow to publish your first product or
              local service.
            </p>
            <MagneticButton
              type="button"
              onClick={() => navigate('/post-ad')}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] px-6 py-3 text-sm font-bold text-[#17152F]"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              <span>Post Your First Ad</span>
            </MagneticButton>
          </div>
        )}
      </div>
    </div>
  );
}
