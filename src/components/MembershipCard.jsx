
import React from 'react';
import { motion } from 'framer-motion';
import { User, Sparkles, Calendar, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createMembershipPaymentIntent, formatDollars } from '@/lib/fakePaymentFlows';
import { useMembershipActions } from '@/hooks/useMembershipActions';
import { getFullName } from '@/lib/memberProfile';
import { getMembershipStatus } from '@/lib/membershipStatus';
import { getTierById } from '@/lib/membershipTiers';
import { useNavigate } from 'react-router-dom';

const MembershipCard = ({ profile }) => {
  const { openMembershipAction } = useMembershipActions();
  const navigate = useNavigate();

  const { account_info, profile_info } = profile;

  const status = getMembershipStatus(profile_info);
  const isMemberActive = status === 'Active';
  const canManageMembership = isMemberActive && Boolean(profile_info?.tier);

  const handleJoinRenew = () => {
    const type = status === 'Active' ? 'renew' : 'join';
    const targetTier = profile_info?.tier || 'Partner';
    void openMembershipAction(type, { targetTier });
  };

  const handleDonate = () => {
    navigate('/donate');
  };

  const handleManageMembership = () => {
    navigate('/membership');
  };

  const qrData = `Name: ${getFullName(account_info)}, Member ID: ${profile_info?.member_id || 'N/A'}`;
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}&bgcolor=171717&color=ffffff&qzone=1`;

  return (
    <div className="w-full">
      <motion.div
        className="w-full card-gradient rounded-[24px] border border-stone-200/80 p-4 sm:p-5"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="space-y-4">
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-3 text-center sm:gap-4">
              {account_info?.photo_url ? (
                <img
                  src={account_info.photo_url}
                  alt={getFullName(account_info)}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#B71C1C] object-cover sm:h-[4.5rem] sm:w-[4.5rem]"
                />
              ) : (
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[#B71C1C]/50 bg-stone-100 sm:h-[4.5rem] sm:w-[4.5rem]"
                  aria-hidden
                >
                  <User className="h-8 w-8 text-stone-400" strokeWidth={1.5} />
                </div>
              )}
              <div className="min-w-0 w-full">
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">Member profile</p>
                <h2 className="mt-1 overflow-hidden text-ellipsis whitespace-nowrap text-[1.7rem] font-bold leading-tight text-stone-900 sm:text-[2rem]">
                  {getFullName(account_info)}
                </h2>
                <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[0.72rem] font-semibold ${isMemberActive ? 'bg-[#c8a43a]/25 text-[#6b5310]' : 'bg-stone-200 text-stone-600'}`}>
                  {status}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="col-span-2 rounded-2xl bg-stone-50 px-4 py-3.5 text-center sm:px-4 sm:py-4">
                <User className="w-4 h-4 text-stone-500" />
                <div className="mt-2 flex flex-col items-center">
                  <p className="text-stone-500 text-[0.68rem] uppercase tracking-[0.18em]">Member ID</p>
                  <p className="text-lg font-semibold tracking-[0.02em] text-stone-900 sm:text-xl">
                    {profile_info?.member_id || 'N/A'}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl bg-stone-50 px-4 py-3.5 text-center sm:py-4">
                <Sparkles className="mx-auto h-4 w-4 text-stone-500" />
                <div className="mt-2 flex flex-col items-center">
                  <p className="text-stone-500 text-[0.68rem] uppercase tracking-[0.18em]">Tier</p>
                  <p className="text-lg font-semibold text-stone-900 sm:text-xl">
                    {profile_info?.tier ? getTierById(profile_info.tier).label : 'Inactive'}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl bg-stone-50 px-4 py-3.5 text-center sm:py-4">
                <Calendar className="mx-auto h-4 w-4 text-stone-500" />
                <div className="mt-2 flex flex-col items-center">
                  <p className="text-stone-500 text-[0.68rem] uppercase tracking-[0.18em]">Renews</p>
                  <p className="whitespace-nowrap text-lg font-semibold text-stone-900 sm:text-xl">
                    {profile_info?.renewal_date ? new Date(profile_info.renewal_date).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>
            </div>
            
            <div className="space-y-2.5">
                {status !== 'Active' && (
                    <Button onClick={handleJoinRenew} className="w-full bg-[#b71c1c] hover:bg-[#8f1515] text-white">
                        {profile_info?.tier
                          ? `Renew ${getTierById(profile_info.tier).label} • ${formatDollars(createMembershipPaymentIntent({ type: 'renew', currentTier: profile_info?.tier, targetTier: profile_info?.tier }).amount)}`
                          : `Join Membership • ${formatDollars(createMembershipPaymentIntent({ type: 'join', targetTier: 'Partner' }).amount)}`}
                    </Button>
                )}
                {canManageMembership && (
                    <Button onClick={handleManageMembership} variant="secondary" className="w-full text-black hover:bg-[#a07f21]">
                        Manage Membership
                    </Button>
                )}
                 <Button onClick={handleDonate} variant="outline" className="w-full border-[#c8a43a] text-[#6b5310] hover:bg-[#c8a43a] hover:text-black flex items-center gap-2">
                    <Heart size={16} /> Donate
                </Button>
            </div>
          </div>
          <div className="rounded-[24px] border border-stone-200 bg-stone-50/80 p-4 text-center sm:p-5">
            <h3 className="text-balance font-bold text-xl leading-tight text-stone-900 md:text-[1.75rem]">Membership QR Code</h3>
            <div className="mt-4 flex items-center justify-center rounded-[20px] bg-white p-3 shadow-lg ring-1 ring-stone-200">
                <img src={qrCodeUrl} alt="Membership QR Code" className="h-36 w-36 sm:h-40 sm:w-40" />
            </div>
            <p className="mt-4 text-center text-sm leading-relaxed text-stone-600">
              Scan for member verification or check-in.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default MembershipCard;
