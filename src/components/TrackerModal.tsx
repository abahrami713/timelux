/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Order } from '../types';
import { X, Search, FileText, CheckCircle2, ChevronLeft, Truck, Package, MapPin, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import React, { useState } from 'react';

interface TrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: Order[];
}

export default function TrackerModal({ isOpen, onClose, orders }: TrackerModalProps) {
  const [trackingCodeInput, setTrackingCodeInput] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    
    // Find order matching code
    const cleaned = trackingCodeInput.trim().toUpperCase();
    try {
      const response = await fetch(`/api/orders?trackingCode=${cleaned}`);
      if (response.ok) {
        const data = await response.json();
        if (data && data.length > 0) {
          // Map backend order to frontend structure
          const backendOrder = data[0];
          setSearchedOrder({
            id: backendOrder.id,
            customerName: backendOrder.customerName,
            phone: backendOrder.phone,
            postcode: backendOrder.postcode,
            address: backendOrder.address,
            trackingCode: backendOrder.trackingCode,
            items: backendOrder.items || [],
            totalPrice: backendOrder.totalPrice,
            status: backendOrder.status,
            date: backendOrder.date,
            smsLogged: backendOrder.smsLogs || [],
          });
          return;
        }
      }
    } catch (err) {
      console.error('Error fetching tracking status:', err);
    }

    // Fallback to local state
    const found = orders.find((o) => o.trackingCode.toUpperCase() === cleaned || o.id.toUpperCase() === cleaned);
    setSearchedOrder(found || null);
  };

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-hidden text-zinc-100">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl bg-dark-matte border border-dark-border rounded-xl p-6 shadow-2xl overflow-y-auto max-h-[85vh]"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 left-4 text-zinc-500 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <h2 className="text-base font-black text-white flex items-center gap-2 mb-4">
            <Search className="h-5 w-5 text-gold-400" />
            <span>سامانه هوشمند پیگیری سفارشات مرکزی (TimeLux تهران)</span>
          </h2>

          {/* Search Bar Input */}
          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              required
              value={trackingCodeInput}
              onChange={(e) => setTrackingCodeInput(e.target.value)}
              placeholder="کد رهگیری ۱۲ رقمی سفارش خود را وارد کنید..."
              className="flex-1 bg-dark-deep border border-dark-border rounded-lg text-xs p-3 focus:outline-none focus:border-gold-500 text-center font-mono placeholder-zinc-650"
            />
            <button
              type="submit"
              className="bg-gold-500 hover:bg-gold-600 text-black font-extrabold text-xs px-5 py-3 rounded-lg transition-all"
            >
              رهگیری مرسوله
            </button>
          </form>

          {/* Search Result display logic */}
          <div className="mt-6">
            {hasSearched ? (
              searchedOrder ? (
                <div className="space-y-6">
                  {/* Status Steps Tracker UI */}
                  <div className="bg-dark-deep rounded-xl p-5 border border-dark-border">
                    <h3 className="text-xs font-bold text-zinc-400 mb-4 text-center">وضعیت لحظه‌ای فیزیکی مرسوله</h3>
                    
                    <div className="flex justify-between items-center relative py-4">
                      {/* Connection lines */}
                      <div className="absolute left-6 right-6 top-1/2 h-0.5 bg-zinc-800 -translate-y-1/2 z-0" />
                      
                      {/* Interactive segments progress */}
                      <div 
                        className="absolute right-6 top-1/2 h-0.5 bg-gold-500 -translate-y-1/2 z-0 transition-all duration-700" 
                        style={{
                          left: searchedOrder.status === 'pending' ? 'calc(100% - 24px - 24px)' : 
                                searchedOrder.status === 'processing' ? '66%' : 
                                searchedOrder.status === 'shipped' ? '33%' : '24px'
                        }}
                      />

                      {/* Pending Step */}
                      <div className="flex flex-col items-center z-10">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                          ['pending', 'processing', 'shipped', 'delivered'].includes(searchedOrder.status)
                            ? 'bg-gold-500 border-gold-500 text-black'
                            : 'bg-dark-matte border-zinc-800 text-zinc-500'
                        }`}>
                          ۱
                        </div>
                        <span className="text-[10px] mt-2 font-bold text-zinc-300">در انتظار تایید</span>
                      </div>

                      {/* Processing Step */}
                      <div className="flex flex-col items-center z-10">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                          ['processing', 'shipped', 'delivered'].includes(searchedOrder.status)
                            ? 'bg-gold-500 border-gold-500 text-black'
                            : 'bg-dark-matte border-zinc-800 text-zinc-500'
                        }`}>
                          ۲
                        </div>
                        <span className="text-[10px] mt-2 font-bold text-zinc-300">آماده سازی شعبه</span>
                      </div>

                      {/* Shipped Step */}
                      <div className="flex flex-col items-center z-10">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                          ['shipped', 'delivered'].includes(searchedOrder.status)
                            ? 'bg-gold-500 border-gold-500 text-black'
                            : 'bg-dark-matte border-zinc-800 text-zinc-500'
                        }`}>
                          ۳
                        </div>
                        <span className="text-[10px] mt-2 font-bold text-zinc-300">تحویل پیک VIP</span>
                      </div>

                      {/* Delivered Step */}
                      <div className="flex flex-col items-center z-10">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold border transition-colors ${
                          searchedOrder.status === 'delivered'
                            ? 'bg-gold-500 border-gold-500 text-black'
                            : 'bg-dark-matte border-zinc-800 text-zinc-500'
                        }`}>
                          ۴
                        </div>
                        <span className="text-[10px] mt-2 font-bold text-zinc-300">تحویل خریدار</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Overview receipt elements */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="bg-dark-deep rounded-xl p-4 border border-dark-border space-y-2">
                      <span className="font-bold text-gold-400 block pb-1 border-b border-zinc-800 mb-2">اطلاعات فاکتور ارسال</span>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">خریدار گرامی:</span>
                        <span className="font-bold">{searchedOrder.customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">مجموع تراکنش پرداختی:</span>
                        <span className="font-bold text-gold-300">{formatPrice(searchedOrder.totalPrice)} تومان</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-500">تاریخ خرید:</span>
                        <span>{searchedOrder.date}</span>
                      </div>
                    </div>

                    <div className="bg-dark-deep rounded-xl p-4 border border-dark-border space-y-2">
                      <span className="font-bold text-gold-400 block pb-1 border-b border-zinc-800 mb-2">مقصد و لوکیشن ارسال</span>
                      <div className="flex gap-1">
                        <MapPin className="h-4 w-4 text-gold-400 shrink-0" />
                        <span className="leading-relaxed">{searchedOrder.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* SMS dispatch events logs list */}
                  <div className="bg-[#121214] rounded-xl p-4 border border-zinc-850 space-y-3">
                    <span className="text-xs font-bold text-zinc-400 flex items-center gap-1.5 pb-2 border-b border-zinc-800/60">
                      <MessageSquare className="h-4 w-4 text-gold-400" />
                      پیامک‌های مخابراتی دیسپچ‌شده به همراه خریدار (شبیه‌سازی شده)
                    </span>

                    <div className="space-y-2.5">
                      {searchedOrder.smsLogged.map((sms, i) => (
                        <div key={i} className="bg-dark-deep p-2.5 rounded border border-zinc-800 text-[11px] font-mono leading-relaxed">
                          <div className="flex justify-between text-zinc-500 text-[10px] mb-1">
                            <span>گروه مخابراتی پیامک ملی</span>
                            <span>{searchedOrder.date}</span>
                          </div>
                          <p className="text-zinc-300 text-left">{sms}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center p-8 bg-red-500/5 rounded-xl border border-red-500/20 text-xs space-y-2">
                  <span className="text-red-400 font-bold block">متاسفیم؛ کدرهگیری مورد نظر یافت نشد</span>
                  <p className="text-zinc-400">لطفاً مطمئن شوید که کد وارد شده دقیقاً مطابق با کدرهگیری فاکتور خرید صادرشده توسط درگاه است. (کد نمونه: رولکس را بخرید و تفضیل کد را کپی کنید)</p>
                </div>
              )
            ) : (
              <div className="text-center p-12 bg-dark-deep rounded-xl border border-dark-border text-xs text-zinc-500">
                <FileText className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
                <p>در انتظار وارد کردن کد رهگیری برای رصد وضعیت فیزیکی مرسوله...</p>
                <span className="text-[10px] mt-1 text-zinc-650 block">با ثبت اسناد کالا فورا کدرهگیری ۱۲ رقمی خدمتتان ارائه می‌شود.</span>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
