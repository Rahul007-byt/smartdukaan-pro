
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  BookOpen, 
  Truck, 
  History, 
  LogOut, 
  Globe, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  AlertCircle, 
  IndianRupee,
  Search,
  Download,
  ExternalLink,
  Smartphone,
  Menu,
  X
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Language, User, UserData, Page, InventoryItem, UdhariRecord, DeliveryOrder, SaleLog, EarningMilestone } from './types';
import { translations } from './translations';
import { storageService } from './services/storageService';

// --- Helper Components ---

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-100 p-5 ${className}`}>
    {children}
  </div>
);

const Button: React.FC<{ 
  children: React.ReactNode; 
  onClick?: () => void; 
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}> = ({ children, onClick, variant = 'primary', className = "", type = "button", disabled = false }) => {
  const baseStyles = "px-4 py-2 rounded-lg font-medium transition-all active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:active:scale-100";
  const variants = {
    primary: "bg-teal-600 text-white hover:bg-teal-700",
    secondary: "bg-blue-600 text-white hover:bg-blue-700",
    danger: "bg-rose-500 text-white hover:bg-rose-600",
    success: "bg-emerald-500 text-white hover:bg-emerald-600",
    outline: "border border-slate-200 text-slate-600 hover:bg-slate-50"
  };
  return (
    <button type={type} onClick={onClick} className={`${baseStyles} ${variants[variant]} ${className}`} disabled={disabled}>
      {children}
    </button>
  );
};

const Input: React.FC<{
  label?: string;
  type?: string;
  value: string | number;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
  isTextArea?: boolean;
}> = ({ label, type = "text", value, onChange, placeholder, required, options, isTextArea }) => (
  <div className="flex flex-col gap-1 w-full">
    {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
    {isTextArea ? (
      <textarea
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none min-h-[80px]"
      />
    ) : options ? (
      <select
        value={value}
        onChange={onChange}
        required={required}
        className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none bg-white"
      >
        {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
      </select>
    ) : (
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none"
      />
    )}
  </div>
);

// --- Main App Component ---

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activePage, setActivePage] = useState<Page>('dashboard');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const t = useMemo(() => translations[lang], [lang]);

  // Auth & Init
  useEffect(() => {
    const savedUser = localStorage.getItem('sd_current_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      fetchUserData(parsedUser.id);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async (userId: string) => {
    setLoading(true);
    const data = await storageService.getUserData(userId);
    setUserData(data);
    setLoading(false);
  };

  const updateData = async (newData: UserData) => {
    if (!user) return;
    setUserData(newData);
    await storageService.saveUserData(user.id, newData);
  };

  const handleLogout = () => {
    localStorage.removeItem('sd_current_user');
    setUser(null);
    setUserData(null);
  };

  if (!user) {
    return <AuthScreen lang={lang} setLang={setLang} onLogin={(u) => {
      setUser(u);
      localStorage.setItem('sd_current_user', JSON.stringify(u));
      fetchUserData(u.id);
    }} t={t} />;
  }

  if (loading || !userData) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium">Loading SmartDukaan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0">
        <div className="p-6 border-b border-slate-50 flex flex-col gap-1">
          <h1 className="logo-font text-2xl font-bold text-teal-600">SmartDukaan</h1>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{user.shopName}</p>
        </div>
        
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <NavItem active={activePage === 'dashboard'} onClick={() => setActivePage('dashboard')} icon={<LayoutDashboard size={20} />} label={t.dashboard} />
          <NavItem active={activePage === 'inventory'} onClick={() => setActivePage('inventory')} icon={<Package size={20} />} label={t.inventory} />
          <NavItem active={activePage === 'udhari'} onClick={() => setActivePage('udhari')} icon={<BookOpen size={20} />} label={t.udhari} />
          <NavItem active={activePage === 'delivery'} onClick={() => setActivePage('delivery')} icon={<Truck size={20} />} label={t.delivery} />
          <NavItem active={activePage === 'earnings'} onClick={() => setActivePage('earnings')} icon={<History size={20} />} label={t.earnings} />
        </nav>

        <div className="p-4 border-t border-slate-100 flex flex-col gap-2">
          <button 
            onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            <Globe size={20} />
            <span className="font-medium">{lang === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors w-full text-left"
          >
            <LogOut size={20} />
            <span className="font-medium">{t.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 sticky top-0 z-50">
        <h1 className="logo-font text-xl font-bold text-teal-600">SmartDukaan</h1>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 bg-white z-40 flex flex-col p-6 pt-20">
          <nav className="flex flex-col gap-4">
            <NavItem active={activePage === 'dashboard'} onClick={() => { setActivePage('dashboard'); setIsMobileMenuOpen(false); }} icon={<LayoutDashboard size={20} />} label={t.dashboard} />
            <NavItem active={activePage === 'inventory'} onClick={() => { setActivePage('inventory'); setIsMobileMenuOpen(false); }} icon={<Package size={20} />} label={t.inventory} />
            <NavItem active={activePage === 'udhari'} onClick={() => { setActivePage('udhari'); setIsMobileMenuOpen(false); }} icon={<BookOpen size={20} />} label={t.udhari} />
            <NavItem active={activePage === 'delivery'} onClick={() => { setActivePage('delivery'); setIsMobileMenuOpen(false); }} icon={<Truck size={20} />} label={t.delivery} />
            <NavItem active={activePage === 'earnings'} onClick={() => { setActivePage('earnings'); setIsMobileMenuOpen(false); }} icon={<History size={20} />} label={t.earnings} />
            <hr className="my-2" />
            <button onClick={() => {setLang(lang === 'en' ? 'hi' : 'en'); setIsMobileMenuOpen(false);}} className="flex items-center gap-3 p-3 text-slate-600"><Globe size={20} /> {lang === 'en' ? 'हिन्दी' : 'English'}</button>
            <button onClick={handleLogout} className="flex items-center gap-3 p-3 text-rose-500"><LogOut size={20} /> {t.logout}</button>
          </nav>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-800">{t[activePage]}</h2>
            <p className="text-slate-500 mt-1">{t.welcome}, <span className="text-teal-600 font-semibold">{user.username}</span></p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => exportData(userData, user.username)}>
              <Download size={18} /> <span className="hidden sm:inline">{t.exportData}</span>
            </Button>
          </div>
        </header>

        {activePage === 'dashboard' && <DashboardPage data={userData} t={t} setActivePage={setActivePage} />}
        {activePage === 'inventory' && <InventoryPage data={userData} onUpdate={updateData} t={t} />}
        {activePage === 'udhari' && <UdhariPage data={userData} onUpdate={updateData} t={t} />}
        {activePage === 'delivery' && <DeliveryPage data={userData} onUpdate={updateData} t={t} />}
        {activePage === 'earnings' && <EarningsPage data={userData} onUpdate={updateData} t={t} />}
      </main>
    </div>
  );
}

// --- Navigation Item ---
const NavItem: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? "bg-teal-50 text-teal-700 shadow-sm" 
        : "text-slate-600 hover:bg-slate-50"
    }`}
  >
    <span className={active ? "text-teal-600" : "text-slate-400"}>{icon}</span>
    <span className="font-semibold">{label}</span>
  </button>
);

// --- Auth Screen Component ---
const AuthScreen: React.FC<{ lang: Language; setLang: (l: Language) => void; onLogin: (u: User) => void; t: any }> = ({ lang, setLang, onLogin, t }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [error, setError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAuthLoading(true);
    try {
      if (isLogin) {
        const u = await storageService.authenticate(username, password);
        if (u) onLogin(u);
        else setError('Invalid credentials');
      } else {
        const u = await storageService.register(username, password, shopName);
        onLogin(u);
      }
    } catch (err: any) {
      setError(err.message || 'Error occurred');
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
      <div className="mb-8 text-center">
        <h1 className="logo-font text-5xl font-bold text-teal-600 mb-2">SmartDukaan</h1>
        <p className="text-slate-500 font-medium">{t.tagline}</p>
      </div>

      <Card className="w-full max-w-md p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800">{isLogin ? t.login : t.signup}</h2>
          <button onClick={() => setLang(lang === 'en' ? 'hi' : 'en')} className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg transition-colors">
            <Globe size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Input label={t.username} value={username} onChange={e => setUsername(e.target.value)} required placeholder="Enter username" />
          <Input label={t.password} type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="••••••••" />
          {!isLogin && <Input label={t.shopName} value={shopName} onChange={e => setShopName(e.target.value)} required placeholder="Your store name" />}
          
          {error && <div className="p-3 bg-rose-50 text-rose-500 rounded-lg text-sm font-medium border border-rose-100">{error}</div>}

          <Button type="submit" disabled={authLoading}>
            {authLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : (isLogin ? t.login : t.signup)}
          </Button>

          <button 
            type="button" 
            onClick={() => { setIsLogin(!isLogin); setError(''); }}
            className="text-teal-600 text-sm font-medium hover:underline text-center mt-2"
          >
            {isLogin ? t.signupPrompt : t.loginPrompt}
          </button>
        </form>
      </Card>
      
      <div className="mt-8 text-slate-400 text-xs text-center flex flex-col gap-1">
        <p>Demo Credentials: <b>shopkeeper</b> / <b>password123</b></p>
        <p>Secure isolated storage per user • Local-first architecture</p>
      </div>
    </div>
  );
};

// --- Page Components ---

const DashboardPage: React.FC<{ data: UserData; t: any; setActivePage: (p: Page) => void }> = ({ data, t, setActivePage }) => {
  const stats = useMemo(() => {
    const lowStockCount = data.items.filter(i => i.qty <= i.lowStockThreshold).length;
    const totalUdhari = data.udhari.filter(u => !u.isPaid).reduce((acc, u) => acc + u.amount, 0);
    const pendingDeliveries = data.orders.filter(o => o.status === 'pending').length;
    return { lowStockCount, totalUdhari, pendingDeliveries };
  }, [data]);

  // Chart Data: Recent 7 days of sales
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const daySales = data.sales
        .filter(s => s.date === date)
        .reduce((sum, s) => sum + s.totalAmount, 0);
      return { 
        name: new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
        amount: daySales 
      };
    });
  }, [data]);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Package className="text-blue-500" />} label={t.totalItems} value={data.items.length.toString()} color="blue" />
        <StatCard icon={<AlertCircle className="text-rose-500" />} label={t.lowStock} value={stats.lowStockCount.toString()} subtitle={t.lowStockSubtitle} color="rose" />
        <StatCard icon={<IndianRupee className="text-orange-500" />} label={t.totalUdhari} value={`₹${stats.totalUdhari.toLocaleString()}`} color="orange" />
        <StatCard icon={<Truck className="text-emerald-500" />} label={t.pendingDeliveries} value={stats.pendingDeliveries.toString()} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800">Sales Trend (Last 7 Days)</h3>
            <div className="text-sm font-medium text-slate-500">Growth: +12%</div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}} 
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#0d9488' : '#38bdf8'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-bold text-slate-800 mb-6">{t.quickActions}</h3>
          <div className="flex flex-col gap-3">
            <ActionItem onClick={() => setActivePage('inventory')} icon={<Plus className="text-blue-600" />} label={t.addNewItem} color="blue" />
            <ActionItem onClick={() => setActivePage('udhari')} icon={<BookOpen className="text-rose-600" />} label={t.recordUdhari} color="rose" />
            <ActionItem onClick={() => setActivePage('delivery')} icon={<Truck className="text-emerald-600" />} label={t.newDelivery} color="emerald" />
          </div>
        </Card>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string; subtitle?: string; color: string }> = ({ icon, label, value, subtitle, color }) => (
  <Card className="flex items-start gap-4 hover:border-slate-300 transition-colors cursor-default">
    <div className={`p-3 rounded-xl bg-${color}-50`}>
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-slate-500 text-sm font-medium">{label}</span>
      <span className="text-2xl font-bold text-slate-800">{value}</span>
      {subtitle && <span className="text-xs text-rose-400 font-medium mt-1">{subtitle}</span>}
    </div>
  </Card>
);

const ActionItem: React.FC<{ onClick: () => void; icon: React.ReactNode; label: string; color: string }> = ({ onClick, icon, label, color }) => (
  <button 
    onClick={onClick}
    className="group flex items-center gap-4 p-4 rounded-xl border border-slate-100 hover:border-teal-200 hover:bg-teal-50/30 transition-all text-left"
  >
    <div className={`p-2 rounded-lg bg-${color}-50 group-hover:scale-110 transition-transform`}>
      {icon}
    </div>
    <span className="font-semibold text-slate-700 group-hover:text-teal-700">{label}</span>
  </button>
);

// --- Inventory Page ---
const InventoryPage: React.FC<{ data: UserData; onUpdate: (d: UserData) => void; t: any }> = ({ data, onUpdate, t }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [sellingItem, setSellingItem] = useState<InventoryItem | null>(null);

  // Form State
  const [itemName, setItemName] = useState('');
  const [itemCat, setItemCat] = useState('ration');
  const [itemQty, setItemQty] = useState(0);
  const [itemUnit, setItemUnit] = useState('pcs');
  const [itemPrice, setItemPrice] = useState(0);
  const [itemThreshold, setItemThreshold] = useState(2);

  const [sellQty, setSellQty] = useState(1);

  const filteredItems = data.items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()) || i.category.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = (item?: InventoryItem) => {
    if (item) {
      setEditingItem(item);
      setItemName(item.name);
      setItemCat(item.category);
      setItemQty(item.qty);
      setItemUnit(item.unit);
      setItemPrice(item.pricePerUnit);
      setItemThreshold(item.lowStockThreshold);
    } else {
      setEditingItem(null);
      setItemName('');
      setItemCat('ration');
      setItemQty(0);
      setItemUnit('pcs');
      setItemPrice(0);
      setItemThreshold(2);
    }
    setShowModal(true);
  };

  const handleSaveItem = () => {
    if (!itemName || itemQty < 0 || itemPrice < 0) {
      alert("Invalid input data");
      return;
    }
    const newItem: InventoryItem = {
      id: editingItem?.id || Math.random().toString(36).substr(2, 9),
      name: itemName,
      category: itemCat as any,
      qty: itemQty,
      unit: itemUnit,
      pricePerUnit: itemPrice,
      lowStockThreshold: itemThreshold
    };

    const newItems = editingItem 
      ? data.items.map(i => i.id === editingItem.id ? newItem : i)
      : [...data.items, newItem];

    onUpdate({ ...data, items: newItems });
    setShowModal(false);
  };

  const handleDeleteItem = (id: string) => {
    if (confirm(t.confirmDelete)) {
      onUpdate({ ...data, items: data.items.filter(i => i.id !== id) });
    }
  };

  const handleSell = () => {
    if (!sellingItem) return;
    if (sellQty <= 0) {
      alert("Invalid quantity");
      return;
    }

    const updatedQty = sellingItem.qty - sellQty;
    const saleAmount = sellQty * sellingItem.pricePerUnit;

    const newItems = data.items.map(i => i.id === sellingItem.id ? { ...i, qty: Math.max(0, updatedQty) } : i);
    const newSale: SaleLog = {
      id: Math.random().toString(36).substr(2, 9),
      itemId: sellingItem.id,
      itemName: sellingItem.name,
      qty: sellQty,
      unit: sellingItem.unit,
      totalAmount: saleAmount,
      pricePerUnit: sellingItem.pricePerUnit,
      date: new Date().toISOString().split('T')[0]
    };

    onUpdate({
      ...data,
      items: newItems,
      sales: [...data.sales, newSale],
      currentEarning: data.currentEarning + saleAmount
    });

    setShowSellModal(false);
    setSellQty(1);
    setSellingItem(null);
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-4 items-center px-4 py-2 bg-white rounded-xl border border-slate-200">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Total Earning</div>
          <div className="text-xl font-bold text-teal-600">₹{data.currentEarning.toLocaleString()}</div>
        </div>
        <Button onClick={() => handleOpenModal()} className="md:w-auto w-full">
          <Plus size={20} /> {t.addNewItem}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map(item => (
          <Card key={item.id} className={`group hover:shadow-md transition-all ${item.qty <= item.lowStockThreshold ? 'border-rose-200 bg-rose-50/30' : ''}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs font-bold text-teal-600 uppercase bg-teal-50 px-2 py-1 rounded-md mb-2 inline-block">
                  {item.category}
                </span>
                <h4 className="text-lg font-bold text-slate-800 line-clamp-1">{item.name}</h4>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(item)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Edit3 size={16} /></button>
                <button onClick={() => handleDeleteItem(item.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 size={16} /></button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-slate-700">{item.qty} <span className="text-sm font-normal text-slate-400">{t.units[item.unit as keyof typeof t.units] || item.unit}</span></span>
                <span className="text-xs text-slate-400 font-medium">₹{item.pricePerUnit}/{t.units[item.unit as keyof typeof t.units] || item.unit}</span>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400 uppercase font-bold tracking-tighter">Value</div>
                <div className="text-lg font-bold text-slate-700">₹{(item.qty * item.pricePerUnit).toLocaleString()}</div>
              </div>
            </div>

            <Button 
              variant="outline" 
              className="w-full group-hover:bg-teal-600 group-hover:text-white group-hover:border-teal-600"
              onClick={() => { setSellingItem(item); setShowSellModal(true); }}
            >
              {t.sell}
            </Button>
            
            {item.qty <= item.lowStockThreshold && (
              <div className="mt-3 flex items-center gap-2 text-rose-500 text-xs font-bold uppercase tracking-wider">
                <AlertCircle size={14} /> Low Stock
              </div>
            )}
          </Card>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-20 text-center flex flex-col items-center gap-4 text-slate-400">
            <Package size={48} />
            <p className="font-medium">{t.noItems}</p>
          </div>
        )}
      </div>

      {/* Item Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg p-8 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-800">{editingItem ? t.edit : t.addNewItem}</h3>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors"><X size={24} /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="sm:col-span-2">
                <Input label={t.name} value={itemName} onChange={e => setItemName(e.target.value)} required placeholder="Item name..." />
              </div>
              <Input 
                label={t.category} 
                value={itemCat} 
                onChange={e => setItemCat(e.target.value)} 
                options={[
                  {label: 'Ration/Grocery', value: 'ration'},
                  {label: 'Liquid/Milk', value: 'liquid'},
                  {label: 'Snacks/Chips', value: 'snacks'},
                  {label: 'Other', value: 'other'}
                ]} 
              />
              <div className="flex gap-2">
                <Input label={t.quantity} type="number" value={itemQty} onChange={e => setItemQty(Number(e.target.value))} />
                <Input label="Unit" value={itemUnit} onChange={e => setItemUnit(e.target.value)} options={[
                  {label: 'Pcs', value: 'pcs'},
                  {label: 'Kg', value: 'kg'},
                  {label: 'Liter', value: 'liter'},
                  {label: 'Packet', value: 'packet'}
                ]} />
              </div>
              <Input label={t.price + " (₹)"} type="number" value={itemPrice} onChange={e => setItemPrice(Number(e.target.value))} />
              <Input label={t.lowStockLabel} type="number" value={itemThreshold} onChange={e => setItemThreshold(Number(e.target.value))} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleSaveItem}>{t.save}</Button>
            </div>
          </Card>
        </div>
      )}

      {/* Sell Modal */}
      {showSellModal && sellingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <Card className="w-full max-w-md p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-2">{t.sell} {sellingItem.name}</h3>
            <p className="text-slate-500 mb-6 text-sm">Stock: {sellingItem.qty} {sellingItem.unit}</p>
            <div className="mb-6">
              <Input label={t.quantity} type="number" value={sellQty} onChange={e => setSellQty(Number(e.target.value))} />
              <div className="mt-4 p-4 bg-teal-50 rounded-xl flex justify-between items-center">
                <span className="font-bold text-teal-700">Total Price:</span>
                <span className="text-2xl font-bold text-teal-700">₹{(sellQty * sellingItem.pricePerUnit).toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowSellModal(false)}>Cancel</Button>
              <Button variant="success" className="flex-1" onClick={handleSell}>Confirm Sale</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// --- Udhari (Credit) Page ---
const UdhariPage: React.FC<{ data: UserData; onUpdate: (d: UserData) => void; t: any }> = ({ data, onUpdate, t }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingUdh, setEditingUdh] = useState<UdhariRecord | null>(null);

  // Form
  const [cName, setCName] = useState('');
  const [phone, setPhone] = useState('');
  const [desc, setDesc] = useState('');
  const [amt, setAmt] = useState(0);
  const [due, setDue] = useState('');

  const filtered = data.udhari.filter(u => u.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || u.description.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleOpenModal = (rec?: UdhariRecord) => {
    if (rec) {
      setEditingUdh(rec);
      setCName(rec.customerName);
      setPhone(rec.phone);
      setDesc(rec.description);
      setAmt(rec.amount);
      setDue(rec.dueDate || '');
    } else {
      setEditingUdh(null);
      setCName('');
      setPhone('');
      setDesc('');
      setAmt(0);
      setDue('');
    }
    setShowModal(true);
  };

  const handleSave = () => {
    if (!cName || amt <= 0) return;
    const newRec: UdhariRecord = {
      id: editingUdh?.id || Math.random().toString(36).substr(2, 9),
      customerName: cName,
      phone: phone,
      description: desc,
      amount: amt,
      isPaid: editingUdh ? editingUdh.isPaid : false,
      dueDate: due || null,
      createdAt: editingUdh ? editingUdh.createdAt : new Date().toISOString()
    };
    const newList = editingUdh ? data.udhari.map(u => u.id === editingUdh.id ? newRec : u) : [...data.udhari, newRec];
    onUpdate({ ...data, udhari: newList });
    setShowModal(false);
  };

  const togglePaid = (id: string) => {
    onUpdate({ ...data, udhari: data.udhari.map(u => u.id === id ? { ...u, isPaid: !u.isPaid } : u) });
  };

  const deleteUdh = (id: string) => {
    if (confirm(t.confirmDelete)) {
      onUpdate({ ...data, udhari: data.udhari.filter(u => u.id !== id) });
    }
  };

  const sendReminder = (u: UdhariRecord) => {
    const msg = `Namaste ${u.customerName}, your shop bill of ₹${u.amount} is pending. Please clear it at your convenience. Thank you!`;
    window.open(`https://wa.me/91${u.phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
       <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => handleOpenModal()} className="md:w-auto w-full">
          <Plus size={20} /> {t.recordUdhari}
        </Button>
      </div>

      <div className="space-y-4">
        {filtered.map(u => (
          <Card key={u.id} className={`flex flex-col md:flex-row md:items-center justify-between gap-4 ${u.isPaid ? 'opacity-60 grayscale bg-slate-50' : ''}`}>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <h4 className="text-lg font-bold text-slate-800">{u.customerName}</h4>
                {u.isPaid ? (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase rounded-full">{t.paid}</span>
                ) : (
                  <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-bold uppercase rounded-full">{t.pending}</span>
                )}
              </div>
              <p className="text-slate-500 text-sm">{u.description}</p>
              <div className="flex flex-wrap gap-4 mt-2">
                {u.phone && <div className="flex items-center gap-1 text-xs text-slate-400"><Smartphone size={12} /> {u.phone}</div>}
                {u.dueDate && <div className={`flex items-center gap-1 text-xs font-medium ${new Date(u.dueDate) < new Date() && !u.isPaid ? 'text-rose-500' : 'text-slate-400'}`}>
                  {t.dueDate}: {new Date(u.dueDate).toLocaleDateString()}
                </div>}
              </div>
            </div>
            <div className="flex flex-col md:items-end gap-2 min-w-[120px]">
              <div className="text-xl font-bold text-slate-800">₹{u.amount.toLocaleString()}</div>
              <div className="flex gap-2">
                {!u.isPaid && u.phone && <Button onClick={() => sendReminder(u)} variant="success" className="p-2 px-3 bg-green-500 hover:bg-green-600"><Smartphone size={16} /></Button>}
                <Button onClick={() => togglePaid(u.id)} variant="outline" className="p-2 px-3">
                  {u.isPaid ? 'Mark Unpaid' : t.markDelivered}
                </Button>
                <button onClick={() => deleteUdh(u.id)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"><Trash2 size={20} /></button>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <div className="py-20 text-center text-slate-400">{t.noItems}</div>}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">{t.recordUdhari}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <Input label={t.customerName} value={cName} onChange={e => setCName(e.target.value)} required />
              <Input label={t.phone} value={phone} onChange={e => setPhone(e.target.value)} placeholder="10 digit number" />
              <div className="sm:col-span-2">
                <Input label={t.description} value={desc} onChange={e => setDesc(e.target.value)} placeholder="What items were bought?" />
              </div>
              <Input label={t.amount + " (₹)"} type="number" value={amt} onChange={e => setAmt(Number(e.target.value))} />
              <Input label={t.dueDate} type="date" value={due} onChange={e => setDue(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleSave}>{t.save}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// --- Delivery Page ---
const DeliveryPage: React.FC<{ data: UserData; onUpdate: (d: UserData) => void; t: any }> = ({ data, onUpdate, t }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [cName, setCName] = useState('');
  const [addr, setAddr] = useState('');
  const [phone, setPhone] = useState('');
  const [items, setItems] = useState('');
  const [amt, setAmt] = useState(0);

  const filtered = data.orders.filter(o => o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || o.address.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleSave = () => {
    if (!cName || !addr || amt <= 0) return;
    const newOrd: DeliveryOrder = {
      id: Math.random().toString(36).substr(2, 9),
      customerName: cName,
      address: addr,
      phone: phone,
      items: items,
      amount: amt,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    onUpdate({ ...data, orders: [...data.orders, newOrd] });
    setShowModal(false);
    setCName(''); setAddr(''); setPhone(''); setItems(''); setAmt(0);
  };

  const updateStatus = (id: string, status: any) => {
    onUpdate({ ...data, orders: data.orders.map(o => o.id === id ? { ...o, status } : o) });
  };

  const deleteOrder = (id: string) => {
    if (confirm(t.confirmDelete)) {
      onUpdate({ ...data, orders: data.orders.filter(o => o.id !== id) });
    }
  };

  return (
    <div className="animate-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-500 outline-none transition-all"
            placeholder={t.searchPlaceholder}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={() => setShowModal(true)} className="md:w-auto w-full">
          <Plus size={20} /> {t.newDelivery}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map(o => (
          <Card key={o.id} className="flex flex-col gap-4 border-l-4 border-l-emerald-500">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-lg font-bold text-slate-800">{o.customerName}</h4>
                <p className="text-slate-500 text-sm mt-1 flex items-center gap-1 font-medium"><Truck size={14} /> {o.address}</p>
                {o.phone && <p className="text-slate-400 text-xs mt-1">{o.phone}</p>}
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${o.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                  {o.status}
                </span>
                <div className="text-lg font-bold text-slate-800 mt-2">₹{o.amount.toLocaleString()}</div>
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-600">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-400 block mb-1">Items</span>
              {o.items}
            </div>
            <div className="flex gap-2">
              {o.status === 'pending' && <Button onClick={() => updateStatus(o.id, 'delivered')} className="flex-1" variant="success">{t.markDelivered}</Button>}
              <Button onClick={() => deleteOrder(o.id)} variant="outline" className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 border-slate-100"><Trash2 size={18} /></Button>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <div className="col-span-full py-20 text-center text-slate-400">{t.noItems}</div>}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <Card className="w-full max-w-lg p-8 animate-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold text-slate-800 mb-6">{t.newDelivery}</h3>
            <div className="flex flex-col gap-4 mb-6">
              <Input label={t.customerName} value={cName} onChange={e => setCName(e.target.value)} required />
              <Input label={t.address} value={addr} onChange={e => setAddr(e.target.value)} required />
              <Input label={t.phone} value={phone} onChange={e => setPhone(e.target.value)} />
              <Input label={t.products} value={items} onChange={e => setItems(e.target.value)} isTextArea />
              <Input label={t.amount + " (₹)"} type="number" value={amt} onChange={e => setAmt(Number(e.target.value))} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
              <Button className="flex-1" onClick={handleSave}>{t.save}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// --- Earnings Page ---
const EarningsPage: React.FC<{ data: UserData; onUpdate: (d: UserData) => void; t: any }> = ({ data, onUpdate, t }) => {
  const handleSaveMilestone = () => {
    if (data.currentEarning <= 0) return;
    if (confirm(t.confirmSave)) {
      const newMilestone: EarningMilestone = {
        id: Math.random().toString(36).substr(2, 9),
        amount: data.currentEarning,
        date: new Date().toLocaleString()
      };
      onUpdate({
        ...data,
        savedEarnings: [newMilestone, ...data.savedEarnings],
        currentEarning: 0
      });
    }
  };

  const handleReset = () => {
    if (confirm(t.confirmReset)) {
      onUpdate({ ...data, currentEarning: 0 });
    }
  };

  return (
    <div className="flex flex-col gap-8 animate-in slide-in-from-bottom-4 duration-500">
      <Card className="bg-gradient-to-br from-teal-600 to-emerald-600 text-white p-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div>
            <h3 className="text-teal-100 font-bold uppercase tracking-wider text-sm mb-2">Current Earning Milestone</h3>
            <div className="text-5xl font-black">₹{data.currentEarning.toLocaleString()}</div>
          </div>
          <div className="flex gap-4">
            <Button onClick={handleReset} variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20 px-8 py-4 text-lg">
              {t.reset}
            </Button>
            <Button onClick={handleSaveMilestone} className="bg-white text-teal-600 hover:bg-teal-50 px-8 py-4 text-lg">
              {t.save}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <CheckCircle className="text-teal-500" size={24} /> {t.savedMilestones}
          </h3>
          <div className="space-y-3">
            {data.savedEarnings.map(m => (
              <Card key={m.id} className="flex justify-between items-center hover:shadow-md transition-all">
                <div>
                  <div className="font-bold text-slate-700 text-lg">₹{m.amount.toLocaleString()}</div>
                  <div className="text-xs text-slate-400 font-medium">{m.date}</div>
                </div>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Download size={20} />
                </div>
              </Card>
            ))}
            {data.savedEarnings.length === 0 && <p className="text-center py-10 text-slate-400 italic">No milestones saved yet</p>}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <History className="text-blue-500" size={24} /> {t.recentSales}
          </h3>
          <div className="space-y-3">
            {data.sales.slice().reverse().slice(0, 10).map(s => (
              <Card key={s.id} className="flex justify-between items-center bg-white border border-slate-100">
                <div className="flex flex-col">
                  <span className="font-bold text-slate-800">{s.itemName}</span>
                  <span className="text-xs text-slate-400">{s.qty} {t.units[s.unit as keyof typeof t.units] || s.unit} • {s.date}</span>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-600">+ ₹{s.totalAmount.toLocaleString()}</div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">₹{s.pricePerUnit}/unit</div>
                </div>
              </Card>
            ))}
            {data.sales.length === 0 && <p className="text-center py-10 text-slate-400 italic">No sales recorded yet</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Utilities ---
const exportData = (data: UserData, username: string) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SmartDukaan_${username}_Backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};
