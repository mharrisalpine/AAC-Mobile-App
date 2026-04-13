import React from 'react';
import ProductsList from '@/components/ProductsList';
import { motion } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/useCart';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useFakePayment } from '@/hooks/useFakePayment';
import { createMerchandisePaymentIntent } from '@/lib/fakePaymentFlows';
import { useToast } from '@/components/ui/use-toast';

const StoreTab = () => {
  const { setIsCartOpen } = useOutletContext();
  const { cartItems, getCartTotal } = useCart();
  const { profile } = useAuth();
  const { startPaymentFlow } = useFakePayment();
  const { toast } = useToast();
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckoutClick = () => {
    if (cartItemCount === 0) {
      setIsCartOpen(true);
      return;
    }

    toast({
      title: 'Opening checkout',
      description: 'Taking you to the fake credit card checkout now.',
    });

    startPaymentFlow(createMerchandisePaymentIntent({
      cartItems,
      accountInfo: profile?.account_info || {},
    }));
  };

  return (
    <div className="py-1">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div className="mb-2">
          <h1 className="text-2xl font-bold text-black">AAC Store</h1>
          <p className="text-sm text-black/75">Official gear and merchandise.</p>
        </div>

        <div className="flex flex-col gap-3 rounded-[22px] border border-stone-200 bg-white/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-[#a07f21] mb-1">Cart Checkout</p>
            <p className="text-sm text-black/80">
              {cartItemCount > 0
                ? `${cartItemCount} item${cartItemCount === 1 ? '' : 's'} in cart • ${getCartTotal()}`
                : 'Add gear to your cart, then open checkout with the fake card processor.'}
            </p>
          </div>
          <Button
            type="button"
            onClick={handleCheckoutClick}
            className="bg-[#b71c1c] hover:bg-[#8f1515] text-white"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {cartItemCount > 0 ? 'Checkout Cart' : 'Open Cart'}
          </Button>
        </div>
        <ProductsList />
      </motion.div>
    </div>
  );
};

export default StoreTab;
