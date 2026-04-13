import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Menu, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { bottomPortalItems, menuPortalSections } from '@/components/PortalSidebar';

const LIGHT_LOGO_URL = 'https://americanalpine.wpenginepowered.com/wp-content/uploads/2025/09/light-header-logo.svg';

const getPortalTitle = (pathname) => {
  const explicitTitles = {
    '/donate': 'Donate',
    '/payment': 'Checkout',
    '/success': 'Success',
    '/login': 'Login',
    '/membership': 'Membership',
  };

  if (explicitTitles[pathname]) {
    return explicitTitles[pathname];
  }

  const portalItem = [...bottomPortalItems, ...menuPortalSections.flatMap((section) => section.items)].find(
    (item) => item.match(pathname)
  );

  if (pathname.startsWith('/product')) {
    return 'Store';
  }

  return portalItem?.label || 'Profile';
};

const HeaderActions = ({ showCart, cartItemCount, onCartClick, onLogout, className }) => (
  <div className={className}>
    {showCart ? (
      <button
        type="button"
        onClick={onCartClick}
        className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white transition-colors hover:border-[#d1ab3d]/35 hover:text-[#d1ab3d]"
        aria-label="Shopping cart"
      >
        <ShoppingCart className="h-5 w-5" />
        {cartItemCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-[#f8c235] px-1 text-xs font-bold text-black">
            {cartItemCount}
          </span>
        ) : null}
      </button>
    ) : null}

    <Button
      type="button"
      onClick={onLogout}
      variant="ghost"
      size="icon"
      className="h-11 w-11 rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/10 hover:text-white"
      aria-label="Log out"
    >
      <LogOut className="h-5 w-5 text-[#d1ab3d]" />
    </Button>
  </div>
);

const Header = ({ onLogout, onCartClick, onOpenPortalMenu }) => {
  const { cartItems } = useCart();
  const location = useLocation();
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const isStoreRelatedPage = location.pathname.startsWith('/store') || location.pathname.startsWith('/product');
  const pageTitle = getPortalTitle(location.pathname);

  return (
    <header
      className="sticky top-0 z-50 border-b border-white/10 bg-[rgba(12,10,10,0.9)] text-white backdrop-blur"
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div className="mx-auto flex max-w-[32rem] items-center justify-between gap-3 px-3 py-3 sm:px-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onOpenPortalMenu}
          className="h-11 w-11 shrink-0 rounded-full border border-white/10 bg-white/[0.04] text-white hover:bg-white/10 hover:text-white"
          aria-label="Open member portal menu"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <Link to="/" className="min-w-0 flex-1 text-center">
          <div className="flex items-center justify-center gap-3">
            <img alt="American Alpine Club Logo" className="h-8 w-auto" src={LIGHT_LOGO_URL} />
            <div className="min-w-0 text-left">
              <p className="truncate text-[0.65rem] font-semibold uppercase tracking-[0.26em] text-[#d1ab3d]">
                American Alpine Club
              </p>
              <p className="truncate text-sm font-semibold text-white">{pageTitle}</p>
            </div>
          </div>
        </Link>

        <HeaderActions
          showCart={isStoreRelatedPage}
          cartItemCount={cartItemCount}
          onCartClick={onCartClick}
          onLogout={onLogout}
          className="flex shrink-0 items-center gap-2"
        />
      </div>
    </header>
  );
};

export default Header;
