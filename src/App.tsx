/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  INITIAL_PRODUCTS,
  INITIAL_BLOG_POSTS,
  INITIAL_TESTIMONIALS,
} from './data';
import { WatchProduct, CartItem, Order, BlogPost, Testimonial } from './types';
import { auth, googleAuthProvider } from './lib/firebase.ts';
import { signInWithPopup } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

// Components
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import PaymentGateway from './components/PaymentGateway';
import AdminPanel from './components/AdminPanel';
import ComparePanel from './components/ComparePanel';
import TrackerModal from './components/TrackerModal';

import {
  ShoppingBag,
  Heart,
  GitCompare,
  Search,
  Settings,
  MapPin,
  Phone,
  Clock,
  Menu,
  X,
  Compass,
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Star,
  BookOpen,
  Calendar,
  MessageSquare,
  Facebook,
  Instagram,
  Twitter,
  Send,
  Users,
  AlertOctagon,
} from 'lucide-react';

export default function App() {
  // Brand / Product Lists State (fetched from DB, default to INITIAL_PRODUCTS)
  const [products, setProducts] = useState<WatchProduct[]>(INITIAL_PRODUCTS);

  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(INITIAL_BLOG_POSTS);

  const [testimonials, setTestimonials] = useState<Testimonial[]>(INITIAL_TESTIMONIALS);

  const [orders, setOrders] = useState<Order[]>([]);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentToken, setCurrentToken] = useState<string>('');
  const [dbUser, setDbUser] = useState<any>(null);

  // Load products list from database
  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        // Map backend products to WatchProduct specs nesting
        const mapped = data.map((p: any) => ({
          id: p.id,
          name: p.name,
          persianName: p.persianName,
          brand: p.brand,
          persianBrand: p.persianBrand,
          price: p.price,
          description: p.description,
          fullDescription: p.fullDescription || '',
          category: p.categoryId,
          specs: {
            movement: p.movement || 'اتوماتیک کالیبر بالا',
            caseSize: p.caseSize || '۴۲ میلی‌متر',
            waterResistance: p.waterResistance || '۱۰۰ متر',
            glassType: p.glassType || 'یاقوت کبود ضد خش',
            origin: p.origin || 'سوئیس'
          },
          image: p.image,
          rating: p.rating || 4.5,
          stock: p.stock ?? 0,
          color: p.color || 'black',
          persianColor: p.persianColor || 'مشکی',
          strapMaterial: p.strapMaterial || 'steel',
          persianStrapMaterial: p.persianStrapMaterial || 'استیل ضد زنگ',
          isFeatured: p.isFeatured ?? false,
          isNew: p.isNew ?? false
        }));
        setProducts(mapped);
      }
    } catch (err) {
      console.error('Error loading products from database:', err);
    }
  };

  // Load orders list from database
  const loadOrders = async (jwtToken?: string) => {
    try {
      const headers: Record<string, string> = {};
      if (jwtToken) {
        headers['Authorization'] = `Bearer ${jwtToken}`;
      }
      const res = await fetch('/api/orders', { headers });
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((o: any) => ({
          id: o.id,
          customerName: o.customerName,
          phone: o.phone,
          postcode: o.postcode,
          address: o.address,
          trackingCode: o.trackingCode,
          items: o.items || [],
          totalPrice: o.totalPrice,
          status: o.status,
          date: o.date,
          smsLogged: o.smsLogs || [],
        }));
        setOrders(mapped);
      }
    } catch (err) {
      console.error('Error loading orders from database:', err);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Set up Firebase Auth listener
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (usr) => {
      if (usr) {
        setCurrentUser(usr);
        const tok = await usr.getIdToken();
        setCurrentToken(tok);
        
        // Fetch/create profile in server
        try {
          const profileRes = await fetch('/api/users/me', {
            headers: {
              'Authorization': `Bearer ${tok}`
            }
          });
          if (profileRes.ok) {
            const profileData = await profileRes.json();
            setDbUser(profileData);
          }
        } catch (err) {
          console.error('Error fetching user profile:', err);
        }

        loadOrders(tok);
      } else {
        setCurrentUser(null);
        setCurrentToken('');
        setDbUser(null);
        loadOrders();
      }
    });

    return () => unsubscribe();
  }, []);

  // Cart / Favorites / Comparison
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('timelux_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [favorites, setFavorites] = useState<WatchProduct[]>(() => {
    const saved = localStorage.getItem('timelux_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  const [compares, setCompares] = useState<WatchProduct[]>(() => {
    const saved = localStorage.getItem('timelux_compares');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('timelux_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('timelux_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('timelux_compares', JSON.stringify(compares));
  }, [compares]);

  // View Routings State (home | shop | about | contact | terms)
  const [currentSection, setCurrentSection] = useState<'home' | 'shop' | 'about' | 'contact' | 'terms'>('home');

  // Modals Toggles State
  const [detailProduct, setDetailProduct] = useState<WatchProduct | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState({ code: '', percent: 0 });
  const [activeGateway, setActiveGateway] = useState<{
    amount: number;
    customerName: string;
    gatewayName: string;
    pendingCustomerData: any;
  } | null>(null);

  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [authErrorDetail, setAuthErrorDetail] = useState<any>(null);
  const [isAuthErrorModalOpen, setIsAuthErrorModalOpen] = useState(false);

  // Shop boutique Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [shopCategory, setShopCategory] = useState<'all' | 'men' | 'women' | 'sport' | 'luxury'>('all');
  const [shopBrand, setShopBrand] = useState<string>('all');
  const [shopPriceRange, setShopPriceRange] = useState<number>(150000000);
  const [shopColor, setShopColor] = useState<string>('all');
  const [shopStrap, setShopStrap] = useState<string>('all');

  // Design Concept Swatches state (allows users to view alternative creative styles)
  const [activeConcept, setActiveConcept] = useState<'midnight' | 'kintsugi' | 'chrono'>('midnight');

  // Hero Image sliders state
  const [currentHeroSlide, setCurrentHeroSlide] = useState(0);
  const heroSlides = [
    {
      title: 'میراث اصالت، زمان‌سنجی نوین',
      subtitle: 'مجموعه انحصاری ساعت‌های رولکس و امگا اورجینال در شعبه الهیه تهران',
      button: 'بازدید از ویترین لوکس',
      img: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=800&auto=format&fit=crop',
    },
    {
      title: 'سادگی شاهکار ماندگار',
      subtitle: 'برترین مینی‌مالیسم‌های ساخت ژاپن و سوئیس با ۵ سال تعهد مکتوب',
      button: 'مشاهده ساعت‌های کلاسیک',
      img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=800&auto=format&fit=crop',
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroSlide((prev) => (prev === 0 ? 1 : 0));
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Format price helper
  const formatPrice = (price: number) => {
    return price.toLocaleString('fa-IR');
  };

  // State handlers - Add to Cart
  const handleAddToCart = (product: WatchProduct) => {
    // Check stock
    if (product.stock === 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });

    // Simple beautiful toast custom response
    showActionToast(`ساعت مچی ${product.persianName} با موفقیت به سبد خرید افزوده شد.`);
  };

  // Update Cart Quantity
  const handleUpdateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    const item = cart.find((i) => i.product.id === productId);
    if (item && qty > item.product.stock) return;

    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
    );
  };

  // Remove Cart Item
  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  // Toggle Favorite Action
  const handleToggleFavorite = (product: WatchProduct) => {
    setFavorites((prev) => {
      const isFav = prev.find((p) => p.id === product.id);
      if (isFav) {
        return prev.filter((p) => p.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  // Toggle Comparison list
  const handleToggleCompare = (product: WatchProduct) => {
    setCompares((prev) => {
      const exists = prev.find((p) => p.id === product.id);
      if (exists) {
        return prev.filter((p) => p.id !== product.id);
      }
      if (prev.length >= 3) {
        showActionToast('شما می‌توانید حداکثر ۳ ساعت مچی را همزمان با یکدیگر مقایسه کنید.');
        return prev;
      }
      return [...prev, product];
    });
  };

  // Toast State
  const [toastText, setToastText] = useState('');
  const showActionToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(''), 4000);
  };

  // Proceed from Drawer to Checkout
  const handleTriggerCheckout = (discount: { code: string; percent: number }) => {
    setIsCartOpen(false);
    setCheckoutDiscount(discount);
    setIsCheckoutOpen(true);
  };

  // Proceed to Payment Gateway
  const handleCheckoutConfirm = (customerData: {
    name: string;
    phone: string;
    postcode: string;
    address: string;
    district: string;
    gateway: string;
  }) => {
    const subtotal = cart.reduce((acc, curr) => acc + curr.product.price * curr.quantity, 0);
    const discountAmount = subtotal * (checkoutDiscount.percent / 100);
    const payableTotal = subtotal - discountAmount;

    setIsCheckoutOpen(false);
    setActiveGateway({
      amount: payableTotal,
      customerName: customerData.name,
      gatewayName: customerData.gateway,
      pendingCustomerData: customerData,
    });
  };

  // Payment Success callback
  const handlePaymentSuccess = async (paymentId: string) => {
    if (!activeGateway) return;

    const { pendingCustomerData, amount } = activeGateway;

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (currentToken) {
        headers['Authorization'] = `Bearer ${currentToken}`;
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          cart: cart.map(item => ({
            productId: item.product.id,
            productName: item.product.persianName,
            price: item.product.price,
            quantity: item.quantity,
          })),
          customerData: pendingCustomerData,
          amount,
        }),
      });

      if (response.ok) {
        const orderResult = await response.json();
        
        // Reset checkout flows
        setCart([]);
        setActiveGateway(null);
        showActionToast(`سفارش گرانبهای شما ثبت دیتابیس شد! کد پیگیری رهیاب: ${orderResult.trackingCode}`);
        
        // Refresh catalog and orders in background
        loadProducts();
        if (currentToken) {
          loadOrders(currentToken);
        } else {
          loadOrders();
        }

        setIsTrackerOpen(true);
      } else {
        const errData = await response.json();
        showActionToast(`خطا در ثبت فاکتور نهایی: ${errData.error}`);
      }
    } catch (err) {
      console.error('Error placing order:', err);
      showActionToast('اتصال با سرور مرکزی فاکتور برقرار نشد');
    }
  };

  // Admin backoffice CRUD integrations
  const handleAdminAddProduct = async (newProduct: WatchProduct) => {
    if (!currentToken) {
      showActionToast('خطا: شما ابتدا باید وارد حساب مدیریت شوید.');
      return;
    }
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
        },
        body: JSON.stringify({
          id: newProduct.id,
          name: newProduct.name,
          persianName: newProduct.persianName,
          brand: newProduct.brand,
          persianBrand: newProduct.persianBrand,
          price: newProduct.price,
          description: newProduct.description,
          fullDescription: newProduct.fullDescription,
          category: newProduct.category,
          movement: newProduct.specs.movement,
          caseSize: newProduct.specs.caseSize,
          waterResistance: newProduct.specs.waterResistance,
          glassType: newProduct.specs.glassType,
          origin: newProduct.specs.origin,
          image: newProduct.image,
          rating: newProduct.rating,
          stock: newProduct.stock,
          color: newProduct.color,
          persianColor: newProduct.persianColor,
          strapMaterial: newProduct.strapMaterial,
          persianStrapMaterial: newProduct.persianStrapMaterial,
        }),
      });

      if (response.ok) {
        showActionToast(`محصول ${newProduct.persianName} با موفقیت در دیتابیس ابری ثبت کالیبر شد.`);
        loadProducts();
      } else {
        const err = await response.json();
        showActionToast(`کارت خطا: ${err.error}`);
      }
    } catch (err) {
      console.error('Error adding product:', err);
    }
  };

  const handleAdminDeleteProduct = async (productId: string) => {
    if (!currentToken) {
      showActionToast('خطا: ورود به سامانه الزامی است.');
      return;
    }
    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${currentToken}`,
        },
      });

      if (response.ok) {
        showActionToast('ساعت مچی با موفقیت از بستر انبار سرور مرکزی حذف گردید.');
        loadProducts();
      } else {
        const err = await response.json();
        showActionToast(`کارت خطا: ${err.error}`);
      }
    } catch (err) {
      console.error('Error deleting product from DB:', err);
    }
  };

  const handleAdminUpdateOrderStatus = async (orderId: string, status: 'pending' | 'processing' | 'shipped' | 'delivered') => {
    if (!currentToken) {
      showActionToast('خطا: ثبت گواهی امنیتی الزامی است.');
      return;
    }
    try {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        showActionToast('مشخصات مرسوله و لاگ دلیوری پیامکی به‌روزرسانی شد.');
        loadOrders(currentToken);
      } else {
        const err = await response.json();
        showActionToast(`کارت خطا: ${err.error}`);
      }
    } catch (err) {
      console.error('Error updating order status in DB:', err);
    }
  };

  // Filter Catalog Watches for Shop Page
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.persianName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.persianBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = shopCategory === 'all' || p.category === shopCategory;
    const matchesBrand = shopBrand === 'all' || p.brand.toLowerCase() === shopBrand.toLowerCase();
    const matchesPrice = p.price <= shopPriceRange;
    const matchesColor = shopColor === 'all' || p.color === shopColor;
    const matchesStrap = shopStrap === 'all' || p.strapMaterial === shopStrap;

    return matchesSearch && matchesCategory && matchesBrand && matchesPrice && matchesColor && matchesStrap;
  });

  return (
    <div className={`min-h-screen relative font-sans selection:bg-gold-500 selection:text-black transition-colors duration-500 ${
      activeConcept === 'kintsugi' ? 'bg-[#f4f1ea] text-zinc-800' :
      activeConcept === 'chrono' ? 'bg-[#0a0f0d] text-emerald-100' :
      'bg-dark-deep text-zinc-100'
    }`}>

      {/* Decorative schema structured element for SEO bots */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "name": "جنتری ساعت مچی لاکچری تایم‌لوکس تهران",
          "image": products[0]?.image,
          "telephone": "021-22003344",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "الهیه، برج ملل، واحد ۴۰۵",
            "addressLocality": "تهران",
            "postalCode": "1965311223",
            "addressCountry": "IR"
          },
          "openingHoursSpecification": {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday", "Sunday"],
            "opens": "10:00",
            "closes": "22:00"
          }
        })}
      </script>

      {/* Dynamic Popups & Toasts notifications channel */}
      {toastText && (
        <div id="global-toast" className="fixed bottom-6 right-6 z-50 bg-[#121214] border-2 border-gold-500/80 text-white rounded-xl shadow-[0_12px_40px_rgba(197,130,45,0.25)] p-4 max-w-sm flex items-center gap-3 animate-slide-in">
          <ShieldCheck className="h-6 w-6 text-gold-400 shrink-0" />
          <span className="text-xs font-bold leading-relaxed">{toastText}</span>
        </div>
      )}

      {/* Floating compare panel status launcher */}
      {compares.length > 0 && (
        <div className="fixed bottom-6 left-6 z-45 bg-[#121214] border border-gold-500/30 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <GitCompare className="h-5 w-5 text-gold-400 animate-pulse" />
          <div className="text-xs text-right">
            <span className="font-bold text-zinc-100 block">مقایسه ساعت‌ها ({compares.length.toLocaleString('fa-IR')})</span>
            <span className="text-[10px] text-zinc-500">مشاهده هم‌پوشانی فنی کالیبر</span>
          </div>
          <button
            onClick={() => handleToggleCompare(compares[0])}
            className="text-[10px] bg-zinc-800 text-zinc-400 hover:text-white px-2 py-1 rounded border border-zinc-700"
          >
            پاک کردن
          </button>
          <button
            onClick={() => handleToggleCompare(compares[0])} // toggle compare panel opens automatically if elements exist
            className="bg-gold-500 text-black font-extrabold text-[11px] px-3 py-1.5 rounded-lg hover:bg-gold-400 transition-all"
          >
            جداول مقایسه
          </button>
        </div>
      )}

      {/* TOP NOTIFICATION BAR FOR TEHRAN SHOPPERS */}
      <div className="bg-gradient-to-r from-gold-900 via-gold-600 to-gold-900 py-2 px-4 text-center text-xs font-black text-black tracking-wide flex items-center justify-center gap-2">
        <span className="bg-black text-[#dcbe7c] px-2 py-0.5 rounded text-[10px] uppercase font-bold">پیشنهاد ویژه</span>
        <span>تحویل کاملاً رایگان کادوپیچ VIP در ۱۲۰ دقیقه در تمام مناطق تهران با ضامن اصالت و ۵ سال خدمات طلایی پس از فروش کتبی!</span>
      </div>

      {/* HEADER SECTION */}
      <header className="sticky top-0 z-40 backdrop-blur-md border-b border-zinc-800/80 bg-black/85 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Right Section - Logo and Navigation */}
          <div className="flex items-center gap-8">
            {/* Matte Luxury Gold brand Typography */}
            <div 
              onClick={() => setCurrentSection('home')}
              className="cursor-pointer flex flex-col justify-center select-none"
            >
              <span className="text-2xl font-display font-black tracking-widest bg-gradient-to-l from-white via-gold-200 to-gold-500 bg-clip-text text-transparent">
                TimeLux
              </span>
              <span className="text-[9px] uppercase tracking-wider text-gold-400/80 font-bold font-mono">
                Boutique Tehran
              </span>
            </div>

            {/* Nav Menu */}
            <nav className="hidden lg:flex items-center gap-6 text-xs font-bold text-zinc-300">
              <button
                id="nav-home"
                onClick={() => setCurrentSection('home')}
                className={`transition-colors hover:text-gold-400 ${currentSection === 'home' ? 'text-gold-400 border-b border-gold-500/50 pb-1' : ''}`}
              >
                صفحه اصلی
              </button>
              <button
                id="nav-shop"
                onClick={() => { setCurrentSection('shop'); setShopCategory('all'); }}
                className={`transition-colors hover:text-gold-400 ${currentSection === 'shop' ? 'text-gold-400 border-b border-gold-500/50 pb-1' : ''}`}
              >
                ویترین ساعت‌ها
              </button>
              <button
                id="nav-tracker"
                onClick={() => setIsTrackerOpen(true)}
                className="transition-colors hover:text-gold-400 text-zinc-400 hover:text-white"
              >
                پیگیری سفارشات
              </button>
              <button
                id="nav-about"
                onClick={() => setCurrentSection('about')}
                className={`transition-colors hover:text-gold-400 ${currentSection === 'about' ? 'text-gold-400 border-b border-gold-500/50 pb-1' : ''}`}
              >
                درباره ما
              </button>
              <button
                id="nav-contact"
                onClick={() => setCurrentSection('contact')}
                className={`transition-colors hover:text-gold-400 ${currentSection === 'contact' ? 'text-gold-400 border-b border-gold-500/50 pb-1' : ''}`}
              >
                تماس با ما
              </button>
              <button
                id="nav-terms"
                onClick={() => setCurrentSection('terms')}
                className={`transition-colors hover:text-gold-400 ${currentSection === 'terms' ? 'text-gold-400 border-b border-gold-500/50 pb-1' : ''}`}
              >
                قوانین گارانتی
              </button>
            </nav>
          </div>

          {/* Left Section - Quick Utilities */}
          <div className="flex items-center gap-3">
            {/* Search Input Bar (Header-based) */}
            <div className="hidden md:flex items-center relative text-zinc-400">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentSection !== 'shop') setCurrentSection('shop');
                }}
                placeholder="جستجوی مدل ساعت..."
                className="bg-dark-deep rounded-full border border-dark-border px-8 py-1.5 text-xs text-zinc-100 placeholder-zinc-550 w-44 focus:w-60 focus:outline-none focus:border-gold-500 transition-all text-center"
              />
              <Search className="absolute right-3.5 h-3.5 w-3.5" />
            </div>

            {/* User Auth Section */}
            {currentUser ? (
              <div className="flex items-center gap-2 bg-dark-deep border border-dark-border rounded-full pl-3 pr-1.5 py-1 text-xs">
                {currentUser.photoURL ? (
                  <img src={currentUser.photoURL} alt="avatar" className="h-7 w-7 rounded-full object-cover border border-zinc-700/50" referrerPolicy="no-referrer" />
                ) : (
                  <div className="h-7 w-7 rounded-full bg-zinc-850 text-zinc-300 font-bold flex items-center justify-center text-[10px] border border-zinc-850">
                    {currentUser.displayName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-[10px] text-zinc-200 font-extrabold max-w-[80px] truncate leading-tight">{currentUser.displayName || 'کاربر جدید'}</span>
                  <span className="text-[8px] text-gold-400 font-black tracking-tight leading-none uppercase">
                    {dbUser?.role === 'admin' ? 'مدیر سیستم' : 'مشتری VIP'}
                  </span>
                </div>
                <button
                  onClick={() => auth.signOut()}
                  className="text-[9px] text-zinc-500 hover:text-red-400 pr-1.5 mr-1.5 transition-colors font-semibold border-r border-zinc-800"
                  title="خروج"
                >
                  خروج
                </button>
              </div>
            ) : (
              <button
                onClick={async () => {
                  try {
                    await signInWithPopup(auth, googleAuthProvider);
                    showActionToast('ورود با اکانت گوگل با موفقیت انجام شد!');
                  } catch (err: any) {
                    console.error('Login error:', err);
                    const errorDetail = {
                      code: err?.code || 'unknown',
                      message: err?.message || String(err),
                      customData: err?.customData || null,
                      stack: err?.stack || null
                    };
                    setAuthErrorDetail(errorDetail);
                    setIsAuthErrorModalOpen(true);
                    showActionToast(`خطای ورود: ${errorDetail.code}`);
                    
                    try {
                      await fetch('/api/logs/auth-error', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(errorDetail)
                      });
                    } catch (logErr) {
                      console.error('Failed to report auth error log:', logErr);
                    }
                  }
                }}
                className="flex items-center gap-1.5 h-10 px-3 rounded-full bg-dark-deep border border-dark-border hover:border-zinc-700 text-zinc-300 hover:text-white text-xs transition-all cursor-pointer font-bold animate-shimmer"
                title="ورود گوگل برای ادمین یا خریدار"
              >
                <Users className="h-3.5 w-3.5 text-zinc-400" />
                <span className="hidden lg:inline font-mono text-[10px]">ورود ادمین / خریدار</span>
              </button>
            )}

            {/* Backoffice settings button */}
            {dbUser?.role === 'admin' && (
              <button
                id="header-admin"
                onClick={() => setIsAdminOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-500/10 border border-gold-500/30 text-gold-400 hover:bg-gold-500 hover:text-black transition-all cursor-pointer"
                title="پنل مدیریت فاکتورها و انبار"
              >
                <Settings className="h-4.5 w-4.5" />
              </button>
            )}

            {/* Favorite tracker */}
            <button
              id="header-fav"
              onClick={() => {
                showActionToast(`شما ${favorites.length.toLocaleString('fa-IR')} ساعت را در علاقه‌مندی‌ها نشان کرده‌اید.`);
                // Filter to favorite watches
                setCurrentSection('shop');
                setShopCategory('all');
                setShopBrand('all');
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-dark-deep border border-dark-border text-zinc-400 hover:text-red-500 transition-all cursor-pointer"
            >
              <Heart className="h-4 w-4" fill={favorites.length > 0 ? 'currentColor' : 'none'} />
              {favorites.length > 0 && (
                <span className="absolute -top-1 -left-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
                  {favorites.length.toLocaleString('fa-IR')}
                </span>
              )}
            </button>

            {/* Shopping Cart Trigger */}
            <button
              id="header-cart"
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-gold-600 to-gold-400 text-black px-4 font-bold text-xs hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">سبد سفارش</span>
              <span className="rounded-full bg-black/15 px-1.5 py-0.5 text-[10px] font-extrabold">
                {cart.length.toLocaleString('fa-IR')}
              </span>
            </button>
          </div>

        </div>
      </header>

      {/* DESIGN CONCEPT SELECTOR PORTAL (Interactive Sandbox of 3 options requested) */}
      <section className="bg-[#0b0c0d] border-b border-zinc-900 py-3 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-zinc-450">
            <span className="font-bold text-gold-400">گزینش هویت بصری سایت (بر اساس درخواست کاربر):</span>
            <span className="text-[11px] opacity-80">شما می‌توانید رنگ‌بندی و اتمسفر لوکس سایت را بین ۳ زبان دیزاین سوئیچ کنید.</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => { setActiveConcept('midnight'); showActionToast('هویت بصری Midnight Royale با مشکی مات و طلا اعمال شد.'); }}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${activeConcept === 'midnight' ? 'bg-gold-500 text-black border-gold-500 font-extrabold' : 'bg-dark-deep border-zinc-800 text-zinc-400'}`}
            >
              ۱. رویال شوالیه (انتخاب اصلی)
            </button>
            <button
              onClick={() => { setActiveConcept('kintsugi'); showActionToast('زبان دیزاین Kintsugi با رنگ‌های خاکی کچی و دایال رزگلد شبیه‌سازی شد.'); }}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${activeConcept === 'kintsugi' ? 'bg-amber-600 text-white border-amber-600 font-extrabold' : 'bg-dark-deep border-zinc-800 text-zinc-400'}`}
            >
              ۲. کینتسوگی (پوست ماری)
            </button>
            <button
              onClick={() => { setActiveConcept('chrono'); showActionToast('زبان مدرن Chrono با پس‌زمینه اسکلتون و فونت مونو اعمال شد.'); }}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-all ${activeConcept === 'chrono' ? 'bg-emerald-600 text-white border-emerald-600 font-extrabold' : 'bg-dark-deep border-zinc-800 text-zinc-400'}`}
            >
              ۳. کرونو اتر (فوتوریست)
            </button>
          </div>
        </div>
      </section>

      {/* BODY SECTIONS ROUTING */}
      <main className="pb-16">

        {/* 1. HOME SCREEN SECTION */}
        {currentSection === 'home' && (
          <div className="space-y-16">

            {/* HERO SLIDER */}
            <section className="relative overflow-hidden bg-[#0d0d0f] py-20 pb-28">
              <div className="absolute inset-0 bg-radial-gradient from-gold-500/10 to-transparent pointer-events-none" />
              
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                {/* Left text block with custom display elements */}
                <div className="lg:col-span-7 space-y-6 text-right order-2 lg:order-1">
                  <span className="text-xs uppercase tracking-widest text-gold-400 font-bold block bg-gold-500/10 border border-gold-500/20 px-3 py-1 rounded-full w-fit">
                     گالری مرکزی پایتخت — تیمی مجرب و متعهد
                  </span>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-white leading-tight">
                    {heroSlides[currentHeroSlide].title}
                  </h1>
                  <p className="text-sm text-zinc-400 leading-relaxed max-w-xl font-light">
                    {heroSlides[currentHeroSlide].subtitle}
                  </p>

                  <div className="flex gap-4 pt-4">
                    <button
                      onClick={() => { setCurrentSection('shop'); setShopCategory('all'); }}
                      className="bg-gradient-to-r from-gold-600 to-gold-400 hover:brightness-110 active:scale-95 text-black font-extrabold text-xs px-8 py-3.5 rounded-xl transition-all shadow-lg shadow-gold-500/15"
                    >
                      {heroSlides[currentHeroSlide].button}
                    </button>
                    <button
                      onClick={() => { setIsTrackerOpen(true); }}
                      className="bg-transparent hover:bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white px-6 py-3 rounded-xl text-xs transition-all font-bold"
                    >
                      پیگیری خرید حضوری
                    </button>
                  </div>
                </div>

                {/* Right Hero Image graphic holder */}
                <div className="lg:col-span-5 flex justify-center order-1 lg:order-2 h-72 sm:h-96 relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-dark-matte to-transparent rounded-full opacity-60 blur-3xl" />
                  <img
                    src={heroSlides[currentHeroSlide].img}
                    alt="ساعت لوکس"
                    referrerPolicy="no-referrer"
                    className="h-full object-contain relative z-10 filter drop-shadow-[0_25px_45px_rgba(197,130,45,0.25)] animate-fade-in"
                  />
                </div>
              </div>
            </section>

            {/* SEVEN CORE SERVICES TRUST BANNER */}
            <section className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-4 -mt-16 relative z-20">
              <div className="bg-[#121215] rounded-xl border border-dark-border p-5 flex items-center gap-3 shadow-lg">
                <div className="h-10 w-10 bg-gold-500/10 border border-gold-400/20 text-gold-400 rounded-lg flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">ضمانت مادام‌العمر کتبی</h4>
                  <span className="text-[10px] text-zinc-500">موتور و گواهی کالیبر اصیل</span>
                </div>
              </div>

              <div className="bg-[#121215] rounded-xl border border-dark-border p-5 flex items-center gap-3 shadow-lg">
                <div className="h-10 w-10 bg-gold-500/10 border border-gold-400/20 text-gold-400 rounded-lg flex items-center justify-center shrink-0">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">پیک اختصاصی تهران</h4>
                  <span className="text-[10px] text-zinc-500">تحویل کادوپیچ VIP در ۲ ساعت</span>
                </div>
              </div>

              <div className="bg-[#121215] rounded-xl border border-dark-border p-5 flex items-center gap-3 shadow-lg">
                <div className="h-10 w-10 bg-gold-500/10 border border-gold-400/20 text-gold-400 rounded-lg flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">روزشمار شوفرموتوری</h4>
                  <span className="text-[10px] text-zinc-500">پوشش تا پونک و نیاوران فوری</span>
                </div>
              </div>

              <div className="bg-[#121215] rounded-xl border border-dark-border p-5 flex items-center gap-3 shadow-lg">
                <div className="h-10 w-10 bg-gold-500/10 border border-gold-400/20 text-gold-400 rounded-lg flex items-center justify-center shrink-0">
                  <Settings className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">تضمین بازگشت اصالت</h4>
                  <span className="text-[10px] text-zinc-500">۷ روز مهلت عودت طلا طراز</span>
                </div>
              </div>
            </section>

            {/* BOUTIQUE CATEGORIES SECTIONS */}
            <section className="max-w-7xl mx-auto px-4 space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white">کالکشن‌های اختصاصی ساعت مچی</h2>
                <p className="text-xs text-zinc-500 font-light leading-relaxed max-w-md mx-auto">
                  دسترسی سریع به دسته‌بندی‌های تخصصی بر اساس سلیقه و سبک زندگی شما در بازار تهران
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    title: 'کالکشن ساعت‌های لوکس',
                    persianBrand: 'رولکس، امگا، اورینت ملوک',
                    slug: 'luxury',
                    img: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=400&auto=format&fit=crop',
                    tag: 'Luxury Collection'
                  },
                  {
                    title: 'ساعت‌های اسپرت و مهندسی',
                    persianBrand: 'جی‌شاک، فسیل، سیتیزن صلب',
                    slug: 'sport',
                    img: 'https://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=400&auto=format&fit=crop',
                    tag: 'Sport Collection'
                  },
                  {
                    title: 'آراستگی آقایان (مردانه)',
                    persianBrand: 'تیسو، اتوماتیک‌های کلاسیک',
                    slug: 'men',
                    img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=400&auto=format&fit=crop',
                    tag: 'Male Edition'
                  },
                  {
                    title: 'ظرافت بانوان شیک‌پوش',
                    persianBrand: 'دنیل ولینگتون، سنگ‌های قیمتی',
                    slug: 'women',
                    img: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=400&auto=format&fit=crop',
                    tag: 'Lady Edition'
                  },
                ].map((cat, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setCurrentSection('shop');
                      setShopCategory(cat.slug as any);
                    }}
                    className="group relative h-72 rounded-xl overflow-hidden border border-dark-border bg-[#101012] p-6 flex flex-col justify-end cursor-pointer transition-all hover:-translate-y-2 hover:border-gold-500/40"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
                    <img
                      src={cat.img}
                      alt={cat.title}
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-700 group-hover:scale-110"
                    />
                    
                    <div className="relative z-20 space-y-1">
                      <span className="text-[9px] uppercase tracking-widest text-gold-450 font-bold block">{cat.tag}</span>
                      <h3 className="text-sm font-black text-white">{cat.title}</h3>
                      <p className="text-[10px] text-zinc-400 font-light">{cat.persianBrand}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* FEATURED PRODUCTS EXHIBITION */}
            <section className="max-w-7xl mx-auto px-4 space-y-6">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-800 pb-4">
                <div className="text-right">
                  <h2 className="text-2xl font-display font-black text-white">ساعت‌های لوکس برگزیده (ویژه تهران)</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">برترین‌های گالری با بیشترین تاییدیه کالیبر زنده اورجینال</p>
                </div>
                
                <button
                  onClick={() => { setCurrentSection('shop'); setShopCategory('all'); }}
                  className="text-xs text-gold-405 font-bold hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>مشاهده همه ساعت‌های شعبه مرکزی</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products
                  .filter((p) => p.isFeatured)
                  .slice(0, 4)
                  .map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onQuickView={setDetailProduct}
                      onAddToCart={handleAddToCart}
                      onToggleFavorite={handleToggleFavorite}
                      isFavorite={!!favorites.find((f) => f.id === prod.id)}
                      onToggleCompare={handleToggleCompare}
                      isComparing={!!compares.find((c) => c.id === prod.id)}
                    />
                  ))}
              </div>
            </section>

            {/* EXPERT ADVISOR / CHORD PROMOTION BOX */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="relative overflow-hidden rounded-2xl border border-dark-border bg-gradient-to-r from-zinc-950 to-dark-matte p-8 sm:p-12 relative">
                <div className="absolute inset-0 bg-radial-gradient from-gold-500/5 to-transparent pointer-events-none" />
                <div className="absolute left-[-50px] bottom-[-50px] w-96 h-96 bg-gold-500/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="max-w-xl space-y-6 relative z-10 text-right">
                  <span className="text-gold-400 text-xs font-black tracking-widest uppercase block">
                    سرویس لوکس مشاوره خرید ساعت
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-display font-black text-white">
                    نیاز به کارشناس اصالت ساعت در منزل دارید؟
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed font-light">
                    تایم‌لوکس تیمی مجرب متشکل از طراحان، ساعت‌سازان صنف و کارشناسان کالیبر آماده دارد تا با حضور در منزل یا محل کار شما در شهر تهران، فاکتورهای فنی ساعت‌های لوکس شما را بررسی، و شناسنامه‌های امنیتی بین‌المللی مرجع را تایید صادر کنند.
                  </p>

                  <div className="flex gap-4 pt-2">
                    <a
                      href="tel:02122003344"
                      className="bg-gold-500 hover:bg-gold-600 text-black font-extrabold text-xs px-6 py-3 rounded-xl transition-all"
                    >
                      تماس فرتوری: ۲۲۰۰۳۳۴۴-۰۲۱
                    </a>
                    <button
                      onClick={() => setCurrentSection('contact')}
                      className="bg-transparent hover:bg-zinc-800 border border-zinc-700 text-zinc-300 font-bold px-5 rounded-xl text-xs transition-colors"
                    >
                      ثبت درخواست مشاوره
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* LATEST PRODUCTS ADDITIONS */}
            <section className="max-w-7xl mx-auto px-4 space-y-6">
              <div className="text-right">
                <h2 className="text-2xl font-display font-black text-white">جدیدترین‌های کادر ویترین</h2>
                <p className="text-xs text-zinc-500 mt-0.5">آخرین پارت کالاهای وارداتی ترخیص گمرکی فرودگاه امام</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products
                  .filter((p) => p.isNew)
                  .map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onQuickView={setDetailProduct}
                      onAddToCart={handleAddToCart}
                      onToggleFavorite={handleToggleFavorite}
                      isFavorite={!!favorites.find((f) => f.id === prod.id)}
                      onToggleCompare={handleToggleCompare}
                      isComparing={!!compares.find((c) => c.id === prod.id)}
                    />
                  ))}
              </div>
            </section>

            {/* PERSISTENT CUSTOMER TESTIMONIALS SLIDER */}
            <section className="max-w-7xl mx-auto px-4 space-y-6 bg-zinc-950/20 py-10 rounded-2xl border border-dark-border/40">
              <div className="text-center space-y-2">
                <h2 className="text-2xl sm:text-3xl font-display font-black text-white">نظرات خریداران اصیل TimeLux</h2>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">ارزیابی‌های تایید شده توسط کلکسیونرها و خریداران پایتخت</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {testimonials.map((test) => (
                  <div
                    key={test.id}
                    className="bg-dark-deep rounded-xl border border-dark-border p-5 space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center text-xs text-zinc-400">
                        <span className="font-bold text-zinc-200">{test.name}</span>
                        <span>{test.date}</span>
                      </div>
                      
                      <div className="flex gap-1 py-1">
                        {Array.from({ length: test.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-gold-450 text-gold-450" />
                        ))}
                      </div>

                      <p className="text-xs text-zinc-330 leading-relaxed font-light mt-1 text-justify">
                        « {test.comment} »
                      </p>
                    </div>

                    <div className="text-[10px] text-zinc-500 border-t border-zinc-800/80 pt-2 flex justify-between items-center">
                      <span>ساعت مچی خریداری شده:</span>
                      <span className="text-gold-400 font-bold block">{test.watchBought}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* SHOWROOM BLOG ARTICLES */}
            <section className="max-w-7xl mx-auto px-4 space-y-6">
              <div className="text-right">
                <h2 className="text-2xl font-display font-black text-white">دانستنی‌های زمان‌سنجی و بلاگ</h2>
                <p className="text-xs text-zinc-500 mt-0.5">مقالات کارشناسی موتورها و تاریخچه برندهای مشهور صنعت</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {blogPosts.map((blog) => (
                  <div
                    key={blog.id}
                    onClick={() => setSelectedBlog(blog)}
                    className="group bg-dark-deep rounded-xl border border-dark-border overflow-hidden cursor-pointer flex flex-col justify-between h-[380px] hover:border-gold-500/40"
                  >
                    <div className="h-44 overflow-hidden relative shrink-0 bg-dark-matte">
                      <img
                        src={blog.image}
                        alt={blog.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute bottom-2 right-2 bg-black/80 border border-zinc-800 text-[10px] text-gold-400 px-2 py-0.5 rounded-full">
                        {blog.tag}
                      </span>
                    </div>

                    <div className="p-4 flex-grow flex flex-col justify-between">
                      <div className="space-y-2">
                        <h4 className="font-bold text-sm text-zinc-150 line-clamp-2 leading-tight group-hover:text-gold-400 transition-colors">
                          {blog.title}
                        </h4>
                        <p className="text-xs text-zinc-450 line-clamp-3 leading-relaxed font-light">
                          {blog.excerpt}
                        </p>
                      </div>

                      <div className="border-t border-zinc-800/80 pt-3 mt-3 flex justify-between text-[10px] text-zinc-500 font-bold uppercase">
                        <span>نویسنده: {blog.author}</span>
                        <span>{blog.readTime}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>
        )}

        {/* 2. SHOP BOUTIQUE SCREEN SECTION */}
        {currentSection === 'shop' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 mt-6">
            
            {/* Page Header title */}
            <div className="text-right border-b border-zinc-800 pb-4">
              <h1 className="text-2xl font-display font-black text-white">ویترین دیجیتال و بوتیک رولکس و امگا</h1>
              <p className="text-xs text-zinc-550 mt-1">کلیه ساعت‌ها وارداتی درجه ۱ با ۵ سال گارانتی اصالت هستند.</p>
            </div>

            {/* Grid structure containing filters and product display list */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Filters column (Desktop) */}
              <div className="lg:col-span-3 bg-dark-deep rounded-xl border border-dark-border p-5 space-y-6 shrink-0">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span className="text-xs font-black text-gold-400">فیلترهای پیشرفته انبار</span>
                  <button
                    onClick={() => {
                      setShopCategory('all');
                      setShopBrand('all');
                      setShopPriceRange(150000000);
                      setShopColor('all');
                      setShopStrap('all');
                      setSearchQuery('');
                    }}
                    className="text-[10px] text-zinc-500 hover:text-white"
                  >
                    پاک کردن همه
                  </button>
                </div>

                {/* Filter - Category */}
                <div className="space-y-2 text-xs">
                  <span className="text-[11px] text-zinc-400 font-bold block">دسته‌بندی کالا</span>
                  <div className="flex flex-col gap-1">
                    {[
                      { label: 'همه ساعت‌ها', value: 'all' },
                      { label: 'کالکشن آقایان', value: 'men' },
                      { label: 'کالکشن بانوان', value: 'women' },
                      { label: 'ساعت‌های اسپرت', value: 'sport' },
                      { label: 'ساعت‌های لوکس و اعلا', value: 'luxury' },
                    ].map((cat) => (
                      <label
                        key={cat.value}
                        onClick={() => setShopCategory(cat.value as any)}
                        className={`flex items-center gap-2 cursor-pointer py-1 text-[11px] transition-colors hover:text-zinc-100 ${
                          shopCategory === cat.value ? 'text-gold-400 font-bold' : 'text-zinc-500'
                        }`}
                      >
                        <div className={`h-3 w-3 rounded-full border ${shopCategory === cat.value ? 'bg-gold-500 border-gold-500' : 'border-zinc-700'}`} />
                        <span>{cat.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Filter - Brand */}
                <div className="space-y-2 text-xs border-t border-zinc-800 pt-4">
                  <span className="text-[11px] text-zinc-400 font-bold block">برندهای تجاری</span>
                  <select
                    value={shopBrand}
                    onChange={(e) => setShopBrand(e.target.value)}
                    className="w-full bg-[#121214] border border-zinc-800 p-2 text-xs rounded-lg text-zinc-200 focus:outline-none focus:border-gold-500"
                  >
                    <option value="all">همه برندها</option>
                    <option value="Rolex">رولکس (Rolex)</option>
                    <option value="Omega">امگا (Omega)</option>
                    <option value="Casio">کاسیو (Casio)</option>
                    <option value="Seiko">سیکو (Seiko)</option>
                    <option value="Tissot">تیسو (Tissot)</option>
                    <option value="Citizen">سیتیزن (Citizen)</option>
                    <option value="Orient">اورینت (Orient)</option>
                    <option value="Daniel Wellington">دنیل ولینگتون (Daniel Wellington)</option>
                    <option value="Fossil">فسیل (Fossil)</option>
                    <option value="Emporio Armani">امپریو آرمانی (Emporio Armani)</option>
                  </select>
                </div>

                {/* Filter - Price Range */}
                <div className="space-y-2 text-xs border-t border-zinc-805 pt-4">
                  <div className="flex justify-between text-[11px] text-zinc-400 font-bold">
                    <span>حداکثر سقف بودجه</span>
                    <span className="text-gold-400 font-mono text-[10px]">{formatPrice(shopPriceRange)} تومان</span>
                  </div>
                  <input
                    type="range"
                    min={7000000}
                    max={150000000}
                    step={1000000}
                    value={shopPriceRange}
                    onChange={(e) => setShopPriceRange(Number(e.target.value))}
                    className="w-full accent-gold-500 cursor-pointer h-1.5 rounded-lg bg-zinc-800"
                  />
                  <div className="flex justify-between text-[9px] text-zinc-650">
                    <span>۷ میلیون ت</span>
                    <span>۱۵۰ میلیون ت</span>
                  </div>
                </div>

                {/* Filter - Strap Material */}
                <div className="space-y-2 text-xs border-t border-zinc-805 pt-4">
                  <span className="text-[11px] text-zinc-400 font-bold block">جنس بند مچی</span>
                  <div className="grid grid-cols-3 gap-1">
                    {[
                      { label: 'فلزی', value: 'steel' },
                      { label: 'چرمی', value: 'leather' },
                      { label: 'رزین', value: 'rubber' },
                    ].map((st) => (
                      <button
                        key={st.value}
                        onClick={() => setShopStrap(shopStrap === st.value ? 'all' : st.value)}
                        className={`py-1 text-[10px] rounded border transition-all ${
                          shopStrap === st.value ? 'bg-gold-500 text-black border-gold-500 font-medium' : 'bg-dark-deep border-zinc-800 text-zinc-550'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter - Color */}
                <div className="space-y-2 text-xs border-t border-zinc-850 pt-4">
                  <span className="text-[11px] text-zinc-400 font-bold block">رنگ بدنه / صفحه</span>
                  <div className="flex gap-2">
                    {[
                      { label: 'مشکی', value: 'black', bg: 'bg-black border-zinc-800' },
                      { label: 'طلایی', value: 'gold', bg: 'bg-[#d4af37] border-zinc-650' },
                      { label: 'نقره‌ای', value: 'silver', bg: 'bg-zinc-400 border-zinc-600' },
                      { label: 'آبی', value: 'blue', bg: 'bg-sky-900 border-zinc-800' },
                    ].map((col) => (
                      <button
                        key={col.value}
                        onClick={() => setShopColor(shopColor === col.value ? 'all' : col.value)}
                        className={`h-6 w-6 rounded-full border-2 transition-all ${col.bg} ${
                          shopColor === col.value ? 'scale-115 ring-2 ring-gold-500/80' : 'opacity-70 hover:opacity-100'
                        }`}
                        title={col.label}
                      />
                    ))}
                  </div>
                </div>

              </div>

              {/* Products Boutique List view */}
              <div className="lg:col-span-9 space-y-6">
                
                {/* Search query tag header and sorting info */}
                <div className="bg-dark-deep p-4 rounded-xl border border-dark-border flex items-center justify-between text-xs text-zinc-450">
                  <div className="flex gap-1">
                    <span>مجموع موارد یافت شده کادر:</span>
                    <strong className="text-gold-400">{(filteredProducts.length).toLocaleString('fa-IR')} ساعت مچی</strong>
                  </div>
                  <div>
                    <span>فروشگاه مرکزی الهیه | آخرین بروزرسانی پارت: امروز</span>
                  </div>
                </div>

                {filteredProducts.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map((prod) => (
                      <ProductCard
                        key={prod.id}
                        product={prod}
                        onQuickView={setDetailProduct}
                        onAddToCart={handleAddToCart}
                        onToggleFavorite={handleToggleFavorite}
                        isFavorite={!!favorites.find((f) => f.id === prod.id)}
                        onToggleCompare={handleToggleCompare}
                        isComparing={!!compares.find((c) => c.id === prod.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-dark-deep rounded-xl border border-dark-border space-y-4">
                    <Compass className="h-12 w-12 text-zinc-700 mx-auto animate-spin" />
                    <h3 className="text-sm font-bold text-zinc-200">متاسفیم؛ هیچ ساعت مچی با این فیلترها در بازار تهران یافت نشد!</h3>
                    <p className="text-xs text-zinc-500">می‌توانید فیلترهای بالا را ریست کنید تا آرشیو ساعت‌های لوکس به همراه رولکس و امگا بازنشانی شوند.</p>
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

        {/* 3. ABOUT US SECTION */}
        {currentSection === 'about' && (
          <div className="max-w-3xl mx-auto px-4 mt-12 space-y-8 text-right text-zinc-300">
            <h1 className="text-3xl font-display font-black text-white text-center pb-2 border-b border-zinc-800">
              درباره گالری ساعت‌های لوکس TimeLux
            </h1>

            <div className="space-y-4 text-sm leading-relaxed font-light text-justify">
              <p>
                گروه تجاری و کلکسیون ساعت‌های مچی <strong>TimeLux</strong> با بیش از ۱۵ سال سابقه درخشان در واردات مستقیم و انحصاری قطعات کمیاب سوئیسی و ژاپنی در ضلع شمالی پایتخت تاسیس گردیده است. هدف ما فراتر از یک معامله ساده فروشگاهی است؛ ما بر این باوریم که هر ساعت مچی مانیفست مقتدرانه‌ای از شخصیت، استایل و اصالت خریدار آن است.
              </p>
              <p>
                تمامی ساعت‌های ارائه‌شده در این پلتفرم از برندهای سرآمد رولکس، امگا، تیسو، سیکو و کاسیو دارای فاکتور اصالت، برگه مهرشده اصالت فیزیکی و ۵ سال خدمات تعمیراتی کامل گالری می‌باشند. ما بستری امن را با تدارک سیستم لجستیک مجرب شوفرموتوری تدارک دیده‌ایم تا در سریع‌ترین زمان ممکن، سفارش شما را کادوپیچ و ضد ضربه تحویل منازلتان دهیم.
              </p>
            </div>

            {/* Visual assurance badges */}
            <div className="grid grid-cols-3 gap-4 text-center text-xs py-4">
              <div className="bg-dark-deep p-4 rounded-xl border border-dark-border">
                <span className="text-xl font-black text-gold-400 block mb-1">۱۰۰٪</span>
                <span className="text-zinc-500">ضمانت اصالت فیزیکی</span>
              </div>
              <div className="bg-dark-deep p-4 rounded-xl border border-dark-border border-r border-zinc-850">
                <span className="text-xl font-black text-gold-400 block mb-1">۲ ساعت</span>
                <span className="text-zinc-500">تحویل سفارشی پایتخت</span>
              </div>
              <div className="bg-dark-deep p-4 rounded-xl border border-dark-border">
                <span className="text-xl font-black text-gold-400 block mb-1">۵ سال</span>
                <span className="text-zinc-500">برگ تضمین تعویض موتور</span>
              </div>
            </div>
          </div>
        )}

        {/* 4. CONTACT US SECTION */}
        {currentSection === 'contact' && (
          <div className="max-w-4xl mx-auto px-4 mt-12 space-y-8 text-right text-zinc-300">
            <h1 className="text-3xl font-display font-black text-white text-center pb-2 border-b border-zinc-800">
              با گالری مرکزی الهیه تماس بگیرید
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Address details */}
              <div className="bg-dark-deep rounded-xl border border-dark-border p-6 space-y-4 text-xs font-light">
                <h3 className="text-sm font-bold text-gold-400 pb-2 border-b border-zinc-800">مشخصات فیزیکی گالری</h3>
                
                <div className="flex gap-3 leading-relaxed">
                  <MapPin className="h-5 w-5 text-gold-400 shrink-0" />
                  <div>
                    <span className="font-bold text-zinc-100 block mb-1">نشانی نمایشگاه جهت بازدید حضوری:</span>
                    تهران، محله لوکس الهیه، خیابان فرشته، برج اداری تجاری ملل، طبقه چهارم، واحد ۴۰۵
                  </div>
                </div>

                <div className="flex gap-3 leading-relaxed">
                  <Phone className="h-5 w-5 text-gold-400 shrink-0" />
                  <div>
                    <span className="font-bold text-zinc-100 block mb-1">خطوط تماس مستقیم صنف:</span>
                    ۰۲۱-۲۲۰۰۳۳۴۴ | ۰۲۱-۲۲۰۰۴۴۵۵
                  </div>
                </div>

                <div className="flex gap-3 leading-relaxed">
                  <Clock className="h-5 w-5 text-gold-400 shrink-0" />
                  <div>
                    <span className="font-bold text-zinc-100 block mb-1">ساعات بازدید و پاسخگویی:</span>
                    شنبه تا پنجشنبه از ساعت ۱۰:۰۰ صبح الی ۲۲:۰۰ شب (روزهای تعطیل با هماهنگی تلفنی هولدر)
                  </div>
                </div>
              </div>

              {/* Simulated message form */}
              <form
                onSubmit={(e) => { e.preventDefault(); showActionToast('پیام و مشخصات تماس شما ثبت شد؛ کارشناسان ما فورا تماس خواهند گرفت.'); }}
                className="bg-dark-deep rounded-xl border border-dark-border p-6 space-y-4"
              >
                <h3 className="text-sm font-bold text-zinc-100 pb-2 border-b border-zinc-800">ارسال پیام بر روی فیس کات کالا</h3>
                
                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="نام کامل شما"
                    className="w-full bg-[#121214] border border-dark-border p-2 text-xs rounded focus:outline-none focus:border-gold-500"
                  />
                  <input
                    type="text"
                    required
                    placeholder="شماره تماس (مثال: 0912)"
                    className="w-full bg-[#121214] border border-dark-border p-2 text-xs rounded focus:outline-none focus:border-gold-500"
                  />
                  <textarea
                    required
                    rows={4}
                    placeholder="توضیحات یا مدل مچی درخواستی..."
                    className="w-full bg-[#121214] border border-dark-border p-2 text-xs rounded focus:outline-none focus:border-gold-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gold-500 hover:bg-gold-600 text-black font-extrabold text-xs py-2.5 rounded transition-all"
                >
                  ثبت پیام در سامانه گالری
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 5. TERMS AND REGULATIONS SCREEN */}
        {currentSection === 'terms' && (
          <div className="max-w-3xl mx-auto px-4 mt-12 space-y-6 text-right text-zinc-300">
            <h1 className="text-3xl font-display font-black text-white text-center pb-2 border-b border-zinc-800">
              قوانین، مقررات و تعهدات گارانتی طلایی
            </h1>

            <div className="space-y-4 text-xs font-light leading-relaxed text-justify">
              <span className="font-bold text-gold-400 block text-sm mb-2">تعهدنامه اصالت فیزیکی و گارانتی کتبی گالری:</span>
              <p>
                تمامی کالاهای مندرج در وب‌سایت فاکتور مکتوب TimeLux با پارت نامبر و درج کالیبر موتور می‌باشند. ضمانت‌نامه ۵ ساله کتبی شامل تمامی عملکردهای حرکتی موتور، عدم هیدرولیز بند ضد مغناطیسی، ضد شیشه کدر بودن کریستال یاقوت بوده و هرگونه اسیب احتمالی موتور بدون کسر تعرفه ظرف ۴۸ ساعت تحت خدمات طلایی گالری رفع می‌گردد.
              </p>
              <p>
                <strong>قوانین مرجوعی ۷ روزه:</strong> خریدار محترم می‌تواند در صورت باز نشدن پکیجینگ لوکس فوم یا کاور کریستال محصول، ظرف مدت ۷ روز کالای خود را با هماهنگی دفتری مرجوع یا بر روی مدل مچی لوکس دیگری از رولکس یا امگا سوئیچ کند.
              </p>
            </div>
          </div>
        )}

      </main>

      {/* FOOTER SECTION */}
      <footer className="bg-black text-zinc-400 border-t border-zinc-900 pt-16 pb-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand block footer */}
          <div className="space-y-4">
            <span className="text-xl font-display font-black tracking-widest text-[#dcbe7c]">
              TimeLux
            </span>
            <p className="text-[11px] leading-relaxed text-zinc-500 text-justify">
              گالری ساعت مچی لاکچری پایتخت، واردکننده انحصاری ساعت‌های مچی سوئیسی و کالیبر سنگین کلاسیک ژاپنی در تهران با ۵ سال تعهد طلایی گارانتی مکتوب و تحویل فوری.
            </p>
            <div className="flex gap-3 text-gold-500 pt-2">
              <Instagram className="h-4 w-4 hover:text-white transition-colors cursor-pointer" />
              <Facebook className="h-4 w-4 hover:text-white transition-colors cursor-pointer" />
              <Twitter className="h-4 w-4 hover:text-white transition-colors cursor-pointer" />
            </div>
          </div>

          {/* Quick links */}
          <div className="space-y-4 text-xs">
            <h4 className="font-black text-white uppercase text-gold-400">بخش‌های ویترین</h4>
            <ul className="space-y-1.5 flex flex-col font-bold">
              <button onClick={() => { setCurrentSection('shop'); setShopCategory('all'); }} className="hover:text-gold-400 text-right">همه ساعت‌ها</button>
              <button onClick={() => { setCurrentSection('shop'); setShopCategory('luxury'); }} className="hover:text-gold-400 text-right">ساعت‌های لوکس اعلا</button>
              <button onClick={() => { setCurrentSection('shop'); setShopCategory('sport'); }} className="hover:text-gold-400 text-right">ساعت‌های اسپرت و ورزش</button>
              <button onClick={() => { setCurrentSection('shop'); setShopCategory('men'); }} className="hover:text-gold-400 text-right">ساعت‌های مچی آقایان</button>
            </ul>
          </div>

          {/* Customer relations links */}
          <div className="space-y-4 text-xs">
            <h4 className="font-black text-white uppercase text-gold-400">امور خریداران و خدمات</h4>
            <ul className="space-y-1.5 flex flex-col">
              <button onClick={() => setIsTrackerOpen(true)} className="hover:text-gold-400 text-right">پیگیری اینترنتی سفارش</button>
              <button onClick={() => setCurrentSection('terms')} className="hover:text-gold-400 text-right">قوانین و مقررات گارانتی</button>
              <button onClick={() => setCurrentSection('about')} className="hover:text-gold-400 text-right">درباره ما</button>
              <button onClick={() => setCurrentSection('contact')} className="hover:text-gold-400 text-right">تماس با گالری الهیه</button>
            </ul>
          </div>

          {/* Physical Showroom newsletter section */}
          <div className="space-y-4 text-xs font-light">
            <h4 className="font-black text-white uppercase text-gold-400">باشگاه مشتریان TimeLux</h4>
            <p className="text-[11px] text-zinc-550 leading-relaxed">
              با ثبت پست الکترونیک یا همراه خود در خبرنامه پایتخت، از کالکشن‌های جدید رولکس و تخفیف‌های ویژه الگو بگیرید.
            </p>
            <form
              onSubmit={(e) => { e.preventDefault(); showActionToast('همراه گرامی، شما عضو باشگاه VIP تایم‌لوکس تهران شدید.'); }}
              className="flex gap-2"
            >
              <input
                type="text"
                required
                placeholder="مثال: 0912"
                className="bg-zinc-900 border border-zinc-800 text-zinc-150 p-2 text-xs rounded-lg w-full text-center font-mono focus:outline-none"
              />
              <button type="submit" className="bg-gold-500 hover:bg-gold-600 text-black px-3 rounded-lg">
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Brand Copyright */}
        <div className="mt-12 border-t border-zinc-900 pt-6 text-center text-[10px] text-zinc-600 max-w-7xl mx-auto px-4">
          <p>© {new Date().getFullYear()} گالری انحصاری ساعت مچی TimeLux تهران (شعب الهیه و فرشته). تمامی حقوق تجاری این برند محفوظ است.</p>
          <p className="mt-1 opacity-70 font-mono">Powered by Google AI Studio Code Engineering — Ready for Release</p>
        </div>
      </footer>

      {/* MODALS RENDER OVERLAYS CHANNELS */}

      {/* 1. Watch Detail popup modal */}
      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          onClose={() => setDetailProduct(null)}
          onAddToCart={(p) => { handleAddToCart(p); setDetailProduct(null); }}
          onToggleFavorite={handleToggleFavorite}
          isFavorite={!!favorites.find((f) => f.id === detailProduct.id)}
          onToggleCompare={handleToggleCompare}
          isComparing={!!compares.find((c) => c.id === detailProduct.id)}
          testimonials={testimonials}
        />
      )}

      {/* 2. Side Cart slide drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleTriggerCheckout}
      />

      {/* 3. Checkout Modal details */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        appliedDiscount={checkoutDiscount}
        onConfirmPurchase={handleCheckoutConfirm}
      />

      {/* 4. Active payment banking gateway simulation screen */}
      {activeGateway && (
        <PaymentGateway
          amount={activeGateway.amount}
          customerName={activeGateway.customerName}
          gatewayName={activeGateway.gatewayName}
          onSuccess={handlePaymentSuccess}
          onCancel={() => {
            setActiveGateway(null);
            showActionToast('اتصال به درگاه بانکی شتاب لغو گردید.');
          }}
        />
      )}

      {/* 5. Admin Panel backend CRUD monitoring screen */}
      {isAdminOpen && (
        <AdminPanel
          products={products}
          orders={orders}
          onAddProduct={handleAdminAddProduct}
          onDeleteProduct={handleAdminDeleteProduct}
          onUpdateOrderStatus={handleAdminUpdateOrderStatus}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* 6. Sticky horizontal specs Comparison panel modal */}
      {compares.length > 0 && (
        <ComparePanel
          isOpen={compares.length > 0}
          onClose={() => setCompares([])}
          comparingProducts={compares}
          onRemoveCompare={handleToggleCompare}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* 7. Order tracking live steps portal modal */}
      {isTrackerOpen && (
        <TrackerModal
          isOpen={isTrackerOpen}
          onClose={() => setIsTrackerOpen(false)}
          orders={orders}
        />
      )}

      {/* 8. Full Blog view popup modal */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-matte border border-dark-border rounded-xl p-6 md:p-8 max-w-2xl text-justify text-zinc-200 relative overflow-y-auto max-h-[85vh] leading-relaxed"
          >
            <button
              onClick={() => setSelectedBlog(null)}
              className="absolute top-4 left-4 text-zinc-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="text-gold-400 text-xs block mb-1 font-bold">{selectedBlog.tag}</span>
            <h2 className="text-xl font-display font-black text-white mb-4">{selectedBlog.title}</h2>
            
            <div className="h-52 rounded-xl overflow-hidden mb-6 bg-zinc-900 border border-zinc-800">
              <img src={selectedBlog.image} alt={selectedBlog.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
            </div>

            <p className="text-xs text-zinc-400 mb-4 font-bold">انتشار توسط: {selectedBlog.author} — مطالعه {selectedBlog.readTime}</p>
            <p className="text-xs text-zinc-300 font-light whitespace-pre-line">{selectedBlog.content}</p>
          </motion.div>
        </div>
      )}

      {/* 9. Firebase Auth Google Login Diagnostic Modal */}
      {isAuthErrorModalOpen && authErrorDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-dark-matte border-2 border-red-500/30 rounded-xl p-6 md:p-8 max-w-xl text-right text-zinc-200 relative overflow-y-auto max-h-[90vh] leading-relaxed font-sans"
            style={{ direction: 'rtl' }}
          >
            <button
              onClick={() => {
                setIsAuthErrorModalOpen(false);
                setAuthErrorDetail(null);
              }}
              className="absolute top-4 left-4 text-zinc-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 text-red-400 mb-4">
              <div className="p-2 bg-red-500/10 rounded-full">
                <AlertOctagon className="h-6 w-6" />
              </div>
              <h2 className="text-lg font-bold font-display">خطای احراز هویت با گوگل (Firebase Auth Error)</h2>
            </div>

            <p className="text-xs text-zinc-300 mb-4 font-semibold">
              در ادامه اطلاعات دقیق فنی مربوط به این خطا و راه‌حل‌های پیشنهادی را مشاهده می‌کنید:
            </p>

            {/* Error specifics */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 mb-3 font-mono text-left select-all text-xs text-zinc-300 space-y-1.5 overflow-x-auto">
              <div><span className="text-red-400 font-bold font-sans">کد خطا (Error Code):</span> {authErrorDetail.code || 'None'}</div>
              <div><span className="text-red-400 font-bold font-sans">پیام خطا (Error Message):</span> {authErrorDetail.message || 'None'}</div>
              {authErrorDetail.customData && (
                <div><span className="text-red-400 font-bold font-sans">داده‌های کاستوم (Custom Data):</span> {JSON.stringify(authErrorDetail.customData)}</div>
              )}
            </div>

            {/* Runtime Firebase config details */}
            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-lg p-4 mb-5 text-[11px] font-mono text-left text-zinc-400 space-y-1 overflow-x-auto" style={{ direction: 'ltr' }}>
              <div className="text-gold-400 font-bold font-sans text-right mb-1 text-xs">اطلاعات پیکربندی فایربیس فعال (در زمان اجرا):</div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1 mb-1">
                <span className="text-zinc-500">Project ID:</span>
                <span className="text-zinc-300 font-semibold">{firebaseConfig.projectId}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1 mb-1">
                <span className="text-zinc-500">Auth Domain:</span>
                <span className="text-zinc-300">{firebaseConfig.authDomain}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1 mb-1">
                <span className="text-zinc-500">API Key:</span>
                <span className="text-zinc-300 select-all">{firebaseConfig.apiKey}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1 mb-1">
                <span className="text-zinc-500">App ID:</span>
                <span className="text-zinc-300 text-[10px]">{firebaseConfig.appId}</span>
              </div>
              <div className="flex justify-between gap-4 border-b border-zinc-800 pb-1 mb-1">
                <span className="text-zinc-500">Storage Bucket:</span>
                <span className="text-zinc-300">{firebaseConfig.storageBucket}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-500">Messaging Sender ID:</span>
                <span className="text-zinc-300">{firebaseConfig.messagingSenderId}</span>
              </div>
            </div>

            {/* Analysis & Instructions */}
            <div className="space-y-4 text-xs text-zinc-300 font-sans">
              <h3 className="text-xs font-bold text-gold-400 border-b border-zinc-800 pb-1">تحلیل علت خطا و راه‌حل‌های فوری:</h3>
              
              <div className="space-y-3">
                <div className="flex gap-2 items-start">
                  <span className="text-gold-400 font-bold mt-0.5">۱. محدودیت پنجره پاپ‌آپ در iframe</span>
                  <p className="flex-1 text-zinc-400 leading-relaxed font-light">
                    به دلیل ساختار اجرای پیش‌نمایش در داخل فریم امنیتی (iframe)، کلیک روی مرورگرهای با فایروال یا تنظیمات پیش‌فرض پاپ‌آپ را مسدود می‌کند.
                    <br />
                    <span className="text-gold-400 font-semibold">💡 راه‌حل:</span> کافیست روی دکمه <strong className="text-white">«باز کردن در تب جدید» (Open in new tab)</strong> در هدر یا منو کلیک کنید تا سایت خارج از فریم باز شود و پاپ‌آپ گوگل بدون اختلال نمایش یابد.
                  </p>
                </div>

                <div className="flex gap-2 items-start">
                  <span className="text-gold-400 font-bold mt-0.5">۲. بررسی لیست دامنه‌های مجاز (Authorized Domains)</span>
                  <p className="flex-1 text-zinc-400 leading-relaxed font-light">
                    اگر در لاگ بالا خطای <code className="bg-zinc-900 px-1 py-0.5 rounded text-red-300">auth/unauthorized-domain</code> را مشاهده می‌کنید، دامنه یا آدرس این پیش‌نمایش در کنسول فایربرت شما تعریف نشده است.
                    <br />
                    <span className="text-gold-400 font-semibold">💡 راه‌حل:</span>
                    <ol className="list-decimal list-inside pr-1.5 mt-1 text-[11px] text-zinc-400 space-y-1">
                      <li>به آدرس <a href={`https://console.firebase.google.com/project/timelux-shop/authentication/settings`} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300 font-bold">تنظیمات تأیید هویت فایربیس</a> بروید.</li>
                      <li>در بخش <strong className="text-white">Authorized Domains</strong> دکمه Add Domain را بزنید.</li>
                      <li>دامنه فعلی پیش‌نمایش را اضافه کنید: <code className="bg-zinc-850 border border-zinc-750 px-1.5 py-0.5 rounded text-gold-400 font-mono text-[10px] break-all">{window.location.hostname}</code></li>
                    </ol>
                  </p>
                </div>

                <div className="flex gap-2 items-start">
                  <span className="text-gold-400 font-bold mt-0.5">۳. ورود اطلاعات فایل کانفیگ .env.example</span>
                  <p className="flex-1 text-zinc-400 leading-relaxed font-light">
                    اطمینان حاصل کنید که گوگل پرووایدر روی پروژه فعال است و تنظیمات کلاینت با سرور همگام است.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 font-sans">
              <button
                onClick={() => {
                  window.open(window.location.href, '_blank');
                }}
                className="px-4 py-2 bg-gold-500 text-black text-xs font-bold rounded-lg hover:bg-gold-400 transition-colors cursor-pointer"
              >
                باز کردن در تب مستقیم (رفع تضمینی اختلال پاپ‌آپ)
              </button>
              <button
                onClick={() => {
                  setIsAuthErrorModalOpen(false);
                  setAuthErrorDetail(null);
                }}
                className="px-4 py-2 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                بستن راهنما
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
