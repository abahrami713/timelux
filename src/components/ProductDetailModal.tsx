/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WatchProduct, Testimonial } from '../types';
import { X, Star, ShieldCheck, Truck, RefreshCw, Calendar, ShoppingCart, Heart, GitCompare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';

interface ProductDetailModalProps {
  product: WatchProduct | null;
  onClose: () => void;
  onAddToCart: (product: WatchProduct) => void;
  onToggleFavorite: (product: WatchProduct) => void;
  isFavorite: boolean;
  onToggleCompare: (product: WatchProduct) => void;
  isComparing: boolean;
  testimonials: Testimonial[];
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
  onToggleCompare,
  isComparing,
  testimonials,
}: ProductDetailModalProps) {
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'reviews'>('desc');

  if (!product) return null;

  // Filter reviews for this product
  const productReviews = testimonials.filter(
    (t) => t.watchBought.toLowerCase().includes(product.brand.toLowerCase()) || 
           t.watchBought.toLowerCase().includes(product.name.toLowerCase())
  );

  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-dark-border bg-dark-matte text-zinc-100 shadow-[0_24px_50px_rgba(0,0,0,0.8)]"
        >
          {/* Close button */}
          <button
            id="btn-close-detail"
            onClick={onClose}
            className="absolute top-4 left-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-dark-deep/80 border border-dark-border text-zinc-400 hover:text-white hover:border-gold-500 hover:bg-gold-500/10 transition-all"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 md:p-8">
            {/* Image Gallery Column */}
            <div className="md:col-span-5 flex flex-col items-center justify-center bg-dark-deep rounded-xl p-6 border border-dark-border relative overflow-hidden group">
              <div className="absolute top-4 right-4 bg-gold-500/10 text-gold-400 text-xs px-2.5 py-1 rounded-full border border-gold-500/20">
                برند اورجینال
              </div>
              <img
                src={product.image}
                alt={product.persianName}
                referrerPolicy="no-referrer"
                className="h-64 object-contain transition-transform duration-500 group-hover:scale-105"
              />
              <div className="mt-4 flex gap-2">
                <span className="h-2 w-8 rounded bg-gold-500"></span>
                <span className="h-2 w-2 rounded bg-zinc-700"></span>
                <span className="h-2 w-2 rounded bg-zinc-700"></span>
              </div>
            </div>

            {/* details Info Column */}
            <div className="md:col-span-7 flex flex-col justify-between">
              <div>
                {/* Brand & Stars */}
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-widest text-gold-400 font-black">
                    {product.brand} — {product.persianBrand}
                  </span>
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-gold-400 text-gold-400" />
                    <span className="text-sm font-bold text-zinc-200">
                      {product.rating.toLocaleString('fa-IR')}
                    </span>
                    <span className="text-xs text-zinc-500">({(productReviews.length || 3).toLocaleString('fa-IR')} دیدگاه)</span>
                  </div>
                </div>

                {/* Title */}
                <h2 className="mt-2 text-2xl font-black text-white leading-tight">
                  {product.persianName}
                </h2>
                <span className="text-xs text-zinc-400 block font-mono mt-1">
                  {product.name}
                </span>

                {/* Pricing / Stock */}
                <div className="mt-4 flex items-baseline gap-2 bg-dark-deep p-4 rounded-xl border border-dark-border">
                  <span className="text-[11px] text-zinc-400">قیمت نمایندگی تهران:</span>
                  <span className="text-2xl font-black text-gold-400">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-xs text-zinc-400">تومان</span>
                  {product.stock > 0 ? (
                    <span className="mr-auto text-xs text-green-400 flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                      موجود در انبار تهران ({product.stock.toLocaleString('fa-IR')} عدد)
                    </span>
                  ) : (
                    <span className="mr-auto text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700">
                      ناموجود در شعبه مرکزی
                    </span>
                  )}
                </div>

                {/* Tabs */}
                <div className="mt-6 border-b border-dark-border flex gap-4 text-sm font-medium">
                  <button
                    id="tab-desc"
                    onClick={() => setActiveTab('desc')}
                    className={`pb-2 border-b-2 transition-all ${
                      activeTab === 'desc'
                        ? 'border-gold-500 text-gold-400'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    معرفی کالا
                  </button>
                  <button
                    id="tab-specs"
                    onClick={() => setActiveTab('specs')}
                    className={`pb-2 border-b-2 transition-all ${
                      activeTab === 'specs'
                        ? 'border-gold-500 text-gold-400'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    مشخصات فنی
                  </button>
                  <button
                    id="tab-reviews"
                    onClick={() => setActiveTab('reviews')}
                    className={`pb-2 border-b-2 transition-all ${
                      activeTab === 'reviews'
                        ? 'border-gold-500 text-gold-400'
                        : 'border-transparent text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    نظرات خریداران ({(productReviews.length || 1).toLocaleString('fa-IR')})
                  </button>
                </div>

                {/* Tab content screens */}
                <div className="mt-4 min-h-[160px] max-h-[200px] overflow-y-auto pr-1">
                  {activeTab === 'desc' && (
                    <div className="text-zinc-300 text-sm leading-relaxed font-light space-y-2">
                      <p>{product.fullDescription}</p>
                      <div className="grid grid-cols-2 gap-2 mt-4 text-xs text-zinc-400">
                        <div className="flex items-center gap-1.5">
                          <CheckCircleShield /> ضمانت اصالت فیزیکی و گارانتی ۵ ساله
                        </div>
                        <div className="flex items-center gap-1.5">
                          <CheckCircleShield /> ارسال فوری ۲ ساعته در شهر تهران
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'specs' && (
                    <div className="space-y-2 text-sm text-zinc-300">
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">نوع موتور:</span>
                        <span className="col-span-2 font-medium">{product.specs.movement}</span>
                      </div>
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">سایز قاب:</span>
                        <span className="col-span-2">{product.specs.caseSize}</span>
                      </div>
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">مقاومت در برابر آب:</span>
                        <span className="col-span-2">{product.specs.waterResistance}</span>
                      </div>
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">نوع و ویژگی شیشه:</span>
                        <span className="col-span-2">{product.specs.glassType}</span>
                      </div>
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">محل مونتاژ / ساخت:</span>
                        <span className="col-span-2">{product.specs.origin}</span>
                      </div>
                      <div className="grid grid-cols-3 py-1.5 border-b border-zinc-800/50">
                        <span className="text-zinc-500 text-xs">جنس بند:</span>
                        <span className="col-span-2">{product.persianStrapMaterial}</span>
                      </div>
                    </div>
                  )}

                  {activeTab === 'reviews' && (
                    <div className="space-y-3">
                      {productReviews.length > 0 ? (
                        productReviews.map((rev) => (
                          <div key={rev.id} className="bg-dark-deep p-3 rounded-lg border border-dark-border text-xs">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-gold-300">{rev.name}</span>
                              <div className="flex gap-1 text-[10px] text-zinc-500">
                                <span>{rev.date}</span>
                              </div>
                            </div>
                            <p className="mt-1.5 text-zinc-300 leading-relaxed font-light">{rev.comment}</p>
                          </div>
                        ))
                      ) : (
                        <div className="bg-dark-deep p-4 rounded-lg border border-dark-border text-center text-zinc-500 text-xs">
                          هنوز دیدگاهی برای این ساعت ثبت نشده است. شما اولین خریدار این اثر برجسته باشید!
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Purchase Call to Actions row */}
              <div className="mt-6 pt-4 border-t border-dark-border flex flex-wrap items-center gap-3">
                <button
                  id={`btn-modal-add-cart`}
                  onClick={() => { onAddToCart(product); }}
                  disabled={product.stock === 0}
                  className="flex-grow md:flex-grow-0 flex items-center justify-center gap-2 bg-gradient-to-r from-gold-600 to-gold-400 hover:brightness-110 active:scale-[0.98] text-black font-extrabold text-sm py-3 px-8 rounded-xl transition-all shadow-md shadow-gold-500/15"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>افزودن به سبد خرید</span>
                </button>

                <div className="flex gap-2">
                  <button
                    id="btn-modal-favorite"
                    onClick={() => { onToggleFavorite(product); }}
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all ${
                      isFavorite
                        ? 'bg-red-500/10 border-red-500 text-red-500'
                        : 'bg-dark-deep border-dark-border text-zinc-400 hover:text-white hover:border-gold-500'
                    }`}
                    title="افزودن به علاقه‌مندی‌ها"
                  >
                    <Heart className="h-5 w-5" fill={isFavorite ? 'currentColor' : 'none'} />
                  </button>

                  <button
                    id="btn-modal-compare"
                    onClick={() => { onToggleCompare(product); }}
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all ${
                      isComparing
                        ? 'bg-gold-500/10 border-gold-500 text-gold-500'
                        : 'bg-dark-deep border-dark-border text-zinc-400 hover:text-white hover:border-gold-400'
                    }`}
                    title="افزودن به مقایسه سریع"
                  >
                    <GitCompare className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Luxury assurances ticker */}
          <div className="bg-dark-deep py-4 px-8 border-t border-dark-border grid grid-cols-3 gap-2 text-center text-xs text-zinc-400">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-4 w-4 text-gold-400 shrink-0" />
              <span>۵ سال گارانتی کتبی اصالت</span>
            </div>
            <div className="flex items-center justify-center gap-2 border-x border-zinc-800">
              <Truck className="h-4 w-4 text-gold-400 shrink-0" />
              <span>ارسال VIP شبانه‌روزی</span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <RefreshCw className="h-4 w-4 text-gold-400 shrink-0" />
              <span>۷ روز تضمین طلایی تعویض</span>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

// Sparkly bullet shield icon
function CheckCircleShield() {
  return (
    <svg className="h-3.5 w-3.5 text-gold-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
