import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, BadgeCheck, Shield, TrendingDown, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { useMembershipActions } from '@/hooks/useMembershipActions';
import {
  MEMBERSHIP_PLAN_DETAILS,
  MEMBERSHIP_PLAN_ORDER,
  MEMBERSHIP_PLAN_PRICES,
  formatDollars,
} from '@/lib/fakePaymentFlows';
import { normalizeTierId } from '@/lib/membershipTiers';

const MembershipManagementPage = () => {
  const { profile } = useAuth();
  const { openMembershipAction, hasManagedMembershipUrls } = useMembershipActions();

  const rawTier = profile?.profile_info?.tier;
  const currentTier = rawTier ? normalizeTierId(rawTier) : '';
  const isActive = profile?.profile_info?.status === 'Active';
  const currentIndex = currentTier ? MEMBERSHIP_PLAN_ORDER.indexOf(currentTier) : -1;

  const getCardAction = (tier) => {
    if (!isActive || currentIndex === -1) {
      return {
        label: 'Choose Membership',
        icon: TrendingUp,
        type: 'join',
      };
    }

    const targetIndex = MEMBERSHIP_PLAN_ORDER.indexOf(tier);

    if (targetIndex === currentIndex) {
      return {
        label: 'Active Membership',
        icon: BadgeCheck,
        disabled: true,
      };
    }

    if (targetIndex < currentIndex) {
      return {
        label: 'Downgrade Membership',
        icon: TrendingDown,
        type: 'downgrade',
      };
    }

    return {
      label: 'Upgrade Membership',
      icon: TrendingUp,
      type: 'upgrade',
    };
  };

  return (
    <>
      <Helmet>
        <title>Manage Membership - American Alpine Club</title>
        <meta
          name="description"
          content="Compare AAC membership levels and manage upgrades or downgrades."
        />
      </Helmet>
      <div className="mx-auto max-w-[32rem] px-0 pb-4 pt-1">
        <Link to="/" className="mb-4 inline-flex items-center gap-2 text-sm text-black transition-colors hover:text-[#a07f21]">
          <ArrowLeft size={16} />
          Back to portal
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-8"
        >
          <div className="text-left">
            <div className="mb-3 inline-flex items-center justify-center rounded-full bg-[#c8a43a] p-3 text-black">
              <Shield className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-black">Manage Membership</h1>
            <p className="mt-2 text-sm text-black/75">
              Compare AAC membership tiers, see key benefits, and move to the plan that best matches your climbing season.
            </p>
              <p className="mt-2 text-sm text-black/60">
                {hasManagedMembershipUrls
                  ? 'Membership changes are handled by Paid Memberships Pro on the WordPress site.'
                  : 'Membership changes will use the local demo flow until Paid Memberships Pro registration URLs are available.'}
              </p>
          </div>

          <div className="grid gap-4">
            {MEMBERSHIP_PLAN_ORDER.map((tier, index) => {
              const details = MEMBERSHIP_PLAN_DETAILS[tier];
              const action = getCardAction(tier);
              const ActionIcon = action.icon;
              const isCurrent = action.disabled;

              return (
                <motion.div
                  key={tier}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  className={`card-gradient flex flex-col rounded-[24px] border p-4 ${
                    isCurrent
                      ? 'border-[#c8a43a] shadow-[0_0_0_1px_rgba(200,164,58,0.22)]'
                      : 'border-stone-200'
                  }`}
                >
                  <div className="mb-6">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#a07f21] mb-2">Membership Tier</p>
                    <h2 className="text-2xl font-bold text-black">{tier}</h2>
                    <div className="mt-3 text-3xl font-bold text-black">
                      {formatDollars(MEMBERSHIP_PLAN_PRICES[tier])}
                    </div>
                    <p className="text-sm text-black/60">Annual membership</p>
                  </div>

                  <p className="text-black/75 mb-5">{details.summary}</p>

                  <div className="space-y-3 text-sm text-black/80 flex-1">
                    {details.bullets.map((bullet) => (
                      <div key={bullet} className="rounded-2xl bg-stone-50 border border-stone-200 px-4 py-3 text-black">
                        {bullet}
                      </div>
                    ))}
                  </div>

                  {isCurrent ? (
                    <div className="mt-6 rounded-2xl border border-[rgba(200,164,58,0.4)] bg-[rgba(200,164,58,0.15)] px-4 py-3 text-black font-semibold flex items-center justify-center gap-2">
                      <ActionIcon className="w-4 h-4" />
                      {action.label}
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => void openMembershipAction(action.type, { targetTier: tier })}
                      className="mt-6 w-full bg-[#b71c1c] hover:bg-[#8f1515] text-white"
                    >
                      <ActionIcon className="w-4 h-4 mr-2" />
                      {action.label}
                    </Button>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default MembershipManagementPage;
