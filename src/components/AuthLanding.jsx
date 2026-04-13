import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Shield, Store, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SignInModal from '@/components/SignInModal';

const LIGHT_LOGO_URL = 'https://americanalpine.wpenginepowered.com/wp-content/uploads/2025/09/light-header-logo.svg';

const quickLinks = [
  { icon: User, label: 'Profile' },
  { icon: Shield, label: 'Rescue' },
  { icon: Store, label: 'Store' },
  { icon: Mail, label: 'Support' },
];

const AuthLanding = () => {
  const [modalOpen, setModalOpen] = useState(true);

  return (
    <>
      <div className="flex min-h-screen items-center justify-center px-4 py-8">
        {!modalOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-[23rem] overflow-hidden rounded-[2rem] border border-white/10 bg-[rgba(18,15,14,0.92)] shadow-[0_28px_80px_rgba(0,0,0,0.34)]"
          >
            <div className="hero-break overflow-hidden bg-[#030000] px-5 pb-10 pt-7 text-white">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
                <img alt="American Alpine Club Logo" className="h-9 w-auto" src={LIGHT_LOGO_URL} />
              </div>

              <div className="mt-5 text-center">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.28em] text-[#f8c235]">
                  Member portal
                </p>
                <h1 className="mt-3 text-3xl font-bold text-white">American Alpine Club</h1>
                <p className="mt-3 text-sm leading-6 text-white/72">
                  The mobile version of the current membership profile experience, adapted for quick member access.
                </p>
              </div>
            </div>

            <div className="px-5 py-5 text-white">
              <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#d1ab3d]">
                  App layout
                </p>
                <p className="mt-2 text-sm leading-6 text-white/72">
                  Profile, Rescue, and Settings stay pinned to the bottom bar. Store, Discounts, Podcasts, Events, and Contact live in the top-left menu.
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {quickLinks.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-[1.2rem] border border-white/10 bg-white/[0.04] px-3 py-3 text-center"
                  >
                    <item.icon className="mx-auto h-5 w-5 text-[#d1ab3d]" />
                    <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white/82">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-5 h-12 w-full rounded-full bg-[#d1ab3d] text-base text-black hover:bg-[#ab8623]"
              >
                Sign in
              </Button>
            </div>
          </motion.div>
        ) : null}
      </div>

      <SignInModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
};

export default AuthLanding;
