import { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Loader2,
  LogOut,
  Save,
  Server,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { API_CONFIG, marketplaceApi } from '../services/api';

export function AccountSettingsPage() {
  const { user, setUser, logout, addToast } = useMarketplace();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Bengaluru');
  const [bio, setBio] = useState(user?.bio || '');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2 || !email.trim()) {
      addToast({
        title: 'Name and email are required',
        variant: 'error',
      });
      return;
    }

    setSaving(true);
    setSavedBanner(false);
    try {
      const res = await marketplaceApi.updateProfile(user, {
        fullName,
        email,
        phone,
        city,
        bio,
      });
      setUser(res.data);
      setSavedBanner(true);
      addToast({
        title: 'Profile settings saved',
        description: res.data.fullName,
        variant: 'success',
      });
    } catch (err) {
      addToast({
        title: 'Could not update profile',
        description:
          err instanceof Error ? err.message : 'Please try again shortly.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-12">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-between gap-4 border-b border-[#17152F]/10 pb-6 sm:flex-row sm:items-end"
      >
        <div>
          <p className="text-xs font-semibold text-[#5B45B8]">
            Protected Account Area
          </p>
          <h1 className="font-display mt-1.5 text-3xl font-bold tracking-[-0.03em] text-[#17152F] sm:text-4xl">
            Account Settings
          </h1>
          <p className="mt-2 text-sm text-[#211D38]/70">
            Update your profile preferences and review backend connection status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => logout()}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#FF6B8A]/35 bg-[#FF6B8A]/10 px-4 py-2.5 text-xs font-bold text-[#B42347] transition-colors hover:bg-[#FF6B8A] hover:text-white sm:self-auto"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </motion.div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#17152F]/8 sm:p-8 lg:col-span-7"
        >
          <div className="flex items-center gap-3 border-b border-[#17152F]/8 pb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EDE7FF] text-[#17152F]">
              <UserIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[#17152F]">
                Profile Details
              </h2>
              <p className="text-xs text-[#211D38]/60">
                Displayed alongside listings you create
              </p>
            </div>
          </div>

          {savedBanner && (
            <div className="flex items-center gap-2 rounded-xl bg-[#EDE7FF] px-4 py-3 text-xs font-semibold text-[#17152F]">
              <CheckCircle2 className="h-4 w-4 text-[#5B45B8]" />
              <span>
                {API_CONFIG.isLaravelConnected
                  ? 'Profile updated and saved to your VYBORA account.'
                  : 'Profile updated in local browser session.'}
              </span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#17152F]">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#17152F]">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#17152F]">
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#17152F]">
              Default City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] px-4 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#17152F]">
              Short Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full rounded-xl border border-[#17152F]/15 bg-[#F8F5FF] p-3.5 text-sm text-[#211D38] focus:border-[#A78BFA] focus:bg-white focus:outline-none"
            />
          </div>

          <MagneticButton
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#17152F] px-6 text-sm font-bold text-[#F8F5FF] hover:bg-[#231F49] disabled:opacity-70"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4 text-[#A78BFA]" />
                <span>Save Settings</span>
              </>
            )}
          </MagneticButton>
        </form>

        <aside className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl bg-[#17152F] p-6 text-[#F8F5FF] shadow-lg ring-1 ring-[#A78BFA]/20">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#A78BFA]">
              <Server className="h-4 w-4" />
              <span>Laravel API Integration Status</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#EDE7FF]/80">
              {API_CONFIG.isLaravelConnected
                ? `Connected to ${API_CONFIG.baseUrl}`
                : 'Backend API is not connected yet. Set VITE_API_BASE_URL in your environment to route authentication and listings to Laravel PHP & MySQL.'}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-[#17152F]/8">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#5B45B8]">
              <Shield className="h-4 w-4" />
              <span>Session & Route Protection</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#211D38]/70">
              {API_CONFIG.isLaravelConnected
                ? 'Your session is authenticated via Laravel Sanctum Bearer tokens. Protected pages—including Wishlist, Post an Ad, Edit Listing, My Listings, and Account Settings—require an active authenticated session.'
                : 'Your current session runs in local browser preview mode. Protected pages—including Wishlist, Post an Ad, Edit Listing, My Listings, and Account Settings—require an active session.'}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
