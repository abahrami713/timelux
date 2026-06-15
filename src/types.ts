/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ProductSpecs {
  movement: string;      // موتور
  caseSize: string;      // قطر قاب
  waterResistance: string;// مقاومت در برابر آب
  glassType: string;     // نوع شیشه
  origin: string;        // کشور سازنده
}

export interface WatchProduct {
  id: string;
  name: string;
  persianName: string;
  brand: string;
  persianBrand: string;
  price: number; // in Toman
  description: string;
  fullDescription: string;
  category: 'men' | 'women' | 'sport' | 'luxury';
  specs: ProductSpecs;
  image: string;
  rating: number;
  stock: number;
  color: 'gold' | 'black' | 'silver' | 'blue' | 'brown';
  persianColor: string;
  strapMaterial: 'steel' | 'leather' | 'rubber';
  persianStrapMaterial: string;
  isFeatured: boolean;
  isNew: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  readTime: string;
  author: string;
  image: string;
  tag: string;
}

export interface Testimonial {
  id: string;
  name: string;
  comment: string;
  rating: number;
  watchBought: string;
  date: string;
}

export interface CartItem {
  product: WatchProduct;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered';

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  postcode: string;
  address: string;
  trackingCode: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  date: string;
  smsLogged: string[]; // Logs of simulated SMS messages
}
