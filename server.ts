import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { users, products, categories, orders, orderItems, payments, adminLogs } from './src/db/schema.ts';
import { eq, and, sql } from 'drizzle-orm';
import { adminAuth } from './src/lib/firebase-admin.ts';
import { DecodedIdToken } from 'firebase-admin/auth';
import { INITIAL_PRODUCTS } from './src/data.ts';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Diagnostic endpoint to debug Firebase login issues
app.post('/api/logs/auth-error', (req: Request, res: Response) => {
  console.log('=== CLIENT AUTH ERROR LAUNCHED ===', req.body);
  try {
    const logPath = path.join(process.cwd(), 'auth-error-log.json');
    fs.writeFileSync(logPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      body: req.body
    }, null, 2), 'utf-8');
    res.json({ status: 'logged' });
  } catch (err) {
    console.error('Error writing auth error log file:', err);
    res.status(500).json({ error: 'Failed to write logs' });
  }
});

// Extend express Request definition for authenticated sessions
export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: typeof users.$inferSelect;
}

// Global Authentication Middleware
const authenticateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(); // Session is anonymous
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    req.user = decodedToken;

    // Check if user exists in our SQL backend, or upsert them
    let [dbUserRecord] = await db.select().from(users).where(eq(users.uid, decodedToken.uid));
    
    if (!dbUserRecord) {
      // Determine if they are default admin based on the email requested:
      const userEmail = decodedToken.email || '';
      
      const existingUsers = await db.select().from(users).limit(1);
      const userRole = (existingUsers.length === 0 || userEmail.toLowerCase() === 'abahrami713@gmail.com' || userEmail.toLowerCase().includes('admin')) ? 'admin' : 'user';

      [dbUserRecord] = await db.insert(users)
        .values({
          uid: decodedToken.uid,
          email: userEmail,
          name: decodedToken.name || 'کاربر گرامی',
          role: userRole,
        })
        .returning();

      // Log successful registration
      await db.insert(adminLogs).values({
        adminUid: 'SYSTEM',
        action: 'USER_REGISTERED',
        details: `ثبت نام با موفقیت انجام شد: ${userEmail} با نقش ${userRole}`
      });
    }

    req.dbUser = dbUserRecord;
    next();
  } catch (err) {
    console.error('Error in JWT Authentication middleware:', err);
    res.status(401).json({ error: 'نشست کاربری شما معتبر نیست یا منقضی شده است' });
  }
};

app.use(authenticateUser);

// Ensure user is an admin
const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    return res.status(403).json({ error: 'دسترسی غیرمجاز: این بخش فقط مخصوص مدیریت گالری می‌باشد' });
  }
  next();
};

// Ensure user is authenticated
const requireAuthUser = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.dbUser) {
    return res.status(401).json({ error: 'لطفا ابتدا وارد حساب خود شوید' });
  }
  next();
};

// DB SEEDING UTILITY
async function seedDatabase() {
  try {
    // 1. Seed Categories if empty
    const dbCategories = await db.select().from(categories);
    if (dbCategories.length === 0) {
      console.log('Seeding initial categories...');
      await db.insert(categories).values([
        { id: 'luxury', name: 'ساعت‌های لوکس و مجلل', description: 'کالکشن‌های گرانبها با موتورهای مکانیکی و کالیبر بالا' },
        { id: 'sport', name: 'ساعت‌های اسپرت و مهندسی', description: 'طراحی مقاوم و کارآمد با کرونوگراف‌های دقیق' },
        { id: 'men', name: 'آراستگی آقایان (مردانه)', description: 'کالج و مجلسی برترین‌های گالری' },
        { id: 'women', name: 'ظرافت بانوان شیک‌پوش', description: 'مدل‌های ظریف نگین‌دار لوکس' },
      ]);
    }

    // 2. Seed Products if empty
    const dbProducts = await db.select().from(products);
    if (dbProducts.length === 0) {
      console.log('Seeding luxury watch catalog...');
      const seedProductsList = INITIAL_PRODUCTS.map((prod) => ({
        id: prod.id,
        name: prod.name,
        persianName: prod.persianName,
        brand: prod.brand,
        persianBrand: prod.persianBrand,
        price: prod.price,
        description: prod.description,
        fullDescription: prod.fullDescription,
        categoryId: prod.category, // maps directly to category table foreign key ID
        movement: prod.specs.movement,
        caseSize: prod.specs.caseSize,
        waterResistance: prod.specs.waterResistance,
        glassType: prod.specs.glassType,
        origin: prod.specs.origin,
        image: prod.image,
        rating: prod.rating,
        stock: prod.stock,
        color: prod.color || 'black',
        persianColor: prod.persianColor || 'نامشخص',
        strapMaterial: prod.strapMaterial || 'steel',
        persianStrapMaterial: prod.persianStrapMaterial || 'نامشخص',
        isFeatured: prod.isFeatured || false,
        isNew: prod.isNew || false,
      }));

      await db.insert(products).values(seedProductsList);
      console.log('Catalog seeding complete!');
    }
  } catch (err) {
    console.error('Failed to seed Cloud SQL Database:', err);
  }
}

// Run Seeding on Boot
seedDatabase();

/* =======================================
   API ENDPOINTS
   ======================================= */

// 1. PRODUCTS API
// Get Catalog
app.get('/api/products', async (req, res) => {
  try {
    const data = await db.select().from(products);
    res.json(data);
  } catch (err) {
    console.error('DB fetch products error:', err);
    res.status(500).json({ error: 'خطا در واکشی محصولات از سرور' });
  }
});

// Create product (Admin only)
app.post('/api/products', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const body = req.body;
    const [inserted] = await db.insert(products)
      .values({
        id: body.id || `watch-${Date.now()}`,
        name: body.name,
        persianName: body.persianName,
        brand: body.brand,
        persianBrand: body.persianBrand,
        price: Number(body.price),
        description: body.description,
        fullDescription: body.fullDescription,
        categoryId: body.category || 'luxury',
        movement: body.movement,
        caseSize: body.caseSize,
        waterResistance: body.waterResistance,
        glassType: body.glassType,
        origin: body.origin,
        image: body.image,
        rating: Number(body.rating || 4.5),
        stock: Number(body.stock || 0),
        color: body.color,
        persianColor: body.persianColor,
        strapMaterial: body.strapMaterial,
        persianStrapMaterial: body.persianStrapMaterial,
        isFeatured: Boolean(body.isFeatured),
        isNew: Boolean(body.isNew),
      })
      .returning();

    // Log admin action
    await db.insert(adminLogs).values({
      adminUid: req.dbUser!.uid,
      action: 'ADD_PRODUCT',
      details: `محصول ${inserted.persianName} با موجودی ${inserted.stock} به همگام‌ساز الحاق شد`
    });

    res.json(inserted);
  } catch (err: any) {
    console.error('DB insert product error:', err);
    res.status(500).json({ error: `خطا در تعریف کالا در انبار: ${err.message}` });
  }
});

// Update product (Admin only)
app.put('/api/products/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id;
    const body = req.body;
    const [updated] = await db.update(products)
      .set({
        name: body.name,
        persianName: body.persianName,
        brand: body.brand,
        persianBrand: body.persianBrand,
        price: Number(body.price),
        description: body.description,
        fullDescription: body.fullDescription,
        categoryId: body.category || 'luxury',
        movement: body.movement,
        caseSize: body.caseSize,
        waterResistance: body.waterResistance,
        glassType: body.glassType,
        origin: body.origin,
        image: body.image,
        rating: Number(body.rating || 4.5),
        stock: Number(body.stock || 0),
        color: body.color,
        persianColor: body.persianColor,
        strapMaterial: body.strapMaterial,
        persianStrapMaterial: body.persianStrapMaterial,
        isFeatured: Boolean(body.isFeatured),
        isNew: Boolean(body.isNew),
      })
      .where(eq(products.id, id))
      .returning();

    // Log admin action
    await db.insert(adminLogs).values({
      adminUid: req.dbUser!.uid,
      action: 'UPDATE_PRODUCT',
      details: `ویرایش کالا: کالیبر شماره ${id} موجودی تعدیل شد`
    });

    res.json(updated);
  } catch (err: any) {
    console.error('DB update product error:', err);
    res.status(500).json({ error: `خطا در بازنویسی مشخصات فنی کالا: ${err.message}` });
  }
});

// Delete product (Admin only)
app.delete('/api/products/:id', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const id = req.params.id;
    await db.delete(products).where(eq(products.id, id));

    // Log admin action
    await db.insert(adminLogs).values({
      adminUid: req.dbUser!.uid,
      action: 'DELETE_PRODUCT',
      details: `حذف محصول با شناسه ${id} از دیتابیس`
    });

    res.json({ success: true, message: 'کالا با موفقیت از سیستم بایگانی حذف شد' });
  } catch (err: any) {
    console.error('DB delete product error:', err);
    res.status(500).json({ error: `حذف ناموفق: کالا ممکن است گره سفارش فعال داشته باشد: ${err.message}` });
  }
});

// 2. USERS PROFILE API
app.get('/api/users/me', requireAuthUser, (req: AuthRequest, res) => {
  res.json(req.dbUser);
});

// Admin panel view registered users (Admin only)
app.get('/api/users', requireAdmin, async (req, res) => {
  try {
    const data = await db.select().from(users);
    res.json(data);
  } catch (err) {
    console.error('DB users view error:', err);
    res.status(500).json({ error: 'خطا در بارگذاری لیست مشتریان فاکتورها' });
  }
});

// Update User Role (Admin only)
app.put('/api/users/:uid/role', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const uid = req.params.uid;
    const { role } = req.body;
    if (role !== 'admin' && role !== 'user') {
      return res.status(400).json({ error: 'نقش نامعتبر است' });
    }

    const [updated] = await db.update(users)
      .set({ role })
      .where(eq(users.uid, uid))
      .returning();

    // Log admin action
    await db.insert(adminLogs).values({
      adminUid: req.dbUser!.uid,
      action: 'UPDATE_USER_ROLE',
      details: `تغییر سطح کاربری مقیم ${uid} به نقش ${role}`
    });

    res.json(updated);
  } catch (err: any) {
    console.error('DB update user role error:', err);
    res.status(500).json({ error: 'خطا در ارتقای نقش کاربر در سرور' });
  }
});

// 3. ORDERS & SHOPPING TRANSACTIONS API
// Submit orders
app.post('/api/orders', async (req: AuthRequest, res) => {
  try {
    const { cart, customerData, amount, checkoutDiscountPercent } = req.body;
    
    if (!cart || cart.length === 0) {
      return res.status(400).json({ error: 'سبد سفارشات خالی است' });
    }

    // Assign tracking parameters
    const trackingCode = `TLX-${Math.floor(100000 + Math.random() * 900000)}`;
    const orderId = `order-${Date.now()}`;

    // Verify inventory balances for each product, and update stock
    for (const item of cart) {
      const [prod] = await db.select().from(products).where(eq(products.id, item.product.id));
      if (!prod) {
        return res.status(404).json({ error: `ساعت مدل ${item.product.persianName} در گالری یافت نشد` });
      }
      if (prod.stock < item.quantity) {
        return res.status(400).json({ error: `کسری موجودی انبار: ساعت ${prod.persianName} فقط ${prod.stock} عدد باز است` });
      }
    }

    // Dedicate SMS notification streams
    const sms = [
      `تایم‌لوکس تهران: مشتری گرامی ${customerData.name}، سفارش خرید شما با موفقیت در درگاه ${customerData.gateway} ثبت و دریافت شد. طبق قوانین VIP، کالاها بسته‌بندی شدند. کد پیگیری رهگیری هوشمند: ${trackingCode}`,
      `لجستیک TimeLux مرکزی: کالیبراسیون و جعبه مجهز به پکینگ باکس سلطنتی منطقه ${customerData.district || 'تهران'} بارگیری شد.`
    ];

    // Insert database records using transition safety
    const [insertedOrder] = await db.insert(orders).values({
      id: orderId,
      customerName: customerData.name,
      phone: customerData.phone,
      postcode: customerData.postcode,
      address: customerData.address,
      district: customerData.district || '',
      trackingCode,
      totalPrice: Number(amount),
      status: 'pending',
      date: new Date().toLocaleDateString('fa-IR'),
      smsLogs: sms,
      userId: req.dbUser ? req.dbUser.id : null,
    }).returning();

    // Insert order items
    for (const item of cart) {
      await db.insert(orderItems).values({
        orderId: orderId,
        productId: item.product.id,
        productName: item.product.persianName,
        price: Number(item.product.price),
        quantity: Number(item.quantity)
      });

      // Decrement product inventory levels
      await db.update(products)
        .set({ stock: sql`stock - ${item.quantity}` })
        .where(eq(products.id, item.product.id));
    }

    // Insert payment record
    const paymentId = `pay-${Math.floor(100000 + Math.random() * 900000)}`;
    await db.insert(payments).values({
      id: paymentId,
      orderId: orderId,
      amount: Number(amount),
      customerName: customerData.name,
      gateway: customerData.gateway,
      status: 'success',
      transactionId: `TXN-${Date.now()}`
    });

    res.json({
      success: true,
      order: insertedOrder,
      trackingCode,
      smsLines: sms
    });

  } catch (err: any) {
    console.error('DB order creation failed:', err);
    res.status(500).json({ error: `ثبت تراکنش با مشکل مواجه گردید: ${err.message}` });
  }
});

// Fetch orders (All if Admin, else authenticated user's orders, or specific mobile lookup if tracking)
app.get('/api/orders', async (req: AuthRequest, res) => {
  try {
    const { trackingCode, phone } = req.query;

    if (req.dbUser && req.dbUser.role === 'admin') {
      // 1. Admin reads all orders
      const allOrders = await db.select().from(orders);
      
      // Load nested items
      const loadedOrders = [];
      for (const order of allOrders) {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        loadedOrders.push({ ...order, items });
      }
      return res.json(loadedOrders);
    }

    if (trackingCode || phone) {
      // 2. Anonymous helper or direct tracking dashboard query
      let queryCondition;
      if (trackingCode && phone) {
        queryCondition = and(eq(orders.trackingCode, trackingCode as string), eq(orders.phone, phone as string));
      } else if (trackingCode) {
        queryCondition = eq(orders.trackingCode, trackingCode as string);
      } else {
        queryCondition = eq(orders.phone, phone as string);
      }

      const matchOrders = await db.select().from(orders).where(queryCondition);
      const loadedOrders = [];
      for (const order of matchOrders) {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        loadedOrders.push({ ...order, items });
      }
      return res.json(loadedOrders);
    }

    if (req.dbUser) {
      // 3. User reads their own order history
      const userOrders = await db.select().from(orders).where(eq(orders.userId, req.dbUser.id));
      const loadedOrders = [];
      for (const order of userOrders) {
        const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
        loadedOrders.push({ ...order, items });
      }
      return res.json(loadedOrders);
    }

    // Default return empty
    res.json([]);
  } catch (err) {
    console.error('DB orders fetch error:', err);
    res.status(500).json({ error: 'سامانه قادر به بارگذاری سفارشات نیست' });
  }
});

// Update Order Status (Admin only)
app.put('/api/orders/:id/status', requireAdmin, async (req: AuthRequest, res) => {
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
    if (!order) {
      return res.status(404).json({ error: 'سفارش ثبت شده یافت نشد' });
    }

    let alertMsg = '';
    if (status === 'processing') alertMsg = `انبار مرکزی TimeLux: فرآیند بررسی و تایید شناسنامه کالیبر ساعت مچی شما با موفقیت تکمیل شد.`;
    if (status === 'shipped') alertMsg = `سیستم لجستیک تایم‌لوکس: مرسوله مجلل شما تسلیم شوفر گارد طلایی گالری جهت تحویل فوری گردید.`;
    if (status === 'delivered') alertMsg = `تحویل موفق: محصول اصیل تقدیم خریدار شد. کارت گارانتی طلایی ۵ ساله فعال است.`;

    const nextSmsLogs = order.smsLogs ? [...order.smsLogs, alertMsg] : [alertMsg];

    const [updated] = await db.update(orders)
      .set({
        status,
        smsLogs: nextSmsLogs,
      })
      .where(eq(orders.id, orderId))
      .returning();

    // Log admin action
    await db.insert(adminLogs).values({
      adminUid: req.dbUser!.uid,
      action: 'UPDATE_ORDER_STATUS',
      details: `کد سفارش ${orderId} بازتنظیم وضعیت به ${status} شد`
    });

    res.json(updated);
  } catch (err: any) {
    console.error('DB update order status error:', err);
    res.status(500).json({ error: `خطا در ویرایش وضعیت تایید سفارش: ${err.message}` });
  }
});

// Cancel Order (User or Admin)
app.put('/api/orders/:id/cancel', requireAuthUser, async (req: AuthRequest, res) => {
  try {
    const orderId = req.params.id;
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId));

    if (!order) {
      return res.status(404).json({ error: 'سفارش صادر شده موجود نیست' });
    }

    // Authorization check: either admin or order owner
    if (req.dbUser?.role !== 'admin' && order.userId !== req.dbUser?.id) {
      return res.status(403).json({ error: 'دسترسی غیرمجاز برای تغییر عودت سفارش' });
    }

    if (order.status !== 'pending') {
      return res.status(400).json({ error: 'امکان لغو سفارشات پردازش یا ارسال شده وجود ندارد' });
    }

    // Restore stock back
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    for (const item of items) {
      if (item.productId) {
        await db.update(products)
          .set({ stock: sql`stock + ${item.quantity}` })
          .where(eq(products.id, item.productId));
      }
    }

    const cancelMsg = `سیستم خزانه‌داری تایم‌لوکس: سفارش شماره ${orderId} لغو گردید. عودت مبالغ نقدی ظرف ۲۴ ساعت مالی انجام خواهد پذیرفت.`;
    const nextSmsLogs = order.smsLogs ? [...order.smsLogs, cancelMsg] : [cancelMsg];

    const [updated] = await db.update(orders)
      .set({
        status: 'cancelled',
        smsLogs: nextSmsLogs,
      })
      .where(eq(orders.id, orderId))
      .returning();

    res.json(updated);
  } catch (err: any) {
    console.error('DB cancel order error:', err);
    res.status(500).json({ error: `خطا در فسخ سفارش: ${err.message}` });
  }
});

// Admin stats overview (Admin only)
app.get('/api/admin/stats', requireAdmin, async (req, res) => {
  try {
    const productsList = await db.select().from(products);
    const ordersList = await db.select().from(orders);
    const usersList = await db.select().from(users);
    const logsList = await db.select().from(adminLogs).orderBy(adminLogs.createdAt);

    res.json({
      totalProducts: productsList.length,
      totalOrders: ordersList.length,
      totalUsers: usersList.length,
      revenue: ordersList.reduce((acc, curr) => curr.status !== 'cancelled' ? acc + curr.totalPrice : acc, 0),
      logs: logsList.slice(-15) // last 15 security logs
    });
  } catch (err) {
    console.error('DB stats calculation failed:', err);
    res.status(500).json({ error: 'امکان پردازش آمار مدیر کنونی فراهم نیست' });
  }
});

/* =======================================
   VITE DEV MIDDLEWARE & SERVING BUILD
   ======================================= */

if (process.env.NODE_ENV !== 'production') {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running beautifully on http://localhost:${PORT}`);
});
