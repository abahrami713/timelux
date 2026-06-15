/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WatchProduct, BlogPost, Testimonial } from './types';

export const INITIAL_PRODUCTS: WatchProduct[] = [
  {
    id: 'rolex-submariner',
    name: 'Rolex Submariner',
    persianName: 'رولکس سابمارینر دیت',
    brand: 'Rolex',
    persianBrand: 'رولکس',
    price: 145000000,
    description: 'ساعت غواصی افسانه‌ای، نماد قدرت، لوکس بودن و مهندسی بی‌نقص سوئیسی.',
    fullDescription: 'رولکس سابمارینر دیت یکی از شناخته‌شده‌ترین و پرطرفدارترین ساعت‌های مچی جهان است. این ساعت لوکس با بدنه فولادی فوق‌مقاوم Oystersteel، زه چرخان سرامیکی بسیار مقاوم و موتور اتوماتیک کالیبر ۳۲۳۵ رولکس، یک شاهکار مهندسی است که هم برای غواصی حرفه‌ای و هم برای مجالس رسمی، اوج اصالت شخص را به نمایش می‌گذارد.',
    category: 'luxury',
    specs: {
      movement: 'اتوماتیک سوئیسی (کالیبر ۳۲۳۵ رولکس با ۷۰ ساعت ذخیره کوک)',
      caseSize: '۴۱ میلی‌متر',
      waterResistance: '۳۰۰ متر (۳۰ بار)',
      glassType: 'یاقوت کبود (Sapphire) ضد خش با ذره‌بین روی تاریخ',
      origin: 'سوئیس'
    },
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=600&auto=format&fit=crop',
    rating: 4.9,
    stock: 2,
    color: 'black',
    persianColor: 'مشکی',
    strapMaterial: 'steel',
    persianStrapMaterial: 'فولاد ضد زنگ (استیل)',
    isFeatured: true,
    isNew: false
  },
  {
    id: 'omega-speedmaster',
    name: 'Omega Speedmaster Professional',
    persianName: 'امگا اسپیدمستر پروفشنال (ساعت ماه)',
    brand: 'Omega',
    persianBrand: 'امگا',
    price: 98000000,
    description: 'اولین ساعت مچی روی ماه! کرونوگراف افسانه‌ای با اصالت فضایی بی‌رقیب.',
    fullDescription: 'امگا اسپیدمستر پروفشنال «Moonwatch»، یکی از نمادین‌ترین کرونوگراف‌های تاریخ است که در ۶ ماموریت فضایی ماه حضور داشته است. این نسخه مجهز به موتور کوکی کالیبر ۳۸۶۱ امگا با گواهی مستر کرونومتر، مقاومت مغناطیسی فوق‌العاده و طراحی صفحه کلاسیک سه‌عقربه‌ای کرونوگراف است.',
    category: 'sport',
    specs: {
      movement: 'کوکی دستی کرونومتر (کالیبر ۳۸۶۱ امگا)',
      caseSize: '۴۲ میلی‌متر',
      waterResistance: '۵۰ متر (۵ بار)',
      glassType: 'Hesalite کلاسیک یا کریستال یاقوت کبود',
      origin: 'سوئیس'
    },
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop',
    rating: 4.8,
    stock: 4,
    color: 'black',
    persianColor: 'مشکی شوالیه',
    strapMaterial: 'steel',
    persianStrapMaterial: 'استیل چند تکه لوکس',
    isFeatured: true,
    isNew: true
  },
  {
    id: 'casio-gshock-ga2100',
    name: 'Casio G-Shock GA2100',
    persianName: 'کاسیو جی‌شاک GA-2100-1A',
    brand: 'Casio',
    persianBrand: 'کاسیو',
    price: 7900000,
    description: 'معروف به کاسیوک (CasiOak)! تلفیق مقاومت بی‌رحمانه جی‌شاک با ضخامت کم و استایل هشت‌ضلعی مدرن.',
    fullDescription: 'جی‌شاک مدل GA-2100 با ساختار حفاظتی از فیبر کربن (Carbon Core Guard)، سبک‌ترین و باریک‌ترین عضو خانواده سرسخت جی‌شاک است. طراحی هندسی هشت‌ضلعی آن الهام‌گرفته از ساعت‌های لوکس اسپورت فلزی است و مقاومت بی‌رقیبی در برابر ضربه و شوک دارد.',
    category: 'sport',
    specs: {
      movement: 'کارتز ژاپنی با طول عمر باتری ۳ سال',
      caseSize: '۴۵.۴ میلی‌متر',
      waterResistance: '۲۰۰ متر (۲۰ بار)',
      glassType: 'شیشه معدنی تقویت‌شده (Mineral)',
      origin: 'ژاپن'
    },
    image: 'https://images.unsplash.com/photo-1622434641406-a158123450f9?q=80&w=600&auto=format&fit=crop',
    rating: 4.7,
    stock: 12,
    color: 'black',
    persianColor: 'مشکی مات',
    strapMaterial: 'rubber',
    persianStrapMaterial: 'رزین باکیفیت و ضد حساسیت',
    isFeatured: false,
    isNew: false
  },
  {
    id: 'seiko-presage',
    name: 'Seiko Presage Cocktail',
    persianName: 'سیکو پرساژ کوکتل تایم',
    brand: 'Seiko',
    persianBrand: 'سیکو',
    price: 24000000,
    description: 'هنر اصیل صفحه‌آرایی دایال ژاپنی، تبلور درخشش خیره‌کننده نور و سایه.',
    fullDescription: 'سری سیکو پرساژ کوکتل تایم با الهام از فرهنگ بارها و نوشیدنی‌های نمادین توکیو طراحی شده است. جلوه چندبعدی و تابشی صفحه این ساعت به همراه موتور اتوماتیک کالیبر 4R35 و بند چرم طبیعی، استایلی بی‌نهایت اشرافی و در عین حال اقتصادی ارائه می‌دهد.',
    category: 'luxury',
    specs: {
      movement: 'اتوماتیک ژاپنی (کالیبر 4R35 با قابلیت کوک دستی و هک ثانیه)',
      caseSize: '۴۰.۵ میلی‌متر',
      waterResistance: '۵۰ متر (۵ بار)',
      glassType: 'کریستال هاردلکس گنبدی انحصاری سیکو',
      origin: 'ژاپن'
    },
    image: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?q=80&w=600&auto=format&fit=crop',
    rating: 4.6,
    stock: 5,
    color: 'blue',
    persianColor: 'آبی کوکتل دایال',
    strapMaterial: 'leather',
    persianStrapMaterial: 'چرم طبیعی گوساله قهوه‌ای سوخته با قفل سه تیکه',
    isFeatured: true,
    isNew: false
  },
  {
    id: 'tissot-prx',
    name: 'Tissot PRX Powermatic 80',
    persianName: 'تیسو PRX پاورماتیک ۸۰',
    brand: 'Tissot',
    persianBrand: 'تیسو',
    price: 31000000,
    description: 'شاهکار نئو-کلاسیک احیا شده از دهه ۷۰ میلادی با بند یکپارچه فلزی و صفحه بافت هوبلوتی.',
    fullDescription: 'تیسو PRX نماینده بی‌رقیب ساعت‌های اسپورت استیل مجتمع با دایال بافت برجسته شطرنجی (Clous de Paris) است. موتور انقلابی Powermatic 80 به این دستگاه اجازه می‌دهد تا ۸۰ ساعت بدون نیاز به جابجایی یا کوک ثانویه کار کند. طراحی ارگونومیک آن حس حضور پادشاهی را در دست زنده می‌کند.',
    category: 'men',
    specs: {
      movement: 'اتوماتیک سوئیسی پاورماتیک ۸۰ (فنر بالانس مغناطیسی Nivachron)',
      caseSize: '۴۰ میلی‌متر',
      waterResistance: '۱۰۰ متر (۱۰ بار)',
      glassType: 'کریستال یاقوت کبود ضد انعکاس نور',
      origin: 'سوئیس'
    },
    image: 'https://images.unsplash.com/photo-1623998021450-85c24c626a5a?q=80&w=600&auto=format&fit=crop',
    rating: 4.8,
    stock: 8,
    color: 'blue',
    persianColor: 'آبی سرمه‌ای',
    strapMaterial: 'steel',
    persianStrapMaterial: 'استیل یکپارچه جلا داده شده درجه ۱',
    isFeatured: true,
    isNew: false
  },
  {
    id: 'citizen-ecodrive',
    name: 'Citizen Eco-Drive Chronograph',
    persianName: 'سیتیزن اکو درایو کرونوگراف',
    brand: 'Citizen',
    persianBrand: 'سیتیزن',
    price: 18000000,
    description: 'تکنولوژی پیشرفته تامین انرژی پاک از هر منبع نوری، پایان دوران تعویض باتری.',
    fullDescription: 'سیتیزن اکودرایو انرژی خود را از تمام انواع نورهای طبیعی و مصنوعی تامین کرده و ذخیره بلندمدت انرژی را فراهم می‌کند. مدل اسپورت کرونوگراف آن دارای روزشمار، کورنومتر ۶۰ دقیقه‌ای و تاچ‌متر فوق‌العاده کاربردی به همراه صفحه عقربه‌ای جذاب است.',
    category: 'men',
    specs: {
      movement: 'اکو-درایو خورشیدی ژاپنی (تامین شارژ با نور)',
      caseSize: '۴۳ میلی‌متر',
      waterResistance: '۱۰۰ متر (۱۰ بار)',
      glassType: 'شیشه کریستال معدنی ضد ضربه',
      origin: 'ژاپن'
    },
    image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?q=80&w=600&auto=format&fit=crop',
    rating: 4.5,
    stock: 9,
    color: 'silver',
    persianColor: 'نقره‌ای',
    strapMaterial: 'steel',
    persianStrapMaterial: 'استیل ضد حساسیت سنگین',
    isFeatured: false,
    isNew: true
  },
  {
    id: 'orient-bambino',
    name: 'Orient Bambino Version 4',
    persianName: 'اورینت بامبینو نسخه ۴ نسل ۲',
    brand: 'Orient',
    persianBrand: 'اورینت',
    price: 14500000,
    description: 'بهترین ساعت رسمی کلاسیک زیر هزار دلار جهان با شیشه حبابی گنبدی ارستوکراتیک.',
    fullDescription: 'اورینت بامبینو با طراحی مینیمالیستی خیره‌کننده و عقربه‌های کشیده، به انتخاب اصلی جنتلمن‌ها تبدیل شده است. صفحه گنبدی شکل منحصربه‌فرد با موتور مکانیکی انحصاری ساخت داخل اورینت ژاپن بر ارزش آن افزوده است.',
    category: 'luxury',
    specs: {
      movement: 'اتوماتیک ژاپنی (کالیبر F6724 ساخت اورینت با کوک دستی و ثانیه شمار)',
      caseSize: '۴۲ میلی‌متر',
      waterResistance: '۳۰ متر (۳ بار)',
      glassType: 'شیشه کریستال گنبدی برجسته سه‌بعدی',
      origin: 'ژاپن'
    },
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=600&auto=format&fit=crop',
    rating: 4.7,
    stock: 6,
    color: 'brown',
    persianColor: 'رزگلد شکلاتی',
    strapMaterial: 'leather',
    persianStrapMaterial: 'سروانتس چرم طبیعی قهوه‌ای پوست ماری',
    isFeatured: false,
    isNew: false
  },
  {
    id: 'daniel-wellington-classic',
    name: 'Daniel Wellington Classic Sheffield',
    persianName: 'دنیل ولینگتون کلاسیک شفیلد',
    brand: 'Daniel Wellington',
    persianBrand: 'دنیل ولینگتون',
    price: 9500000,
    description: 'غایت سادگی و زیبایی مینیمالیستی اسکاندیناوی، بند نفیس چرم کلاسیک.',
    fullDescription: 'دنیل ولینگتون مدلی بی‌زمان، با بدنه فوق‌العاده باریک ۶ میلی‌متری است. زیبایی این محصول در نبود هرگونه شلوغی و المان هیاهو آفرین نهفته است که برای هر دو دسته آقایان و بانوان شیک‌پوش گزینه‌ای منحصربه‌فرد است.',
    category: 'women',
    specs: {
      movement: 'کوارتز ژاپنی میوتا',
      caseSize: '۳۶ میلی‌متر (مناسب زنانه و مچ‌های آراسته ظریف)',
      waterResistance: '۳۰ متر (مقاوم در برابر پاشش تصادفی)',
      glassType: 'شیشه ضد خش هارد اکریلیک زجاج',
      origin: 'چین تحت لیسانس سوئد'
    },
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?q=80&w=600&auto=format&fit=crop',
    rating: 4.4,
    stock: 15,
    color: 'gold',
    persianColor: 'طلایی شامپاینی',
    strapMaterial: 'leather',
    persianStrapMaterial: 'چرم طبیعی مشکی ایتالیایی نرم',
    isFeatured: false,
    isNew: false
  },
  {
    id: 'fossil-grant',
    name: 'Fossil Grant Chronograph',
    persianName: 'فسیل گرنت کرونوگراف چرمی',
    brand: 'Fossil',
    persianBrand: 'فسیل',
    price: 11000000,
    description: 'طراحی کلاسیک و رومی عقربه‌ها تلفیق شده با سنسورهای مدرن کورنومتر ورزشی.',
    fullDescription: 'محصولی زیبا از برند صاحب‌نام آمریکایی فسیل. در مدل گرنت، اعداد یونانی به زیبایی در حاشیه دایال تراش خورده‌اند و رینگ‌های کرونوگراف حس لوکیشن خلبانی و ورزش‌های اصیل را تداعی می‌کند.',
    category: 'sport',
    specs: {
      movement: 'کوارتز شناسنامه‌دار چندزمانه ژاپنی',
      caseSize: '۴۴ میلی‌متر',
      waterResistance: '۵۰ متر (۵ بار)',
      glassType: 'شیشه معدنی کریستالی ضد ضربه',
      origin: 'ایالات متحده (تولید در کارخانه اصلی فسیل)'
    },
    image: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?q=80&w=600&auto=format&fit=crop',
    rating: 4.3,
    stock: 7,
    color: 'blue',
    persianColor: 'سرمه‌ای تیره دایتی',
    strapMaterial: 'leather',
    persianStrapMaterial: 'چرم طبیعی قهوه‌ای عسلی با دوخت محکم کرم',
    isFeatured: false,
    isNew: false
  },
  {
    id: 'emporio-armani-ar2434',
    name: 'Emporio Armani Classic AR2434',
    persianName: 'امپریو آرمانی کلاسیک AR2434',
    brand: 'Emporio Armani',
    persianBrand: 'امپریو آرمانی',
    price: 16500000,
    description: 'مظهر پرستیژ دنیای مد میلان ایتالیا، ساعتی مجلل، پرجذابه و مدرن.',
    fullDescription: 'ساعت امپریو آرمانی AR2434 تجلی هم‌پوشانی فشن لوکس اروپا با ساعت‌سازی کارآمد است. بند استیل براق صیقلی، صفحه مشکی آینه‌ای با آرم نفیس عقاب امپریو آرمانی در موقعیت ساعت ۱۲، برای مدیران جوان و جنتلمن‌های با اعتماد به نفس طراحی شده است.',
    category: 'luxury',
    specs: {
      movement: 'کوارتز کرونوگراف رده‌بالا میوتا ژاپن',
      caseSize: '۴۳ میلی‌متر',
      waterResistance: '۵۰ متر (مقاومت عالی در کاربری روزمره و استحمام)',
      glassType: 'شیشه ضد انعکاس هارد کریستال',
      origin: 'ایتالیا (تولید خط تولید لاکچری فشن گروپ)'
    },
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
    rating: 4.6,
    stock: 4,
    color: 'silver',
    persianColor: 'پلاتینی صیقلی',
    strapMaterial: 'steel',
    persianStrapMaterial: 'استیل بافت سه‌ردیفه ممتاز لوکس',
    isFeatured: true,
    isNew: true
  }
];

export const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: 'buy-guide-luxury-watch',
    title: 'راهنمای جامع خرید ساعت مچی لوکس در پایتخت',
    excerpt: 'چگونه بهترین ساعت متناسب با دست، استایل و بودجه خود را تشخیص دهیم؟ راهنمای کامل کارشناسی موتورها و قطعات.',
    content: 'یکی از دغدغه‌های اصلی علاقمندان به جهان ساعت مچی، تشخیص ساعت‌های اورجینال و همچنین انتخاب موتور مناسب در محدوده قیمت‌های مختلف است. ساعت‌های مچی به طور کلی به سه گروه کوارتز (باتری‌دار)، اتوماتیک و کوکی تقسیم می‌شوند. کالیبرهای سوئیسی و ژاپنی پیشتازان صنعت هستند. در تهران، برند تایم‌لوکس به عنوان مرجع خرید ساعت‌های لوکس آماده ارائه مشاوره‌های کارشناسی حضوری و غیرحضوری به شما همراهان گرامی است...',
    date: '۲۵ خرداد ۱۴۰۵',
    readTime: '۵ دقیقه مطالعه',
    author: 'علیرضا بهرامی',
    image: 'https://images.unsplash.com/photo-1434056886845-dac89ffee9b3?q=80&w=600&auto=format&fit=crop',
    tag: 'راهنمای خرید'
  },
  {
    id: 'rolex-vs-omega-history',
    title: 'رولکس یا امگا؟ مقایسه دو قطب اصلی صنعت ساعت‌سازی سوئیس',
    excerpt: 'بررسی تاریخی، ارزش افزوده برند و مقایسه فنی دو مدل نمادین سابمارینر و اسپیدمستر در بازارهای جهانی.',
    content: 'برای دهه‌ها، کلکسیونرها بر سر برتری رولکس و امگا به گفتگو پرداخته‌اند. رولکس سابمارینر استاد مقاومت در اعماق اقیانوس‌ها است، در حالی که امگا اسپیدمستر مرزهای جو زمین را درنوردیده و در ایستگاه فضایی ناسا جا خوش کرده است. از نگاه سرمایه‌گذاری، ساعت‌های رولکس معمولاً حفظ ارزش قیمتی بهتری دارند، اما نوآوری‌های مگنتیک امگا تحسین همگان را برانگیخته است...',
    date: '۱۸ خرداد ۱۴۰۵',
    readTime: '۸ دقیقه مطالعه',
    author: 'سارا تهرانی',
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?q=80&w=600&auto=format&fit=crop',
    tag: 'مقایسه تخصصی'
  },
  {
    id: 'automatic-watch-maintenance',
    title: '۵ نکته کلیدی برای نگهداری و افزایش طول عمر ساعت‌های اتوماتیک',
    excerpt: 'چگونه از ساعت‌های مکانیکی خود مراقبت کنیم تا نسل به نسل چون روز اول کار کنند؟',
    content: 'ساعت‌های اتوماتیک موجودات زنده‌ای از چرخ‌دنده‌ها و فنرهای فوق‌العاده ظریف هستند. برای افزایش بهروری آنها، هرگز بین ساعت ۹ شب تا ۳ بامداد (زمان درگیری چرخ‌دنده‌های تغییر تاریخ) تاریخ ساعت را به صورت دستی تغییر ندهید. همچنین از قرار دادن ساعت در مجاورت مستقیم سیم‌های برق قوی، اسپیکرهای مگنتیک بزرگ و لپ‌تاپ‌های قوی خودداری کنید چرا که مغناطیس، سرعت نوسان فنر تعادل را با اختلال روبرو می‌سازد...',
    date: '۱۰ خرداد ۱۴۰۵',
    readTime: '۴ دقیقه مطالعه',
    author: 'پژمان شمس',
    image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?q=80&w=600&auto=format&fit=crop',
    tag: 'آموزش فنی'
  }
];

export const INITIAL_TESTIMONIALS: Testimonial[] = [
  {
    id: 'review-1',
    name: 'مهران ابراهیمی',
    comment: 'سفارش رولکس سابمارینر من با پیک سریع در پونک تهران در کمتر از ۳ ساعت به دستم رسید. جعبه‌گشایی، سند گارانتی و پکیجینگ بی‌نظیر بود. تایید اصالت کالا را هم از صنف گرفتم. فوق‌العاده حرفه‌ای هستید.',
    rating: 5,
    watchBought: 'Rolex Submariner',
    date: '۱۴ خرداد ۱۴۰۵'
  },
  {
    id: 'review-2',
    name: 'شیما خسروی',
    comment: 'من تیسو PRX خریدم. قیمت اینجا نسبت به تمام بازارهای فیزیکی قیطریه و میرداماد مناسب‌تر بود. پشتیبانی تلفنی به صورت ۲۴ ساعته پاسخگوی سوالاتم درباره تنظیم بند فلزی ساعت بود. بسیار متشکرم.',
    rating: 5,
    watchBought: 'Tissot PRX',
    date: '۲ اردیبهشت ۱۴۰۵'
  },
  {
    id: 'review-3',
    name: 'کامیار راد',
    comment: 'کاسیو جی شاک را از تایم‌لوکس برای ورزش‌های هوازی و کوهنوردی تو توچال خریدم. بدنه بسیار مقاوم و اورجینال ژاپن است. سیستم پیگیری سفارش و ارسال کدهای مرسوله پستی عالی کار می‌کند.',
    rating: 4,
    watchBought: 'Casio G-Shock GA2100',
    date: '۲۸ فروردین ۱۴۰۵'
  }
];
