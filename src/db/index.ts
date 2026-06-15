import fs from 'fs';
import path from 'path';
import { users, categories, products, orders, orderItems, payments, adminLogs } from './schema.ts';

const DB_PATH = path.join(process.cwd(), 'db.json');

// Interface for local json storage representing each SQL table
interface LocalDBData {
  users: any[];
  categories: any[];
  products: any[];
  orders: any[];
  order_items: any[];
  payments: any[];
  admin_logs: any[];
}

// Ensure the db.json file exists and is populated
function loadDb(): LocalDBData {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initialConfig: LocalDBData = {
        users: [],
        categories: [],
        products: [],
        orders: [],
        order_items: [],
        payments: [],
        admin_logs: [],
      };
      fs.writeFileSync(DB_PATH, JSON.stringify(initialConfig, null, 2), 'utf-8');
      return initialConfig;
    }
    const content = fs.readFileSync(DB_PATH, 'utf-8');
    if (!content.trim()) {
      throw new Error('Empty file');
    }
    return JSON.parse(content);
  } catch (err) {
    console.error('Error loading Local JSON DB, resetting:', err);
    const initialConfig: LocalDBData = {
      users: [],
      categories: [],
      products: [],
      orders: [],
      order_items: [],
      payments: [],
      admin_logs: [],
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialConfig, null, 2), 'utf-8');
    return initialConfig;
  }
}

function saveDb(data: LocalDBData) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving Local JSON DB:', err);
  }
}

// Maps schema variables to keys in the DB.json object
function getTableKey(tableObj: any): keyof LocalDBData {
  if (tableObj === users) return 'users';
  if (tableObj === categories) return 'categories';
  if (tableObj === products) return 'products';
  if (tableObj === orders) return 'orders';
  if (tableObj === orderItems) return 'order_items';
  if (tableObj === payments) return 'payments';
  if (tableObj === adminLogs) return 'admin_logs';
  
  const name = tableObj?.[Symbol.for('drizzle:Name')] || tableObj?._?.name;
  if (name === 'users') return 'users';
  if (name === 'categories') return 'categories';
  if (name === 'products') return 'products';
  if (name === 'orders') return 'orders';
  if (name === 'order_items') return 'order_items';
  if (name === 'payments') return 'payments';
  if (name === 'admin_logs') return 'admin_logs';
  
  throw new Error(`Unknown table mapping for table object: ${name || 'unknown'}`);
}

// Utilities to parse column names from records
function getValueFromItem(item: any, columnName: string): any {
  if (columnName in item) return item[columnName];
  const camelName = columnName.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  if (camelName in item) return item[camelName];
  return undefined;
}

// Dynamic AST match evaluator for eq/and
function evaluateCondition(item: any, condition: any): boolean {
  if (!condition) return true;
  if (condition.queryChunks) {
    const chunks = condition.queryChunks;
    
    // Check if compound ("and" condition wrapper)
    const hasAnd = chunks.some((c: any) => c && c.value && c.value[0] && c.value[0].includes('and'));
    const isBracketed = chunks[0]?.value?.[0] === '(' && chunks[2]?.value?.[0] === ')';
    if (hasAnd || isBracketed) {
      const sub = isBracketed ? chunks[1] : condition;
      if (sub && sub.queryChunks) {
        const subChunks = sub.queryChunks;
        const activeConditions = subChunks.filter((c: any) => {
          if (!c) return false;
          if (c.value && typeof c.value[0] === 'string' && (c.value[0].trim().toLowerCase() === 'and' || c.value[0] === '(' || c.value[0] === ')')) {
            return false;
          }
          return true;
        });
        return activeConditions.every((cond: any) => {
          if (cond.constructor?.name === 'StringChunk' || typeof cond === 'string') return true;
          return evaluateCondition(item, cond);
        });
      }
    }
    
    // Check if single equivalent match ("=" eq condition)
    const hasEquals = chunks.some((c: any) => c && c.value && c.value[0] && c.value[0].includes('='));
    if (hasEquals) {
      const columnChunk = chunks.find((c: any) => c && c.name && c.table);
      const paramChunk = chunks.find((c: any) => c && c.constructor && c.constructor.name === 'Param');
      if (columnChunk && paramChunk) {
        const colVal = getValueFromItem(item, columnChunk.name);
        const compVal = paramChunk.value;
        return String(colVal) === String(compVal);
      }
    }
  }
  return true;
}

// Custom select query simulator supporting .where, .limit, .orderBy
class SelectQuery<T = any> implements PromiseLike<any> {
  private table: any;
  private whereClause: any = null;
  private limitCount: number | null = null;
  private orderField: any = null;

  constructor(table?: any) {
    this.table = table;
  }

  from(table: any) {
    this.table = table;
    return this;
  }

  where(condition: any) {
    this.whereClause = condition;
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  orderBy(field: any) {
    this.orderField = field;
    return this;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  async execute(): Promise<any[]> {
    const data = loadDb();
    const key = getTableKey(this.table);
    let list = [...data[key]];

    if (this.whereClause) {
      list = list.filter(item => evaluateCondition(item, this.whereClause));
    }

    if (this.orderField) {
      list.sort((a, b) => {
        const valA = a.createdAt || a.created_at || a.id || 0;
        const valB = b.createdAt || b.created_at || b.id || 0;
        return valA > valB ? 1 : valA < valB ? -1 : 0;
      });
    }

    if (this.limitCount !== null) {
      list = list.slice(0, this.limitCount);
    }

    return list;
  }
}

// Custom insert query simulator supporting .values and returning()
class InsertQuery<T = any> implements PromiseLike<any> {
  private table: any;
  private insertValues: any;

  constructor(table: any, values?: any) {
    this.table = table;
    this.insertValues = values;
  }

  values(values: any) {
    this.insertValues = values;
    return this;
  }

  returning() {
    return this;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  async execute(): Promise<any[]> {
    const data = loadDb();
    const key = getTableKey(this.table);
    
    const valuesArray = Array.isArray(this.insertValues) ? this.insertValues : [this.insertValues];
    const insertedRows: any[] = [];

    for (let rawVal of valuesArray) {
      const val = { ...rawVal };
      
      // Handle auto-increment logic for schema tables
      if (key === 'users' && !val.id) {
        val.id = data.users.length > 0 ? Math.max(...data.users.map(u => u.id || 0)) + 1 : 1;
      }
      if (key === 'order_items' && !val.id) {
        val.id = data.order_items.length > 0 ? Math.max(...data.order_items.map(oi => oi.id || 0)) + 1 : 1;
      }
      if (key === 'admin_logs' && !val.id) {
        val.id = data.admin_logs.length > 0 ? Math.max(...data.admin_logs.map(l => l.id || 0)) + 1 : 1;
      }

      if (!val.createdAt && !val.created_at) {
        val.createdAt = new Date().toISOString(); 
      }

      data[key].push(val);
      insertedRows.push(val);
    }

    saveDb(data);
    return insertedRows;
  }
}

// Custom update query simulator supporting dynamic evaluation in updates (like stock additions/subtractions)
class UpdateQuery<T = any> implements PromiseLike<any> {
  private table: any;
  private updateValues: any;
  private whereClause: any = null;

  constructor(table: any) {
    this.table = table;
  }

  set(values: any) {
    this.updateValues = values;
    return this;
  }

  where(condition: any) {
    this.whereClause = condition;
    return this;
  }

  returning() {
    return this;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  async execute(): Promise<any[]> {
    const data = loadDb();
    const key = getTableKey(this.table);
    const list = data[key];
    const updatedRows: any[] = [];

    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (this.whereClause === null || evaluateCondition(item, this.whereClause)) {
        const updatedItem = { ...item };
        
        for (const [field, val] of Object.entries(this.updateValues)) {
          // Check for Drizzle SQL Expression (such as incrementing/decrementing stock levels)
          if (val && typeof val === 'object' && 'queryChunks' in (val as any)) {
            const sqlVal = val as any;
            
            if (field === 'stock') {
              // Parse decrement sql`stock - ${item.quantity}` / increment sql`stock + ${item.quantity}`
              // Let us find the numeric decrement/increment amount
              let amount = 1;
              const param = sqlVal.queryChunks.find((c: any) => c && c.constructor && c.constructor.name === 'Param');
              if (param && typeof param.value === 'number') {
                amount = param.value;
              }
              
              // Detect operation (addition or subtraction) by checking the query strings
              const expressions = sqlVal.queryChunks.map((c: any) => c?.value?.[0] || '').join('');
              if (expressions.includes('+')) {
                updatedItem.stock = (item.stock || 0) + amount;
              } else {
                updatedItem.stock = Math.max(0, (item.stock || 0) - amount);
              }
            }
          } else {
            updatedItem[field] = val;
          }
        }
        
        list[i] = updatedItem;
        updatedRows.push(updatedItem);
      }
    }

    saveDb(data);
    return updatedRows;
  }
}

// Custom delete query simulator
class DeleteQuery<T = any> implements PromiseLike<any> {
  private table: any;
  private whereClause: any = null;

  constructor(table: any) {
    this.table = table;
  }

  where(condition: any) {
    this.whereClause = condition;
    return this;
  }

  then<TResult1 = any, TResult2 = never>(
    onfulfilled?: ((value: any) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  async execute(): Promise<any[]> {
    const data = loadDb();
    const key = getTableKey(this.table);
    const list = data[key];
    
    const remaining: any[] = [];
    const deleted: any[] = [];

    for (const item of list) {
      if (this.whereClause !== null && evaluateCondition(item, this.whereClause)) {
        deleted.push(item);
      } else {
        remaining.push(item);
      }
    }

    data[key] = remaining;
    saveDb(data);
    return deleted;
  }
}

// Define mock Drizzle client mapping
export const db = {
  select: () => new SelectQuery(),
  insert: (table: any) => new InsertQuery(table),
  update: (table: any) => new UpdateQuery(table),
  delete: (table: any) => new DeleteQuery(table),
};

// Create empty pool helper for backward-compatibility if client reads pool objects
export const createPool = () => {
  return {
    on: () => {},
    end: async () => {},
  };
};
