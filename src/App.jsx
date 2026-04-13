
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import Header from '@/components/Header';
import PortalSidebar, { PortalBottomNav } from '@/components/PortalSidebar';
import { MembershipSignupModal } from '@/components/MembershipSignupModal';
import { useAuth } from '@/hooks/useAuth';
import { shouldPromptMembershipVerification } from '@/lib/membershipRenewal';
import AuthLanding from '@/components/AuthLanding';

function App() {
  const { user, profile, loading, signOut } = useAuth();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [renewalModalOpen, setRenewalModalOpen] = useState(false);
  const location = useLocation();
  const [activeTab, setActiveTab] = useState('profile');
  const [portalMenuOpen, setPortalMenuOpen] = useState(false);

  useEffect(() => {
    setPortalMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user?.id || !profile) {
      return;
    }
    const key = `aac_renewal_modal_${user.id}`;
    if (sessionStorage.getItem(key)) {
      return;
    }
    if (shouldPromptMembershipVerification(profile)) {
      sessionStorage.setItem(key, '1');
      setRenewalModalOpen(true);
    }
  }, [user?.id, profile]);

  if (loading) {
    return <div className="min-h-screen topo-lines flex items-center justify-center text-stone-800">Loading...</div>;
  }

  const publicOutletPaths = new Set(['/donate', '/payment', '/success']);
  const showPublicOutlet = publicOutletPaths.has(location.pathname);

  if (!user) {
    return (
      <div className="topo-lines flex min-h-screen flex-col">
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          {showPublicOutlet ? (
            <div className="mx-auto w-full max-w-[32rem] px-3 py-4 sm:px-4">
              <div className="content-scrim rounded-[2rem] px-4 py-4 sm:px-5 sm:py-5">
                <Outlet context={{ isCartOpen, setIsCartOpen, activeTab, setActiveTab }} />
              </div>
            </div>
          ) : (
            <AuthLanding />
          )}
        </main>
        <Toaster />
      </div>
    );
  }
  
  const showHeader = !['/success'].includes(location.pathname);

  return (
    <>
      <MembershipSignupModal open={renewalModalOpen} onOpenChange={setRenewalModalOpen} mode="renewal" />
      <Helmet>
        <title>American Alpine Club - Member Portal</title>
        <meta name="description" content="Access your AAC membership card, rescue insurance, partner discounts, merchandise store, and account settings." />
      </Helmet>
      
      <div className="topo-lines flex min-h-screen flex-col">
        {showHeader ? (
          <>
            <Header
              onLogout={signOut}
              onCartClick={() => setIsCartOpen(true)}
              onOpenPortalMenu={() => setPortalMenuOpen(true)}
            />
            <PortalSidebar
              mobileOpen={portalMenuOpen}
              onMobileClose={() => setPortalMenuOpen(false)}
              onLogout={signOut}
            />
            <main
              className="mx-auto min-h-0 min-w-0 w-full max-w-[32rem] flex-1 overflow-y-auto px-3 py-4 sm:px-4"
              style={{ paddingBottom: 'calc(6.75rem + env(safe-area-inset-bottom, 0px))' }}
            >
              <div className="content-scrim rounded-[2rem] px-4 py-4 sm:px-5 sm:py-5">
                <Outlet context={{ isCartOpen, setIsCartOpen, activeTab, setActiveTab }} />
              </div>
            </main>
            <PortalBottomNav />
          </>
        ) : (
          <main className="mx-auto w-full max-w-[32rem] flex-1 px-3 py-4 sm:px-4">
            <div className="content-scrim rounded-[2rem] px-4 py-4 sm:px-5 sm:py-5">
              <Outlet context={{ isCartOpen, setIsCartOpen, activeTab, setActiveTab }} />
            </div>
          </main>
        )}
        <Toaster />
      </div>
    </>
  );
}

export default App;
