/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CartItem } from '../types';
import { X, CreditCard, Shield, User, Phone, MapPin, Mail, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  appliedDiscount: { code: string; percent: number };
  onConfirmPurchase: (customerData: {
    name: string;
    phone: string;
    postcode: string;
    address: string;
    district: string;
    gateway: string;
  }) => void;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  appliedDiscount,
  onConfirmPurchase,
}: CheckoutModalProps) {
  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [postcode, setPostcode] = useState('');
  const [district, setDistrict] = useState('1'); // Tehran municipal district
  const [address, setAddress] = useState('');
  const [gateway, setGateway] = useState('zarinpal');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  // Calculators
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
  const discountAmount = subtotal * (appliedDiscount.percent / 100);
  const total = subtotal - discountAmount;

  // Simple Validation
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) newErrors.name = 'لطفاً نام و نام خانوادگی خود را وارد کنید';
    if (!phone.trim()) {
      newErrors.phone = 'لطفاً شماره همراه خود را وارد کنید';
    } else if (!/^09\d{9}$/.test(phone.trim())) {
      newErrors.phone = 'شماره همراه باید با ۰۹ شروع شده و ۱۱ رقم باشد';
    }
    if (!address.trim()) newErrors.address = 'لطفاً آدرس دقیق پستی را جهت تحویل وارد کنید';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onConfirmPurchase({
      name,
      phone,
      postcode: postcode || '۱۱۱۱۱۱۱۱۱۱',
      address,
      district,
      gateway,
    });
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.97, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97 }}
          className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-dark-border bg-dark-matte text-zinc-100 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-dark-border p-5 bg-dark-deep">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-gold-400" />
              <h2 className="text-lg font-black text-white">جزئیات تحویل و پرداخت ایمن (شعبه تهران)</h2>
            </div>
            <button
              id="btn-close-checkout"
              onClick={onClose}
              className="rounded-full p-1.5 text-zinc-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-0 overflow-y-auto max-h-[75vh]">
            {/* Form Side */}
            <form onSubmit={handleSubmit} className="md:col-span-7 p-6 space-y-4 border-l border-zinc-805">
              <h3 className="text-sm font-bold text-gold-400 pb-2 border-b border-zinc-800">
                مشخصات گیرنده و مقصد ارسال
              </h3>

              {/* Name */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">نام و نام خانوادگی تحویل گیرنده *</label>
                <div className="relative">
                  <User className="absolute right-3 top-3 h-4 w-4 text-zinc-650" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => { setName(e.target.value); if (errors.name) delete errors.name; }}
                    placeholder="مثال: علیرضا بهرامی"
                    className={`w-full bg-dark-deep rounded-xl border px-10 py-2.5 text-xs focus:outline-none ${
                      errors.name ? 'border-red-500/50 focus:border-red-500' : 'border-dark-border focus:border-gold-500'
                    }`}
                  />
                </div>
                {errors.name && <span className="text-[10px] text-red-400 block mt-1">{errors.name}</span>}
              </div>

              {/* Phone & Postcode Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-zinc-400 block mb-1">شماره همراه تماس * (جهت پیامک رهگیری)</label>
                  <div className="relative">
                    <Phone className="absolute right-3 top-3 h-4 w-4 text-zinc-650" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); if (errors.phone) delete errors.phone; }}
                      placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                      className={`w-full bg-dark-deep rounded-xl border px-10 py-2.5 text-xs text-left focus:outline-none ${
                        errors.phone ? 'border-red-500/50 focus:border-red-500' : 'border-dark-border focus:border-gold-500'
                      }`}
                    />
                  </div>
                  {errors.phone && <span className="text-[10px] text-red-400 block mt-1">{errors.phone}</span>}
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">کد پستی ۱۰ رقمی (اختیاری)</label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-3 h-4 w-4 text-zinc-650" />
                    <input
                      type="text"
                      value={postcode}
                      onChange={(e) => setPostcode(e.target.value)}
                      placeholder="مثال: ۱۴۶۸۹۷۵۳۲۱"
                      className="w-full bg-dark-deep rounded-xl border border-dark-border px-10 py-2.5 text-xs text-left focus:outline-none focus:border-gold-500"
                    />
                  </div>
                </div>
              </div>

              {/* District & Location */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">منطقه شهرداری تهران جهت پیک اختصاصی</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-dark-deep rounded-xl border border-dark-border px-4 py-2.5 text-xs text-zinc-200 focus:outline-none focus:border-gold-500"
                >
                  <option value="1">منطقه ۱ شمیران (زعفرانیه، ولنجک، نیاوران، الهیه)</option>
                  <option value="2">منطقه ۲ (سعادت‌آباد، شهرک غرب، گیشا)</option>
                  <option value="3">منطقه ۳ (ونک، میرداماد، جردن، امانیه)</option>
                  <option value="5">منطقه ۵ (صادقیه، پونک، جنت‌آباد، اکباتان)</option>
                  <option value="6">منطقه ۶ (یوسف‌آباد، امیرآباد، میدان فاطمی)</option>
                  <option value="other">سایر مناطق ۲۲گانه تهران بزرگ</option>
                </select>
              </div>

              {/* Address */}
              <div>
                <label className="text-xs text-zinc-400 block mb-1">آدرس دقیق پستی جهت تحویل کالا *</label>
                <div className="relative">
                  <MapPin className="absolute right-3 top-3.5 h-4 w-4 text-zinc-650" />
                  <textarea
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); if (errors.address) delete errors.address; }}
                    rows={3}
                    placeholder="خیابان اصلی، کوچه، پلاک، طبقه و واحد..."
                    className={`w-full bg-dark-deep rounded-xl border px-10 py-2.5 text-xs focus:outline-none ${
                      errors.address ? 'border-red-500/50 focus:border-red-500' : 'border-dark-border focus:border-gold-500'
                    }`}
                  />
                </div>
                {errors.address && <span className="text-[10px] text-red-400 block mt-1">{errors.address}</span>}
              </div>

              {/* Payment Gateways Selection */}
              <div>
                <label className="text-xs text-zinc-400 block mb-2">انتخاب درگاه پرداخت الکترونیک شتاب</label>
                <div className="grid grid-cols-2 gap-3">
                  <label
                    onClick={() => setGateway('zarinpal')}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                      gateway === 'zarinpal'
                        ? 'border-gold-500 bg-gold-500/5 text-gold-400'
                        : 'border-dark-border bg-dark-deep text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${gateway === 'zarinpal' ? 'border-gold-400' : 'border-zinc-700'}`}>
                        {gateway === 'zarinpal' && <div className="h-2 w-2 rounded-full bg-gold-400" />}
                      </div>
                      <span className="text-xs font-bold">درگاه زرین‌پال VIP</span>
                    </div>
                    <span className="text-[10px] bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded">فوری</span>
                  </label>

                  <label
                    onClick={() => setGateway('saman')}
                    className={`flex items-center justify-between rounded-xl border p-3 cursor-pointer transition-all ${
                      gateway === 'saman'
                        ? 'border-gold-500 bg-gold-500/5 text-gold-400'
                        : 'border-dark-border bg-dark-deep text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`h-4.5 w-4.5 rounded-full border flex items-center justify-center ${gateway === 'saman' ? 'border-gold-400' : 'border-zinc-700'}`}>
                        {gateway === 'saman' && <div className="h-2 w-2 rounded-full bg-gold-400" />}
                      </div>
                      <span className="text-xs font-bold">بانک سامان (شتاب)</span>
                    </div>
                    <span className="text-[10px] bg-sky-500/10 text-sky-400 px-1.5 py-0.5 rounded">عالی</span>
                  </label>
                </div>
              </div>

              {/* Checkout actions */}
              <div className="pt-4 flex gap-3">
                <button
                  type="submit"
                  id="btn-confirm-gateway"
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-gold-600 to-gold-400 hover:brightness-110 active:scale-[0.98] text-black font-extrabold text-sm py-2.5 rounded-xl transition-all shadow-md shadow-gold-500/10"
                >
                  <span>اتصال به درگاه بانکی</span>
                  <ArrowLeft className="h-4 w-4" />
                </button>
              </div>
            </form>

            {/* Receipt Summary Side */}
            <div className="md:col-span-5 bg-dark-deep p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-zinc-200 pb-2 border-b border-zinc-800">
                  خلاصه فاکتور خرید
                </h3>

                {/* Items loop summary */}
                <div className="mt-4 space-y-3 shrink-0 max-h-[30vh] overflow-y-auto pr-1">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between text-xs pb-2 border-b border-zinc-900">
                      <div className="flex flex-col">
                        <span className="font-bold text-zinc-200 line-clamp-1">{item.product.persianName}</span>
                        <span className="text-[10px] text-zinc-500">تعداد: {item.quantity.toLocaleString('fa-IR')} عدد</span>
                      </div>
                      <span className="font-semibold text-gold-400">{formatPrice(item.product.price * item.quantity)} تومان</span>
                    </div>
                  ))}
                </div>

                {/* Totals layout */}
                <div className="mt-6 space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>جمع ناخالص اقلام:</span>
                    <span>{formatPrice(subtotal)} تومان</span>
                  </div>
                  {appliedDiscount.percent > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>تخفیف اعمال‌شده ({appliedDiscount.code}):</span>
                      <span>-{formatPrice(discountAmount)} تومان</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-400">
                    <span>تحویل و لجستیک تهران:</span>
                    <span className="text-green-400">رایگان (کادو پیچ شده)</span>
                  </div>

                  <div className="border-t border-zinc-800/80 my-4" />

                  <div className="flex justify-between text-base font-black text-white">
                    <span>مبلغ قابل پرداخت نهایی:</span>
                    <span className="text-gold-400">{formatPrice(total)} تومان</span>
                  </div>
                </div>
              </div>

              {/* Secure guarantee label */}
              <div className="mt-6 rounded-xl border border-dark-border bg-dark-matte p-3 flex gap-3 text-xs text-zinc-400">
                <Shield className="h-6 w-6 text-gold-400 shrink-0" />
                <p className="leading-relaxed font-light">
                  پرداخت‌های تایم‌لوکس از طریق لایه‌های رمزنگاری SSL بانک مرکزی و شبکه شاپرک با امنیت ۱۰۰٪ پردازش می‌شوند.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
