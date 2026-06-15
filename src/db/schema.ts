import { pgTable, serial, text, timestamp, integer, boolean, doublePrecision } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. Users Table
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').notNull().default('user'), // 'user' or 'admin'
  createdAt: timestamp('created_at').defaultNow(),
});

// 2. Categories Table
export const categories = pgTable('categories', {
  id: text('id').primaryKey(), // 'luxury', 'sport', 'men', 'women'
  name: text('name').notNull(),
  description: text('description'),
});

// 3. Products Table
export const products = pgTable('products', {
  id: text('id').primaryKey(), // 'rolex-submariner', etc.
  name: text('name').notNull(),
  persianName: text('persian_name').notNull(),
  brand: text('brand').notNull(),
  persianBrand: text('persian_brand').notNull(),
  price: doublePrecision('price').notNull(), // using number for price to handle high rial prices safely
  description: text('description').notNull(),
  fullDescription: text('full_description'),
  categoryId: text('category_id').references(() => categories.id).notNull(),
  movement: text('movement'),
  caseSize: text('case_size'),
  waterResistance: text('water_resistance'),
  glassType: text('glass_type'),
  origin: text('origin'),
  image: text('image').notNull(),
  rating: doublePrecision('rating').default(4.5),
  stock: integer('stock').notNull().default(0),
  color: text('color'),
  persianColor: text('persian_color'),
  strapMaterial: text('strap_material'),
  persianStrapMaterial: text('persian_strap_material'),
  isFeatured: boolean('is_featured').default(false),
  isNew: boolean('is_new').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

// 4. Orders Table
export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  customerName: text('customer_name').notNull(),
  phone: text('phone').notNull(),
  postcode: text('postcode').notNull(),
  address: text('address').notNull(),
  district: text('district'),
  trackingCode: text('tracking_code').notNull(),
  totalPrice: doublePrecision('total_price').notNull(),
  status: text('status').notNull().default('pending'), // 'pending', 'processing', 'shipped', 'delivered'
  date: text('date').notNull(), // '1405-03-25' or regular persian date
  smsLogs: text('sms_logs').array(), // simulated SMS history logged
  userId: integer('user_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

// 5. Order Items Table
export const orderItems = pgTable('order_items', {
  id: serial('id').primaryKey(),
  orderId: text('order_id').references(() => orders.id, { onDelete: 'cascade' }).notNull(),
  productId: text('product_id').references(() => products.id),
  productName: text('product_name').notNull(),
  price: doublePrecision('price').notNull(),
  quantity: integer('quantity').notNull(),
});

// 6. Payments Table
export const payments = pgTable('payments', {
  id: text('id').primaryKey(),
  orderId: text('order_id').references(() => orders.id).notNull(),
  amount: doublePrecision('amount').notNull(),
  customerName: text('customer_name').notNull(),
  gateway: text('gateway').notNull(),
  status: text('status').notNull().default('success'),
  transactionId: text('transaction_id').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 7. Admin Logs Table
export const adminLogs = pgTable('admin_logs', {
  id: serial('id').primaryKey(),
  adminUid: text('admin_uid'),
  action: text('action').notNull(),
  details: text('details'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Relationships
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
  items: many(orderItems),
  payments: many(payments),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  order: one(orders, {
    fields: [payments.orderId],
    references: [orders.id],
  }),
}));
