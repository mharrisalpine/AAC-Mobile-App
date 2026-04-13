
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import DiscountModal from '@/components/DiscountModal';
import { getMembershipStatus } from '@/lib/membershipStatus';

const DiscountsTab = ({ profile }) => {
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const membershipStatus = getMembershipStatus(profile?.profile_info);
  const isLocked = membershipStatus !== 'Active';

  useEffect(() => {
    const storedPartners = localStorage.getItem('aac_partners');
    if (storedPartners) {
      setPartners(JSON.parse(storedPartners));
    } else {
      const defaultPartners = [
        {
          id: 1,
          name: 'Patagonia',
          discount: '20%',
          code: 'AAC20',
          url: 'https://www.patagonia.com',
          logo_url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=400',
          description: 'Premium outdoor clothing and gear for climbers and adventurers.',
        },
        {
          id: 2,
          name: 'The North Face',
          discount: '15%',
          code: 'AAC15',
          url: 'https://www.thenorthface.com',
          logo_url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400',
          description: 'High-performance outdoor apparel and equipment.',
        },
        {
          id: 3,
          name: 'Black Diamond',
          discount: '25%',
          code: 'AAC25',
          url: 'https://www.blackdiamondequipment.com',
          logo_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400',
          description: 'Premium climbing gear, harnesses, and safety equipment.',
        },
        {
          id: 4,
          name: 'Arc\'teryx',
          discount: '18%',
          code: 'AAC18',
          url: 'https://arcteryx.com',
          logo_url: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400',
          description: 'Technical outdoor apparel designed for extreme conditions.',
        },
        {
          id: 5,
          name: 'Petzl',
          discount: '20%',
          code: 'AAC20P',
          url: 'https://www.petzl.com',
          logo_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=400',
          description: 'Climbing helmets, headlamps, and safety equipment.',
        },
        {
          id: 6,
          name: 'La Sportiva',
          discount: '22%',
          code: 'AAC22',
          url: 'https://www.lasportiva.com',
          logo_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
          description: 'High-performance climbing and approach shoes.',
        },
      ];
      localStorage.setItem('aac_partners', JSON.stringify(defaultPartners));
      setPartners(defaultPartners);
    }
  }, []);

  return (
    <div className="py-1">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="mb-4 text-2xl font-bold text-black">Partner Discounts</h2>

        {isLocked ? (
          <div className="rounded-2xl border border-stone-200 bg-white/70 p-5 text-center">
            <p className="text-xl font-bold text-black mb-2">Discounts Locked</p>
            <p className="text-black/75">
              Discounts are available to active members only. Renew or rejoin your membership to unlock partner offers.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {partners.map((partner, index) => (
              <motion.div
                key={partner.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => setSelectedPartner(partner)}
                className="card-gradient red-glow cursor-pointer rounded-[22px] border border-stone-200 p-4 transition-all hover:scale-[1.02]"
              >
                <div className="relative mb-4">
                  <img
                    src={partner.logo_url}
                    alt={partner.name}
                    className="h-36 w-full rounded-lg object-cover"
                  />
                  <div className="absolute top-2 right-2 bg-[#B71C1C] text-white rounded-full w-16 h-16 flex items-center justify-center font-bold shadow-lg">
                    {partner.discount}<br/>OFF
                  </div>
                </div>

                <h3 className="text-xl font-bold text-black mb-2">{partner.name}</h3>
                <p className="text-black/70 text-sm line-clamp-2">{partner.description}</p>

                <div className="mt-4 pt-4 border-t border-stone-200">
                  <p className="text-black/55 text-xs">Click to view discount code</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {!isLocked && (
        <DiscountModal
          partner={selectedPartner}
          onClose={() => setSelectedPartner(null)}
        />
      )}
    </div>
  );
};

export default DiscountsTab;
  
