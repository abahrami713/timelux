/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartItem } from '../types';
import { X, Trash2, ShoppingBag, Plus, Minus, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: (appliedDiscount: { code: string; percent: number }) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [promoStatus, setPromoStatus] = useState<'idle' | 'success' | 'error'>('idle');

  if (!isOpen) return null;

  // Calculators
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  const discountAmount = subtotal * (discountPercent / 10500 ? discountPercent / 100 : 0);
  const total = subtotal - discountAmount;

  // Simulate coupon code check
  const handleApplyPromo = () => {
    const formatted = promoCode.trim().toUpperCase();
    if (formatted === 'TIMELUX') {
      setDiscountPercent(10); // 10% OFF
      setPromoStatus('success');
    } else if (formatted === 'WELCOME') {
      setDiscountPercent(5); // 5% OFF
      setPromoStatus('success');
    } else if (formatted === 'GOLDVIP') {
      setDiscountPercent(15); // 15% OFF
      setPromoStatus('success');
    } else {
      setPromoStatus('error');
      setDiscountPercent(0);
    }
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop overlay */}
        <div 
          onClick={onClose} 
          className="absolute inset-0 bg-black/75 backdrop-blur-sm transition-opacity" 
        />

        <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full pr-0 pl-0 sm:pl-4">
          <motion.div
            initial={{ translateX: '-100%' }}
            animate={{ translateX: 0 }}
            exit={{ translateX: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="pointer-events-auto w-screen max-w-md"
          >
            <div className="flex h-full flex-col bg-dark-matte border-r border-dark-border text-zinc-100 shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-dark-border p-5 bg-dark-deep">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-gold-400" />
                  <h2 className="text-lg font-black text-white">سبد خرید شما</h2>
                  <span className="rounded-full bg-gold-500/10 border border-gold-500/20 px-2 py-0.5 text-xs text-gold-400 font-bold">
                    {cartItems.length.toLocaleString('fa-IR')} کالا
                  </span>
                </div>
                <button
                  id="btn-close-cart"
                  onClick={onClose}
                  className="rounded-full p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-850"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cartItems.length > 0 ? (
                  cartItems.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex items-center gap-3 rounded-lg bg-dark-deep p-3 border border-dark-border relative group"
                    >
                      {/* Image */}
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-dark-matte p-1 border border-zinc-800">
                        <img
                          src={item.product.image}
                          alt={item.product.persianName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      {/* Info and price */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-zinc-100 line-clamp-1">
                          {item.product.persianName}
                        </h4>
                        <span className="text-[10px] text-zinc-500 block">{item.product.brand}</span>
                        <span className="text-xs font-semibold text-gold-400 block mt-1">
                          {formatPrice(item.product.price)} تومان
                        </span>
                      </div>

                      {/* Quantity Controls & Delete */}
                      <div className="flex flex-col items-end justify-between h-full gap-2">
                        <button
                          id={`btn-del-${item.product.id}`}
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-zinc-500 hover:text-red-500 transition-colors p-1"
                          title="حذف از سبد"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        
                        <div className="flex items-center gap-2 rounded bg-dark-matte border border-zinc-800 px-1 py-0.5 text-xs">
                          <button
                            id={`btn-qty-minus-${item.product.id}`}
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="text-zinc-400 hover:text-white px-1"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="font-bold text-zinc-100 min-w-[12px] text-center">
                            {item.quantity.toLocaleString('fa-IR')}
                          </span>
                          <button
                            id={`btn-qty-plus-${item.product.id}`}
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="text-zinc-400 hover:text-white px-1"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <div className="rounded-full bg-dark-deep p-5 border border-dark-border text-zinc-600 mb-4 animate-bounce">
                      <ShoppingBag className="h-10 w-10 text-zinc-500" />
                    </div>
                    <h3 className="text-sm font-bold text-zinc-300">سبد خرید شما فعلاً خالی است</h3>
                    <p className="text-xs text-zinc-500 mt-1 max-w-[200px]">
                      می‌توانید محصولات ویژه شعبه تهران را در ویترین فروشگاه بررسی کنید.
                    </p>
                  </div>
                )}
              </div>

              {/* Promo Code & checkout Area */}
              {cartItems.length > 0 && (
                <div className="border-t border-dark-border bg-dark-deep p-5 space-y-4">
                  {/* Coupon Code Input */}
                  <div>
                    <label className="text-[11px] text-zinc-400 block mb-1">کد تخفیف اختصاصی (کد تست: TIMELUX یا GOLDVIP)</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="مثال: TIMELUX"
                        className="flex-1 bg-dark-matte text-zinc-100 border border-dark-border px-3 py-1.5 text-xs rounded-lg focus:outline-none focus:border-gold-500 text-center uppercase tracking-widest font-bold placeholder-zinc-600"
                      />
                      <button
                        onClick={handleApplyPromo}
                        className="bg-zinc-800 hover:bg-gold-500 hover:text-black border border-dark-border text-zinc-100 text-xs font-bold px-3 py-1.5 rounded-lg transition-all"
                      >
                        اعمال کد
                      </button>
                    </div>
                    {promoStatus === 'success' && (
                      <span className="text-[10px] text-green-400 block mt-1">✓ کد تخفیف با موفقیت اعمال شد ({discountPercent.toLocaleString('fa-IR')}٪ تخفیف)</span>
                    )}
                    {promoStatus === 'error' && (
                      <span className="text-[10px] text-red-400 block mt-1">✗ کد معتبر نیست یا منقضی شده است.</span>
                    )}
                  </div>

                  {/* Pricing Overview */}
                  <div className="space-y-1.5 text-xs border-y border-zinc-800/80 py-3">
                    <div className="flex justify-between text-zinc-400">
                      <span>جمع اقلام سبد:</span>
                      <span>{formatPrice(subtotal)} تومان</span>
                    </div>
                    {discountPercent > 0 && (
                      <div className="flex justify-between text-green-400">
                        <span>سود شما از خرید (تخفیف):</span>
                        <span>-{formatPrice(discountAmount)} تومان</span>
                      </div>
                    )}
                    <div className="flex justify-between text-zinc-450">
                      <span>حمل نقل VIP با پیک شوفر موتوری:</span>
                      <span className="text-gold-400">رایگان (ویژه تهران)</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-zinc-800/40">
                      <span>مبلغ قابل پرداخت:</span>
                      <span className="text-gold-400">{formatPrice(total)} تومان</span>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <button
                    id="btn-checkout-proceed"
                    onClick={() => onCheckout({ code: promoCode, percent: discountPercent })}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-gold-600 to-gold-400 hover:brightness-110 active:scale-[0.98] text-black font-extrabold text-sm py-3 rounded-xl transition-all shadow-md shadow-gold-500/10"
                  >
                    <span>تکمیل سفارش و تسویه حساب</span>
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
