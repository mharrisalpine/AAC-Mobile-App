import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Heart, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { createDonationPaymentIntent, formatDollars } from '@/lib/fakePaymentFlows';
import { useFakePayment } from '@/hooks/useFakePayment';

const DONATION_FUNDS = [
  'General AAC Fund',
  'Climbing Grief Fund',
  'Conservation & Advocacy',
  'Climber Rescue Benefit Fund',
  'Education & Publications',
];

const TRIBUTE_OPTIONS = [
  { value: '', label: 'No tribute' },
  { value: 'honor', label: 'In honor of someone' },
  { value: 'memory', label: 'In memory of someone' },
];

const presetAmounts = [25, 50, 100, 250];

const fieldClassName =
  'h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-black';

const DonationPage = () => {
  const [selectedAmount, setSelectedAmount] = useState(50);
  const [selectedFund, setSelectedFund] = useState(DONATION_FUNDS[0]);
  const [tributeType, setTributeType] = useState('');
  const [tributeName, setTributeName] = useState('');
  const [tributeMessage, setTributeMessage] = useState('');
  const { startPaymentFlow } = useFakePayment();
  const donationAmount = useMemo(() => Math.max(1, Number(selectedAmount) || 0), [selectedAmount]);
  const hasTribute = Boolean(tributeType);

  const handleDonate = () => {
    startPaymentFlow(createDonationPaymentIntent({
      amount: donationAmount,
      fund: selectedFund,
      tributeType,
      tributeName,
      tributeMessage,
    }));
  };

  return (
    <>
      <Helmet>
        <title>Donate - American Alpine Club</title>
        <meta name="description" content="Support the American Alpine Club by making a donation." />
      </Helmet>

      <div className="mx-auto w-full max-w-[32rem] px-0 py-1">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="space-y-4"
        >
          <section className="overflow-hidden rounded-[1.8rem] border border-white/10 bg-[linear-gradient(135deg,rgba(183,28,28,0.92),rgba(79,11,11,0.96))] p-5 text-white shadow-[0_22px_44px_rgba(0,0,0,0.24)]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[#f7d684]">
                  Support AAC
                </p>
                <h1 className="mt-2 text-[1.9rem] font-bold leading-tight text-white">
                  Back the work behind every climb.
                </h1>
                <p className="mt-3 max-w-[22rem] text-sm leading-6 text-white/78">
                  Choose a fund, set your amount, and make a quick contribution from the mobile app.
                </p>
              </div>
              <div className="rounded-full bg-white/10 p-3">
                <Heart className="h-6 w-6 text-[#f8c235]" />
              </div>
            </div>
          </section>

          <section className="rounded-[1.6rem] border border-stone-200 bg-[rgba(250,248,245,0.96)] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">
                  Current Gift
                </p>
                <p className="mt-2 text-3xl font-bold text-stone-900">{formatDollars(donationAmount)}</p>
              </div>
              <div className="rounded-full bg-[#f8c235]/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#6b5310]">
                {selectedFund}
              </div>
            </div>

            {hasTribute ? (
              <div className="mt-4 rounded-[1.15rem] border border-[#8f1515]/10 bg-[#8f1515]/[0.05] px-4 py-3 text-sm text-stone-700">
                {tributeType === 'honor' ? 'In honor of' : 'In memory of'} {tributeName || 'someone'}
              </div>
            ) : null}
          </section>

          <section className="rounded-[1.6rem] border border-stone-200 bg-[rgba(250,248,245,0.96)] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.08)]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">
              Amount
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {presetAmounts.map((amount) => {
                const active = Number(selectedAmount) === amount;
                return (
                  <Button
                    key={amount}
                    type="button"
                    onClick={() => setSelectedAmount(amount)}
                    variant={active ? 'default' : 'outline'}
                    className={
                      active
                        ? 'h-12 rounded-[1rem] bg-[#8f1515] text-white hover:bg-[#6b1010]'
                        : 'h-12 rounded-[1rem] border-stone-300 bg-white text-black hover:bg-stone-100'
                    }
                  >
                    {formatDollars(amount)}
                  </Button>
                );
              })}
            </div>

            <div className="mt-4">
              <label htmlFor="donation-amount" className="mb-2 block text-sm font-medium text-black">
                Custom amount
              </label>
              <Input
                id="donation-amount"
                type="number"
                min="1"
                value={selectedAmount}
                onChange={(e) => setSelectedAmount(e.target.value)}
                className={fieldClassName}
              />
            </div>
          </section>

          <section className="rounded-[1.6rem] border border-stone-200 bg-[rgba(250,248,245,0.96)] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.08)]">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">
              Gift Details
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="donation-fund" className="mb-2 block text-sm font-medium text-black">
                  Fund
                </label>
                <select
                  id="donation-fund"
                  value={selectedFund}
                  onChange={(e) => setSelectedFund(e.target.value)}
                  className={fieldClassName}
                >
                  {DONATION_FUNDS.map((fund) => (
                    <option key={fund} value={fund}>
                      {fund}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tribute-type" className="mb-2 block text-sm font-medium text-black">
                  Tribute giving
                </label>
                <select
                  id="tribute-type"
                  value={tributeType}
                  onChange={(e) => setTributeType(e.target.value)}
                  className={fieldClassName}
                >
                  {TRIBUTE_OPTIONS.map((option) => (
                    <option key={option.value || 'none'} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {hasTribute ? (
            <section className="rounded-[1.6rem] border border-[#8f1515]/12 bg-[rgba(250,248,245,0.96)] p-4 shadow-[0_18px_36px_rgba(0,0,0,0.08)]">
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-[#8f1515]">
                Tribute Details
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="tribute-name" className="mb-2 block text-sm font-medium text-black">
                    {tributeType === 'honor' ? 'Honoree name' : 'Remembered person'}
                  </label>
                  <Input
                    id="tribute-name"
                    value={tributeName}
                    onChange={(e) => setTributeName(e.target.value)}
                    className={fieldClassName}
                    placeholder={tributeType === 'honor' ? 'Who is this gift honoring?' : 'Who is this gift remembering?'}
                  />
                </div>

                <div>
                  <label htmlFor="tribute-message" className="mb-2 block text-sm font-medium text-black">
                    Tribute note
                  </label>
                  <textarea
                    id="tribute-message"
                    value={tributeMessage}
                    onChange={(e) => setTributeMessage(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-black"
                    placeholder="Optional note to capture why this gift matters."
                  />
                </div>
              </div>
            </section>
          ) : null}

          <section className="rounded-[1.45rem] border border-stone-200 bg-stone-50/95 p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-[#f8c235]/18 p-2">
                <ShieldCheck className="h-5 w-5 text-[#6b5310]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-900">Demo payment note</p>
                <p className="mt-1 text-sm leading-6 text-stone-600">
                  Any fake card number will succeed on the next screen. This donation processor is still in demo mode.
                </p>
              </div>
            </div>
          </section>

          <div className="sticky bottom-[calc(env(safe-area-inset-bottom,0px)+5.6rem)] z-10">
            <div className="rounded-[1.5rem] border border-white/10 bg-[rgba(12,10,10,0.82)] p-3 shadow-[0_16px_32px_rgba(0,0,0,0.28)] backdrop-blur">
              <Button
                type="button"
                onClick={handleDonate}
                className="h-12 w-full rounded-[1rem] bg-[#f8c235] text-base font-semibold text-black hover:bg-[#dda914]"
              >
                Donate {formatDollars(donationAmount)}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default DonationPage;
