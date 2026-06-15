/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WatchProduct } from '../types';
import { Eye, Heart, GitCompare, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  key?: string;
  product: WatchProduct;
  onQuickView: (product: WatchProduct) => void;
  onAddToCart: (product: WatchProduct) => void;
  onToggleFavorite: (product: WatchProduct) => void;
  isFavorite: boolean;
  onToggleCompare: (product: WatchProduct) => void;
  isComparing: boolean;
}

export default function ProductCard({
  product,
  onQuickView,
  onAddToCart,
  onToggleFavorite,
  isFavorite,
  onToggleCompare,
  isComparing,
}: ProductCardProps) {
  // Format price helper
  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  return (
    <motion.div
      id={`product-card-${product.id}`}
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl bg-dark-card border border-dark-border p-4 transition-all hover:shadow-[0_12px_30px_rgba(197,130,45,0.15)] hover:border-gold-500/50"
    >
      {/* Badges */}
      <div className="absolute top-6 right-6 z-10 flex flex-col gap-2">
        {product.isNew && (
          <span className="rounded bg-gold-500 px-2.5 py-1 text-[11px] font-bold text-black shadow-lg">
            جدید
          </span>
        )}
        {product.stock <= 2 && product.stock > 0 && (
          <span className="rounded bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-lg">
            فقط {product.stock} عدد مانده
          </span>
        )}
        {product.stock === 0 && (
          <span className="rounded bg-zinc-800 px-2.5 py-1 text-[11px] font-bold text-zinc-400">
            ناموجود
          </span>
        )}
      </div>

      {/* Hover Toolbar */}
      <div className="absolute top-6 left-6 z-10 flex flex-col gap-2 opacity-0 translate-x-[-10px] transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0">
        <button
          id={`btn-fav-${product.id}`}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(product); }}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
            isFavorite
              ? 'bg-red-500/20 border-red-500 text-red-500'
              : 'bg-dark-matte border-dark-border text-zinc-400 hover:text-gold-400 hover:border-gold-400'
          }`}
          title="افزودن به علاقه‌مندی‌ها"
        >
          <Heart className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} />
        </button>

        <button
          id={`btn-compare-${product.id}`}
          onClick={(e) => { e.stopPropagation(); onToggleCompare(product); }}
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
            isComparing
              ? 'bg-gold-500/20 border-gold-500 text-gold-500'
              : 'bg-dark-matte border-dark-border text-zinc-400 hover:text-gold-400 hover:border-gold-400'
          }`}
          title="مقایسه محصول"
        >
          <GitCompare className="h-4 w-4" />
        </button>

        <button
          id={`btn-view-${product.id}`}
          onClick={(e) => { e.stopPropagation(); onQuickView(product); }}
          className="flex h-9 w-9 items-center justify-center rounded-full border bg-dark-matte border-dark-border text-zinc-400 hover:text-gold-400 hover:border-gold-400 transition-all"
          title="نمایش سریع جزئیات"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Product Image Stage */}
      <div 
        onClick={() => onQuickView(product)}
        className="relative flex h-52 w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg bg-dark-matte p-4"
      >
        <div className="absolute inset-0 bg-radial-gradient from-gold-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <img
          src={product.image}
          alt={product.persianName}
          referrerPolicy="no-referrer"
          className="h-full max-h-40 object-contain transition-transform duration-500 group-hover:scale-110"
        />
      </div>

      {/* Product Content info */}
      <div className="mt-4 flex flex-col flex-grow">
        <span className="text-xs font-semibold text-gold-400 uppercase tracking-widest">
          {product.brand}
        </span>
        <h3 
          onClick={() => onQuickView(product)}
          className="mt-1 line-clamp-1 cursor-pointer text-sm font-bold text-zinc-100 transition-colors hover:text-gold-400"
        >
          {product.persianName}
        </h3>
        <p className="mt-2 line-clamp-2 text-xs text-zinc-400 font-light leading-relaxed">
          {product.description}
        </p>

        {/* Rating and Spec summary */}
        <div className="mt-3 flex items-center justify-between text-xs text-zinc-400">
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />
            <span className="font-bold text-zinc-300">{product.rating.toLocaleString('fa-IR')}</span>
          </div>
          <div className="rounded-full bg-zinc-800/60 px-2 py-0.5 text-[11px] text-zinc-300 border border-zinc-700/30">
            {product.specs.origin} | {product.persianColor}
          </div>
        </div>

        {/* Divider */}
        <div className="my-3 border-t border-zinc-800/80" />

        {/* Price and Cart Call to Action */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500">قیمت نهایی</span>
            <span className="text-sm font-black text-gold-300">
              {formatPrice(product.price)}{' '}
              <span className="text-[10px] font-normal text-zinc-400">تومان</span>
            </span>
          </div>

          <button
            id={`btn-add-cart-${product.id}`}
            onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
            disabled={product.stock === 0}
            className={`flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-bold transition-all ${
              product.stock === 0
                ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-gold-600 to-gold-400 text-black hover:brightness-110 active:scale-95 shadow-md shadow-gold-500/10'
            }`}
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>خرید</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
