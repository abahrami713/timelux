/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WatchProduct } from '../types';
import { X, GitCompare, Sparkles, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ComparePanelProps {
  isOpen: boolean;
  onClose: () => void;
  comparingProducts: WatchProduct[];
  onRemoveCompare: (product: WatchProduct) => void;
  onAddToCart: (product: WatchProduct) => void;
}

export default function ComparePanel({
  isOpen,
  onClose,
  comparingProducts,
  onRemoveCompare,
  onAddToCart,
}: ComparePanelProps) {
  if (!isOpen) return null;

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
          className="relative w-full max-w-5xl bg-dark-matte border border-dark-border rounded-2xl flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-dark-border p-5 bg-dark-deep rounded-t-2xl">
            <div className="flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-gold-400" />
              <h2 className="text-sm font-black text-white">سامانه مقایسه فنی ساعت‌های مچی (TimeLux)</h2>
              <span className="text-[10px] bg-gold-500/10 text-gold-400 border border-gold-400/20 rounded px-2">
                جدول همپوشانی کالیبر و کیس
              </span>
            </div>
            <button
              id="btn-close-compare"
              onClick={onClose}
              className="rounded-full bg-zinc-800 text-zinc-400 hover:text-white px-3 py-1 text-xs border border-dark-border"
            >
              بستن مقایسه
            </button>
          </div>

          {/* Comparison Content */}
          <div className="flex-1 overflow-x-auto overflow-y-auto p-6">
            {comparingProducts.length > 0 ? (
              <div className="min-w-[600px] grid grid-cols-12 gap-4">
                
                {/* Labels Column */}
                <div className="col-span-3 space-y-6 pt-52 text-xs text-zinc-400 font-bold divide-y divide-zinc-800">
                  <div className="py-2.5">برند محصول</div>
                  <div className="py-2.5">قیمت تقریبی</div>
                  <div className="py-2.5">نوع موتور و کالیبر</div>
                  <div className="py-2.5">ابعاد و قطر قاب</div>
                  <div className="py-2.5">مقاومت در آب</div>
                  <div className="py-2.5">جنس شیشه محافظ</div>
                  <div className="py-2.5">کشور سازنده</div>
                  <div className="py-2.5">بند همراه</div>
                  <div className="py-2.5">خرید نهایی</div>
                </div>

                {/* Products loop Columns */}
                <div className="col-span-9 grid grid-cols-3 gap-4">
                  {comparingProducts.map((p) => (
                    <div
                      key={p.id}
                      className="bg-dark-deep rounded-xl border border-dark-border p-4 flex flex-col justify-between text-xs relative group hover:border-gold-500/40"
                    >
                      {/* Delete index */}
                      <button
                        onClick={() => onRemoveCompare(p)}
                        className="absolute top-2 left-2 text-zinc-500 hover:text-red-400"
                        title="حذف از مقایسه"
                      >
                        <X className="h-4 w-4" />
                      </button>

                      {/* Top Preview */}
                      <div className="flex flex-col items-center justify-center h-44 mb-4 border-b border-zinc-800/60 pb-3">
                        <img src={p.image} alt={p.persianName} referrerPolicy="no-referrer" className="h-28 object-contain" />
                        <h3 className="font-bold text-center text-zinc-150 mt-2 line-clamp-1">{p.persianName}</h3>
                        <span className="text-[10px] text-zinc-500 font-mono mt-0.5">{p.name}</span>
                      </div>

                      {/* Specs listings values matching rows spacing */}
                      <div className="space-y-6 text-center text-zinc-300 divide-y divide-zinc-800/30">
                        <div className="py-2.5 font-bold uppercase tracking-widest text-gold-400">{p.brand}</div>
                        <div className="py-2.5 text-gold-300 font-mono font-bold">{formatPrice(p.price)} تومان</div>
                        <div className="py-2.5 text-[11px] line-clamp-1" title={p.specs.movement}>{p.specs.movement}</div>
                        <div className="py-2.5">{p.specs.caseSize}</div>
                        <div className="py-2.5">{p.specs.waterResistance}</div>
                        <div className="py-2.5">{p.specs.glassType}</div>
                        <div className="py-2.5">{p.specs.origin}</div>
                        <div className="py-2.5">{p.persianStrapMaterial}</div>
                        <div className="py-2 flex justify-center">
                          <button
                            id={`btn-comp-cart-${p.id}`}
                            onClick={() => onAddToCart(p)}
                            className="bg-gradient-to-r from-gold-600 to-gold-400 text-black font-extrabold px-4 py-1.5 rounded text-[11px] hover:brightness-110"
                          >
                            خرید کالا
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Empty placeholders to fill 3 columns */}
                  {Array.from({ length: 3 - comparingProducts.length }).map((_, idx) => (
                    <div
                      key={idx}
                      className="border border-dashed border-zinc-700/40 rounded-xl flex flex-col items-center justify-center p-8 text-center text-xs text-zinc-650 h-[600px]"
                    >
                      <GitCompare className="h-10 w-10 text-zinc-750 mb-3" />
                      <p>جایگاه خالی مقایسه</p>
                      <span className="text-[10px] mt-1 text-zinc-600">می‌توانید ساعت دیگری را از ویترین کالا به این کادر بیفزایید.</span>
                    </div>
                  ))}
                </div>

              </div>
            ) : (
              <div className="text-center p-12 space-y-3">
                <GitCompare className="h-12 w-12 text-zinc-700 mx-auto" />
                <h3 className="text-sm font-bold text-zinc-300">هیچ ساعتی مچی برای همپوشانی گزینش نشده است</h3>
                <p className="text-xs text-zinc-500">از ویترین فروشگاه با کلیک روی آیکون مقایسه (سایکل تلاقی)، دو یا چند ساعت مچی را در این پنل بیاورید.</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
