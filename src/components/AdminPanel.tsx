/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WatchProduct, Order, OrderStatus } from '../types';
import { Package, ShoppingBag, Plus, Trash2, Edit2, CheckCircle2, TrendingUp, Users, DollarSign, MessageSquare, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';

interface AdminPanelProps {
  products: WatchProduct[];
  orders: Order[];
  onAddProduct: (newProduct: WatchProduct) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onClose: () => void;
}

export default function AdminPanel({
  products,
  orders,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onClose,
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'stats' | 'products' | 'orders' | 'sms'>('stats');

  // New product form states
  const [newProdName, setNewProdName] = useState('');
  const [newProdPersian, setNewProdPersian] = useState('');
  const [newProdBrand, setNewProdBrand] = useState('');
  const [newProdPersianBrand, setNewProdPersianBrand] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<'men' | 'women' | 'sport' | 'luxury'>('luxury');
  const [newProdStock, setNewProdStock] = useState('5');
  const [newProdColor, setNewProdColor] = useState<'gold' | 'black' | 'silver' | 'blue' | 'brown'>('black');
  const [newProdPersianColor, setNewProdPersianColor] = useState('مشکی کلاسیک');
  const [newProdStrap, setNewProdStrap] = useState<'steel' | 'leather' | 'rubber'>('steel');
  const [newProdPersianStrap, setNewProdPersianStrap] = useState('استیل ضخیم ضد آب');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdImage, setNewProdImage] = useState('https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=600&auto=format&fit=crop');
  
  const [formSuccess, setFormSuccess] = useState(false);

  // Statistics calculation
  const totalRevenue = orders.reduce((acc, curr) => curr.status === 'delivered' || curr.status === 'shipped' || curr.status === 'processing' ? acc + curr.totalPrice : acc, 0);
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const outOfStockCount = products.filter(p => p.stock === 0).length;

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice || !newProdPersian) return;

    const brandKey = newProdBrand || 'Custom';
    const newProductItem: WatchProduct = {
      id: `watch-${Date.now()}`,
      name: newProdName,
      persianName: newProdPersian,
      brand: brandKey,
      persianBrand: newProdPersianBrand || brandKey,
      price: Number(newProdPrice),
      description: newProdDesc || 'ساعت مچی فوق‌العاده با گارانتی ۵ ساله اصالت.',
      fullDescription: newProdDesc || 'این ساعت مچی با بهترین متریال و برترین سطح جزئیات تولید گردیده است.',
      category: newProdCategory,
      specs: {
        movement: 'اتوماتیک مکانیکی درجه ۱ شتاب دار',
        caseSize: '۴۲ میلی‌متر',
        waterResistance: '۱۰۰ متر (۱۰ بار)',
        glassType: 'یاقوت کبود منشوری ضد خش',
        origin: 'تحت لایسنس بین‌المللی'
      },
      image: newProdImage,
      rating: 4.5,
      stock: Number(newProdStock) || 5,
      color: newProdColor,
      persianColor: newProdPersianColor,
      strapMaterial: newProdStrap,
      persianStrapMaterial: newProdPersianStrap,
      isFeatured: true,
      isNew: true
    };

    onAddProduct(newProductItem);
    setFormSuccess(true);
    setTimeout(() => setFormSuccess(false), 3000);

    // Reset simple form inputs
    setNewProdName('');
    setNewProdPersian('');
    setNewProdPrice('');
    setNewProdDesc('');
  };

  // Format price helper
  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  // Flatten SMS logs from all simulated orders
  const smsLogs: { id: string; date: string; phone: string; message: string; status: string }[] = [];
  orders.forEach(o => {
    o.smsLogged.forEach((msg, idx) => {
      smsLogs.push({
        id: `${o.id}-sms-${idx}`,
        date: o.date,
        phone: o.phone,
        message: msg,
        status: 'ارسال موفق'
      });
    });
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-hidden text-zinc-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="w-full max-w-5xl h-[85vh] flex flex-col bg-dark-matte border border-dark-border rounded-2xl shadow-2xl relative"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-dark-border p-5 bg-dark-deep rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-gold-500/10 rounded-lg flex items-center justify-center border border-gold-500/20">
              <Package className="h-5 w-5 text-gold-400" />
            </div>
            <div>
              <h2 className="text-base font-black text-white">پنل بک‌اند و سیستم مدیریتی TimeLux</h2>
              <p className="text-[10px] text-zinc-500">مشاهده تحلیل‌ فروش، انبارداری هوشمند و مانیتورینگ پیامکی کالا</p>
            </div>
          </div>
          <button
            id="btn-close-admin"
            onClick={onClose}
            className="rounded-full bg-zinc-800 text-zinc-400 hover:text-white px-3 py-1.5 text-xs transition-all shadow-lg border border-dark-border"
          >
            خروج از پنل مدیریت
          </button>
        </div>

        {/* Sidebar + Main Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Internal Navigation menu sidebar */}
          <div className="md:col-span-3 bg-dark-deep p-4 border-l border-zinc-805 flex flex-col gap-1 text-xs shrink-0">
            <button
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all font-bold ${activeTab === 'stats' ? 'bg-gold-500/10 border-r-2 border-gold-500 text-gold-400' : 'text-zinc-450 hover:bg-zinc-850 hover:text-white'}`}
            >
              <TrendingUp className="h-4 w-4" />
              <span>داشبورد و آمار فروشگاه</span>
            </button>
            <button
              onClick={() => setActiveTab('products')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all font-bold ${activeTab === 'products' ? 'bg-gold-500/10 border-r-2 border-gold-500 text-gold-400' : 'text-zinc-450 hover:bg-zinc-850 hover:text-white'}`}
            >
              <Package className="h-4 w-4" />
              <span>مدیریت ویترین و انبار ({(products.length).toLocaleString('fa-IR')})</span>
            </button>
            <button
              onClick={() => setActiveTab('orders')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all font-bold ${activeTab === 'orders' ? 'bg-gold-500/10 border-r-2 border-gold-500 text-gold-400' : 'text-zinc-450 hover:bg-zinc-850 hover:text-white'}`}
            >
              <ShoppingBag className="h-4 w-4" />
              <span>مدیریت سفارش‌ها ({(orders.length).toLocaleString('fa-IR')})</span>
              {pendingOrdersCount > 0 && (
                <span className="mr-auto h-4 px-1.5 min-w-[16px] bg-red-600 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                  {pendingOrdersCount.toLocaleString('fa-IR')} جدید
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('sms')}
              className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all font-bold ${activeTab === 'sms' ? 'bg-gold-500/10 border-r-2 border-gold-500 text-gold-400' : 'text-zinc-450 hover:bg-zinc-850 hover:text-white'}`}
            >
              <MessageSquare className="h-4 w-4" />
              <span>سیستم پیامک خودکار ({(smsLogs.length).toLocaleString('fa-IR')})</span>
            </button>

            {/* Quick credentials simulation card */}
            <div className="mt-auto rounded-xl bg-dark-matte border border-zinc-800 p-3 text-[10px] text-zinc-500 font-light leading-relaxed">
              <span className="font-bold text-gold-400 block mb-1">اتصال دیتابیس لوکال</span>
              دیتاهای این پنل به دیتابیس client-side متصل بوده و روی مرورگر شما در زمان ویرایش و ثبت نهایی سفارش کلا حفظ می‌گردد.
            </div>
          </div>

          {/* Main content body panel */}
          <div className="md:col-span-9 p-6 overflow-y-auto h-full">
            
            {/* 1. Statistics content */}
            {activeTab === 'stats' && (
              <div className="space-y-6">
                {/* Stats layout row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4">
                    <div className="flex justify-between text-zinc-500 text-[10px] font-bold">
                      <span>کل درآمد وصول‌شده</span>
                      <DollarSign className="h-4 w-4 text-gold-400" />
                    </div>
                    <span className="text-lg font-black text-white mt-2 block font-mono">
                      {formatPrice(totalRevenue)} <span className="text-[10px] font-sans font-light text-zinc-400">تومان</span>
                    </span>
                  </div>

                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4">
                    <div className="flex justify-between text-zinc-500 text-[10px] font-bold">
                      <span>سفارش‌های فروشگاه</span>
                      <ShoppingBag className="h-4 w-4 text-gold-400" />
                    </div>
                    <span className="text-xl font-black text-white mt-2 block font-mono">
                      {totalOrdersCount.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-light text-zinc-400">فاکتور</span>
                    </span>
                  </div>

                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4">
                    <div className="flex justify-between text-zinc-500 text-[10px] font-bold">
                      <span>سفارش‌های جدید معلق</span>
                      <AlertCircle className="h-4 w-4 text-red-400" />
                    </div>
                    <span className="text-xl font-black text-white mt-2 block font-mono">
                      {pendingOrdersCount.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-light text-zinc-400">مورد</span>
                    </span>
                  </div>

                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4">
                    <div className="flex justify-between text-zinc-500 text-[10px] font-bold">
                      <span>اتمام موجودی انبار</span>
                      <Package className="h-4 w-4 text-red-450" />
                    </div>
                    <span className="text-xl font-black text-white mt-2 block font-mono">
                      {outOfStockCount.toLocaleString('fa-IR')} <span className="text-[10px] font-sans font-light text-zinc-400">کالا</span>
                    </span>
                  </div>
                </div>

                {/* Sales simulation analysis visualization */}
                <div className="bg-dark-deep rounded-xl border border-dark-border p-5">
                  <h3 className="text-xs font-bold text-zinc-200 mb-4 flex items-center gap-1.5 border-b border-zinc-800 pb-2">
                    <TrendingUp className="h-4 w-4 text-gold-400" />
                    نمودار رشد هفتگی فروش شعبه تهران بزرگ (خرداد ۱۴۰۵)
                  </h3>

                  {/* HTML Bar chart design */}
                  <div className="flex items-end h-40 gap-4 pt-4 px-2">
                    {[
                      { week: 'هفته اول', amt: 145000000, height: 'h-1/5' },
                      { week: 'هفته دوم', amt: 232000000, height: 'h-2/5' },
                      { week: 'هفته سوم', amt: 310000000, height: 'h-3/5' },
                      { week: 'هفته جاری', amt: totalRevenue || 450000000, height: 'h-5/5' },
                    ].map((w, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end">
                        <span className="text-[9px] text-zinc-500 mb-1">{formatPrice(w.amt)} ت</span>
                        <div className={`w-full rounded-t bg-gradient-to-t from-gold-700 to-gold-400 opacity-80 hover:opacity-100 transition-all ${w.height}`} />
                        <span className="text-[10px] text-zinc-450 mt-2 font-bold">{w.week}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Grid info boxes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4 text-xs space-y-2">
                    <span className="font-bold text-gold-400 block pb-1 border-b border-zinc-800 mb-2">اطلاعات صنف و وب‌سرویس</span>
                    <p className="text-zinc-400 leading-relaxed font-light">
                      این فروشگاه به درگاه‌های واسط تست شتاب متصل بوده و کدهای ارسالی تستی بلافاصله در بخش گزارش رویداد صادر می‌گردند. اتصال با سرورهای مخابراتی تهران جهت تست پیامک، به صورت ۱۰۰٪ شبیه‌سازی گردیده است.
                    </p>
                  </div>

                  <div className="bg-dark-deep rounded-xl border border-dark-border p-4 text-xs space-y-2">
                    <span className="font-bold text-gold-400 block pb-1 border-b border-zinc-800 mb-2">تعهدات سئو و سرعت لود</span>
                    <p className="text-zinc-400 leading-relaxed font-light">
                      تمامی تگ‌های استاندارد Schema Markup مخصوص ربات‌های گوگل برای ساعت مچی رولکس، امگا و کاسیو تزریق شده است. زمان رندرینگ ثانویه به دلیل ساختار بهینه Tailwind زیر ۵۰ میلی‌ثانیه برآورد می‌شود.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Products section */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                
                {/* Form to add a new product */}
                <form onSubmit={handleCreateProduct} className="bg-dark-deep rounded-xl p-5 border border-dark-border space-y-4">
                  <h3 className="text-xs font-black text-gold-400 border-b border-zinc-800 pb-2">
                    افزودن محصول جدید به ویترین فروشگاه
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">نام لاتین ساعت *</label>
                      <input
                        type="text"
                        required
                        value={newProdName}
                        onChange={(e) => setNewProdName(e.target.value)}
                        placeholder="مثال: Seiko Prospex"
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                    
                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">نام فارسی ساعت *</label>
                      <input
                        type="text"
                        required
                        value={newProdPersian}
                        onChange={(e) => setNewProdPersian(e.target.value)}
                        placeholder="مثال: سیکو پراسپکس خلبانی"
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">برند انگلیسی *</label>
                      <input
                        type="text"
                        required
                        value={newProdBrand}
                        onChange={(e) => setNewProdBrand(e.target.value)}
                        placeholder="مثال: Seiko"
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">برند فارسی *</label>
                      <input
                        type="text"
                        value={newProdPersianBrand}
                        onChange={(e) => setNewProdPersianBrand(e.target.value)}
                        placeholder="مثال: سیکو"
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">قیمت نهایی (تومان) *</label>
                      <input
                        type="number"
                        required
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(e.target.value)}
                        placeholder="مثال: 15500000"
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">دسته بندی کالا *</label>
                      <select
                        value={newProdCategory}
                        onChange={(e: any) => setNewProdCategory(e.target.value)}
                        className="w-full bg-dark-matte text-zinc-150 border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      >
                        <option value="men">ساعت مردانه</option>
                        <option value="women">ساعت زنانه</option>
                        <option value="sport">ساعت اسپرت</option>
                        <option value="luxury">ساعت لوکس</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">موجودی انبار</label>
                      <input
                        type="number"
                        value={newProdStock}
                        onChange={(e) => setNewProdStock(e.target.value)}
                        className="w-full bg-dark-matte border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">رنگ فارسی ساعت</label>
                      <input
                        type="text"
                        value={newProdPersianColor}
                        onChange={(e) => setNewProdPersianColor(e.target.value)}
                        className="w-full bg-dark-matte border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] text-zinc-400 block mb-1">بند مچی ساعت</label>
                      <input
                        type="text"
                        value={newProdPersianStrap}
                        onChange={(e) => setNewProdPersianStrap(e.target.value)}
                        className="w-full bg-dark-matte border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-zinc-400 block mb-1">توضیح کوتاه ویترین ساعت</label>
                    <input
                      type="text"
                      value={newProdDesc}
                      onChange={(e) => setNewProdDesc(e.target.value)}
                      placeholder="یک خط درباره موتور این قطعه نفیس بنویسید..."
                      className="w-full bg-dark-matte border border-zinc-800 px-3 py-1.5 rounded-lg text-xs"
                    />
                  </div>

                  {formSuccess && (
                    <div className="bg-green-500/10 text-green-400 text-xs p-2 rounded-lg border border-green-500/20">
                      ✓ ساعت با موفقیت به ویترین فروشگاه اضافه شد و در صفحه اصلی و شاپ قابل خریداری است!
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-black font-extrabold text-xs px-4 py-2 rounded-lg transition-all"
                  >
                    <Plus className="h-4 w-4" />
                    <span>افزودن به پایگاه کالا</span>
                  </button>
                </form>

                {/* Table containing product inventories */}
                <div className="bg-dark-deep rounded-xl border border-dark-border overflow-hidden">
                  <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/20">
                    <span className="text-xs font-bold text-zinc-200">کالاهای ثبت‌شده در ویترین</span>
                    <span className="text-[10px] text-zinc-500">پشتیبانی از حذف تکی</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-right whitespace-nowrap">
                      <thead className="bg-dark-matte text-zinc-450 border-b border-dark-border">
                        <tr>
                          <th className="p-3">نام فارسی</th>
                          <th className="p-3">برند</th>
                          <th className="p-3">قیمت نهایی</th>
                          <th className="p-3">انبار</th>
                          <th className="p-3">دسته بندی</th>
                          <th className="p-3">عملیات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50">
                        {products.map((p) => (
                          <tr key={p.id} className="hover:bg-zinc-850/25">
                            <td className="p-3 font-bold text-zinc-100">{p.persianName}</td>
                            <td className="p-3 text-gold-400">{p.brand}</td>
                            <td className="p-2.5 font-mono">{formatPrice(p.price)} تومان</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] ${p.stock > 0 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                {p.stock.toLocaleString('fa-IR')} عدد
                              </span>
                            </td>
                            <td className="p-3 opacity-80">{p.category === 'luxury' ? 'لوکس' : p.category === 'sport' ? 'اسپرت' : p.category === 'men' ? 'مردانه' : 'زنانه'}</td>
                            <td className="p-3">
                              <button
                                id={`btn-admin-del-${p.id}`}
                                onClick={() => onDeleteProduct(p.id)}
                                className="text-zinc-500 hover:text-red-500 p-1"
                                title="حذف این ساعت"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* 3. Orders list section */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="bg-dark-deep rounded-xl border border-dark-border overflow-hidden">
                  <div className="p-4 border-b border-zinc-800 bg-zinc-950/20">
                    <h3 className="text-xs font-bold text-zinc-200">سفارش‌های دریافتی (پیک تهران و پست)</h3>
                  </div>

                  <div className="overflow-x-auto">
                    {orders.length > 0 ? (
                      <table className="w-full text-xs text-right whitespace-nowrap">
                        <thead className="bg-dark-matte text-zinc-450 border-b border-dark-border">
                          <tr>
                            <th className="p-3">نام مشتری</th>
                            <th className="p-3">رهگیری</th>
                            <th className="p-3">شماره تماس</th>
                            <th className="p-3">جمع فاکتور</th>
                            <th className="p-3">وضعیت ارسال</th>
                            <th className="p-3">آدرس تحویل</th>
                            <th className="p-3">عملیات لجستیک</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/10">
                          {orders.slice().reverse().map((o) => (
                            <tr key={o.id} className="hover:bg-zinc-850/20">
                              <td className="p-3 font-bold text-zinc-100">{o.customerName}</td>
                              <td className="p-3 font-mono text-gold-400 text-[11px]">{o.trackingCode}</td>
                              <td className="p-3 text-zinc-300 font-mono">{o.phone}</td>
                              <td className="p-3 font-semibold font-mono text-gold-300">{formatPrice(o.totalPrice)} تومان</td>
                              <td className="p-3">
                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  o.status === 'delivered' ? 'bg-green-500/10 text-green-400' :
                                  o.status === 'shipped' ? 'bg-sky-500/10 text-sky-400' :
                                  o.status === 'processing' ? 'bg-amber-500/10 text-amber-400' :
                                  'bg-zinc-800 text-zinc-400'
                                }`}>
                                  {o.status === 'pending' ? 'در انتظار تایید' :
                                   o.status === 'processing' ? 'در حال بسته‌بندی' :
                                   o.status === 'shipped' ? 'تحویل به پیک شوفر' : 
                                   'تحویل خریدار شد'}
                                </span>
                              </td>
                              <td className="p-3 max-w-[150px] truncate opacity-70" title={o.address}>{o.address}</td>
                              <td className="p-3 flex gap-1">
                                {o.status === 'pending' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus(o.id, 'processing')}
                                    className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[10px] px-2 py-1 rounded"
                                  >
                                    تایید و بسته‌بندی
                                  </button>
                                )}
                                {o.status === 'processing' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus(o.id, 'shipped')}
                                    className="bg-gold-500 text-black text-[10px] px-2 py-1 rounded font-bold"
                                  >
                                    تحویل پیک VIP
                                  </button>
                                )}
                                {o.status === 'shipped' && (
                                  <button
                                    onClick={() => onUpdateOrderStatus(o.id, 'delivered')}
                                    className="bg-green-600 text-white text-[10px] px-2 py-1 rounded"
                                  >
                                    رسید تحویل نهایی
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <div className="p-8 text-center text-zinc-500">
                        هنوز سفارشی به ثبت نرسیده است. ابتدا محصولی سفارش دهید.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 4. SMS logs list */}
            {activeTab === 'sms' && (
              <div className="space-y-6">
                <div className="bg-dark-deep rounded-xl border border-dark-border p-5">
                  <h3 className="text-xs font-bold text-zinc-200 mb-4 flex items-center gap-1.5 border-b border-zinc-800/80 pb-2">
                    <MessageSquare className="h-4 w-4 text-gold-400" />
                    لاگ رویدادهای سرور پیامک کوتاهی دلیوری موقت
                  </h3>

                  <div className="space-y-3">
                    {smsLogs.length > 0 ? (
                      smsLogs.slice().reverse().map((log) => (
                        <div key={log.id} className="bg-[#121214] border border-zinc-800/70 p-3 rounded-lg relative overflow-hidden text-xs">
                          <div className="absolute top-0 bottom-0 left-0 w-1 bg-gold-500" />
                          <div className="flex justify-between text-[11px] text-zinc-500">
                            <span className="font-mono">گیرنده: {log.phone}</span>
                            <span>{log.date} — {log.status} ✓</span>
                          </div>
                          <p className="mt-2 text-zinc-300 font-mono text-left leading-relaxed">{log.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-zinc-550 text-xs">
                        در حال حاضر پیامکی در حافظه موقت دیسپچ نشده است. با ارسال اولین پیش فاکتور یا غواصی وضعیت مرسوله، پیامک‌ها در این گیت رصد می‌شوند.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </motion.div>
    </div>
  );
}
