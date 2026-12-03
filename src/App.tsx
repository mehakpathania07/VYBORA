/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Footer } from './components/Footer';
import { MouseAuraAndCursor } from './components/MouseEffects';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/ToastContainer';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { AccountSettingsPage } from './pages/AccountSettingsPage';
import { AuthScreen } from './pages/AuthPages';
import { HomePage } from './pages/HomePage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import { ListingsPage } from './pages/ListingsPage';
import { MyListingsPage } from './pages/MyListingsPage';
import { PostAdPage } from './pages/PostAdPage';
import { WishlistPage } from './pages/WishlistPage';

function AppShell() {
  const { route, user } = useMarketplace();

  // First screen & strict authentication gate:
  // Unauthenticated visitors must log in or sign up before entering VYBORA.
  if (!user) {
    const authMode =
      route.page === 'register'
        ? 'register'
        : route.page === 'forgot-password'
          ? 'forgot'
          : 'login';

    return (
      <div className="relative min-h-screen bg-[#17152F] text-[#F8F5FF]">
        <MouseAuraAndCursor darkMode />
        <AuthScreen key={authMode} initialMode={authMode} />
        <ToastContainer />
      </div>
    );
  }

  const renderAuthenticatedPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'explore':
        return <ListingsPage mode="explore" />;
      case 'categories':
        return <ListingsPage mode="categories" />;
      case 'category':
        return (
          <ListingsPage
            mode="category"
            categorySlug={route.params.categorySlug}
          />
        );
      case 'locations':
        return <ListingsPage mode="locations" />;
      case 'city':
        return <ListingsPage mode="city" citySlug={route.params.citySlug} />;
      case 'city-category':
        return (
          <ListingsPage
            mode="city-category"
            citySlug={route.params.citySlug}
            categorySlug={route.params.categorySlug}
          />
        );
      case 'listing':
        return <ListingDetailPage listingId={route.params.listingId ?? 101} />;
      case 'post-ad':
        return <PostAdPage />;
      case 'edit-listing':
        return <PostAdPage editListingId={route.params.listingId} />;
      case 'wishlist':
        return <WishlistPage />;
      case 'my-listings':
        return <MyListingsPage />;
      case 'account':
        return <AccountSettingsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#F8F5FF] text-[#211D38]">
      <MouseAuraAndCursor darkMode={false} />
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main
          key={route.path}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 flex-1"
        >
          {renderAuthenticatedPage()}
        </motion.main>
      </AnimatePresence>
      <Footer />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <MarketplaceProvider>
        <AppShell />
      </MarketplaceProvider>
    </MotionConfig>
  );
}
