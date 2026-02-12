
import { User, UserData, InventoryItem, UdhariRecord, DeliveryOrder, SaleLog, EarningMilestone } from '../types';

const USERS_KEY = 'sd_users';
const DATA_PREFIX = 'sd_data_';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const storageService = {
  // --- Auth ---
  getUsers: (): User[] => JSON.parse(localStorage.getItem(USERS_KEY) || '[]'),
  
  saveUser: (user: User) => {
    const users = storageService.getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  },

  authenticate: async (username: string, password: string): Promise<User | null> => {
    await delay(500); // Simulate network
    const users = storageService.getUsers();
    // In a real app, passwords would be hashed. For this "secure demo", we'll check against a simple storage.
    // We'll store passwords as sd_pass_{username}
    const storedPass = localStorage.getItem(`sd_pass_${username}`);
    if (storedPass === password) {
      return users.find(u => u.username === username) || null;
    }
    return null;
  },

  register: async (username: string, password: string, shopName: string): Promise<User> => {
    await delay(800);
    const users = storageService.getUsers();
    if (users.find(u => u.username === username)) {
      throw new Error("Username already exists");
    }
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      username,
      shopName
    };
    storageService.saveUser(newUser);
    localStorage.setItem(`sd_pass_${username}`, password);
    
    // Initialize empty data
    const initialData: UserData = {
      items: [],
      udhari: [],
      orders: [],
      sales: [],
      savedEarnings: [],
      currentEarning: 0
    };
    localStorage.setItem(`${DATA_PREFIX}${newUser.id}`, JSON.stringify(initialData));
    
    return newUser;
  },

  // --- Data ---
  getUserData: async (userId: string): Promise<UserData> => {
    await delay(300);
    const data = localStorage.getItem(`${DATA_PREFIX}${userId}`);
    return data ? JSON.parse(data) : {
      items: [],
      udhari: [],
      orders: [],
      sales: [],
      savedEarnings: [],
      currentEarning: 0
    };
  },

  saveUserData: async (userId: string, data: UserData): Promise<void> => {
    localStorage.setItem(`${DATA_PREFIX}${userId}`, JSON.stringify(data));
  }
};
