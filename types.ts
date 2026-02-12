
export type Language = 'en' | 'hi';

export interface User {
  id: string;
  username: string;
  shopName: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'ration' | 'liquid' | 'snacks' | 'other';
  qty: number;
  unit: string;
  lowStockThreshold: number;
  pricePerUnit: number;
}

export interface UdhariRecord {
  id: string;
  customerName: string;
  phone: string;
  description: string;
  amount: number;
  isPaid: boolean;
  dueDate: string | null;
  createdAt: string;
}

export interface DeliveryOrder {
  id: string;
  customerName: string;
  address: string;
  phone: string;
  items: string;
  amount: number;
  status: 'pending' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface SaleLog {
  id: string;
  itemId: string;
  itemName: string;
  qty: number;
  unit: string;
  totalAmount: number;
  pricePerUnit: number;
  date: string;
}

export interface EarningMilestone {
  id: string;
  amount: number;
  date: string;
}

export interface UserData {
  items: InventoryItem[];
  udhari: UdhariRecord[];
  orders: DeliveryOrder[];
  sales: SaleLog[];
  savedEarnings: EarningMilestone[];
  currentEarning: number;
}

export type Page = 'dashboard' | 'inventory' | 'udhari' | 'delivery' | 'earnings';
