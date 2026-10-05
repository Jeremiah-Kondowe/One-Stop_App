import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Store, ShieldCheck, Wallet, ArrowRight, 
  UserCheck, Search, Plus, CheckCircle2, LogOut, Package, 
  MapPin, AlertCircle, X, Trash2, CreditCard, Clock, Truck, 
  ChefHat, CheckCircle, RefreshCw, BarChart3, Star, ArrowDownLeft,
  ArrowUpRight, ShieldAlert, Building, Power, Check
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('CUSTOMER');
  
  // Navigation Tabs: 'market' | 'orders' | 'admin' | 'my_stores'
  const [activeTab, setActiveTab] = useState('market');

  // Auth State
  const [authData, setAuthData] = useState({ username: '', email: '', phone_number: '', password: '' });
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Marketplace State
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [selectedStoreFilter, setSelectedStoreFilter] = useState('ALL');
  const [favoriteStoreIds, setFavoriteStoreIds] = useState([]);
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingMarket, setLoadingMarket] = useState(false);

  // Shopping Cart State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState('Africa 5, Room 15');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);

  // Order State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Admin Analytics State
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Seller: Create Store Modal
  const [showCreateStoreModal, setShowCreateStoreModal] = useState(false);
  const [newStore, setNewStore] = useState({ name: '', category: 'General', description: '', location: 'UNZA Campus' });
  const [storeMsg, setStoreMsg] = useState(null);

  // Seller: Add Product Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', stock: 10, description: '', image_url: '', store_id: '' });
  const [addMsg, setAddMsg] = useState(null);

  // Digital Wallet Modal State
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletAmount, setWalletAmount] = useState('');
  const [walletAction, setWalletAction] = useState('DEPOSIT');
  const [walletMsg, setWalletMsg] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);

  const fetchMarketData = async () => {
    setLoadingMarket(true);
    try {
      const [resProd, resStores] = await Promise.all([
        fetch('http://127.0.0.1:8000/api/products/'),
        fetch('http://127.0.0.1:8000/api/stores/')
      ]);
      const dataProd = await resProd.json();
      const dataStores = await resStores.json();
      setProducts(dataProd);
      setStores(dataStores);
      if (dataStores.length > 0 && !newProduct.store_id) {
        setNewProduct(prev => ({ ...prev, store_id: dataStores[0].id }));
      }
    } catch (err) {
      console.error("Failed to load catalog:", err);
    } finally {
      setLoadingMarket(false);
    }
  };

  const fetchOrders = async () => {
    if (!user) return;
    setLoadingOrders(true);
    try {
      const url = user.role === 'STORE_OWNER'
        ? `http://127.0.0.1:8000/api/orders/vendor-orders/?vendor_id=${user.id}`
        : `http://127.0.0.1:8000/api/orders/my-orders/?user_id=${user.id}`;

      const res = await fetch(url);
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/admin/analytics/');
      const data = await res.json();
      setAnalytics(data);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchMarketData();
  }, []);

  useEffect(() => {
    if (user) {
      if (activeTab === 'orders') fetchOrders();
      if (activeTab === 'admin' && user.role === 'ADMIN') fetchAnalytics();
    }
  }, [user, activeTab]);

  const handleLogout = () => {
    setUser(null);
    setCart([]);
    setIsCartOpen(false);
    setOrderSuccess(null);
    setActiveTab('market');
    setShowWalletModal(false);
  };

  // Toggle Favorite Store
  const toggleFavoriteStore = (storeId) => {
    setFavoriteStoreIds(prev => 
      prev.includes(storeId) ? prev.filter(id => id !== storeId) : [...prev, storeId]
    );
  };

  // Cart Functions
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateCartQty = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + (parseFloat(item.price) * item.quantity), 0);
  const deliveryFee = cart.length > 0 ? 15.00 : 0.00;
  const cartGrandTotal = cartSubtotal + deliveryFee;

  const handleCheckout = async () => {
    if (!user) {
      alert("Please sign in to complete your order!");
      return;
    }
    setIsCheckingOut(true);
    try {
      const payload = {
        user_id: user.id,
        delivery_location: deliveryLocation,
        delivery_fee: deliveryFee.toFixed(2),
        items: cart.map(item => ({ product_id: item.id, quantity: item.quantity }))
      };

      const res = await fetch('http://127.0.0.1:8000/api/orders/checkout/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Checkout failed");
      }

      setUser(prev => ({ ...prev, wallet_balance: data.new_wallet_balance }));
      setOrderSuccess(data);
      setCart([]);
      fetchMarketData();
      if (activeTab === 'orders') fetchOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setIsCheckingOut(false);
    }
  };

  // Wallet Modal Transactions (Deposit / Withdraw)
  const handleWalletSubmit = async (e) => {
    e.preventDefault();
    setWalletLoading(true);
    setWalletMsg(null);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/wallet/transact/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          action: walletAction,
          amount: walletAmount
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Transaction failed");
      setUser(prev => ({ ...prev, wallet_balance: data.new_balance }));
      setWalletMsg({ type: 'success', text: data.message });
      setWalletAmount('');
      setTimeout(() => { setWalletMsg(null); }, 3000);
    } catch (err) {
      setWalletMsg({ type: 'error', text: err.message });
    } finally {
      setWalletLoading(false);
    }
  };

  // Seller: Open Store
  const handleCreateStore = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://127.0.0.1:8000/api/stores/create-store/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newStore,
          owner_id: user.id
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create store");
      setStoreMsg({ type: 'success', text: data.message });
      setTimeout(() => { setShowCreateStoreModal(false); setStoreMsg(null); }, 2000);
    } catch (err) {
      setStoreMsg({ type: 'error', text: err.message });
    }
  };

  // Admin: Approve Store
  const handleApproveStore = async (storeId, action) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/admin/stores/${storeId}/approve/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error("Approval failed");
      fetchAnalytics();
      fetchMarketData();
    } catch (err) {
      alert(err.message);
    }
  };

  // Admin: Toggle Active
  const handleToggleStore = async (storeId) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/admin/stores/${storeId}/toggle-status/`, {
        method: 'PATCH'
      });
      if (!res.ok) throw new Error("Failed to toggle store status");
      fetchAnalytics();
      fetchMarketData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`http://127.0.0.1:8000/api/orders/${orderId}/update-status/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (!res.ok) throw new Error("Failed to update status");
      fetchOrders();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://127.0.0.1:8000/api/products/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProduct,
          store: newProduct.store_id || stores[0]?.id,
          is_available: true
        })
      });
      if (!res.ok) throw new Error("Failed to add product");
      setAddMsg({ type: 'success', text: 'Product published to store catalogue!' });
      setNewProduct({ name: '', price: '', stock: 10, description: '', image_url: '', store_id: stores[0]?.id || '' });
      fetchMarketData();
      setTimeout(() => { setShowAddModal(false); setAddMsg(null); }, 1500);
    } catch (err) {
      setAddMsg({ type: 'error', text: err.message });
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    const endpoint = isLogin 
      ? 'http://127.0.0.1:8000/api/auth/login/' 
      : 'http://127.0.0.1:8000/api/auth/register/';

    const payload = isLogin
      ? { username: authData.username, password: authData.password }
      : { ...authData, role };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.non_field_errors?.[0] || Object.values(data).flat().join(', '));
      }
      setUser(data.user);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Filtered Products considering Search, Selected Store, and Favorites
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.store_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStore = selectedStoreFilter === 'ALL' || String(p.store) === String(selectedStoreFilter);
    const matchesFavorites = !showOnlyFavorites || favoriteStoreIds.includes(p.store);
    return matchesSearch && matchesStore && matchesFavorites;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-3 h-3" /> PENDING</span>;
      case 'PREPARING':
        return <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><ChefHat className="w-3 h-3" /> PREPARING</span>;
      case 'DISPATCHED':
      case 'READY_FOR_PICKUP':
        return <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><Truck className="w-3 h-3" /> DISPATCHED</span>;
      case 'DELIVERED':
        return <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1"><CheckCircle className="w-3 h-3" /> DELIVERED</span>;
      default:
        return <span className="bg-slate-100 text-slate-800 text-[10px] font-bold px-2 py-0.5 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('market')}>
            <div className="bg-emerald-600 text-white p-2 rounded-xl shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 leading-none">One-Stop</h1>
              <p className="text-[10px] text-emerald-600 font-semibold tracking-wide">Shop in Comfort ~ UNZA</p>
            </div>
          </div>

          {/* Role-Based Nav Tabs */}
          {user && (
            <div className="flex items-center bg-slate-100 p-1 rounded-xl gap-1">
              <button
                onClick={() => setActiveTab('market')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                  activeTab === 'market' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Marketplace
              </button>
              
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                  activeTab === 'orders' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                {user.role === 'STORE_OWNER' ? 'Order Fulfillment' : 'My Orders'}
              </button>

              {/* STRICT RBAC: ONLY ADMIN SEES THIS TAB */}
              {user.role === 'ADMIN' && (
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 ${
                    activeTab === 'admin' ? 'bg-purple-600 text-white shadow-sm' : 'text-purple-700 hover:bg-purple-50'
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Admin Governance
                </button>
              )}
            </div>
          )}

          {/* User Status & Interactive Wallet Button */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <div className="flex items-center gap-2 bg-slate-100 py-1 px-3 rounded-full text-xs">
                  <div className="flex items-center gap-1 font-medium text-slate-700">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{user.username}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                      user.role === 'ADMIN' ? 'bg-purple-200 text-purple-800' :
                      user.role === 'STORE_OWNER' ? 'bg-blue-200 text-blue-800' : 'bg-emerald-200 text-emerald-800'
                    }`}>
                      {user.role}
                    </span>
                  </div>

                  {/* Interactive Digital Wallet Badge */}
                  <button 
                    onClick={() => setShowWalletModal(true)}
                    className="flex items-center gap-1 text-emerald-700 font-bold border-l pl-2 border-slate-300 hover:text-emerald-800 transition"
                    title="Click to Deposit / Withdraw Funds"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    <span>ZMW {user.wallet_balance || "500.00"}</span>
                  </button>

                  <button 
                    onClick={handleLogout}
                    className="text-slate-400 hover:text-rose-600 ml-1 transition"
                    title="Logout"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition"
                  title="View Cart"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {cart.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-emerald-600 text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow">
                      {cart.reduce((sum, item) => sum + item.quantity, 0)}
                    </span>
                  )}
                </button>
              </>
            ) : (
              <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                One-Stop~E-commerce
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        
        {!user ? (
          /* ================= LANDING / LOGIN ================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                <ShieldCheck className="w-4 h-4" /> Multi-Vendor Campus Commerce & Digital Wallet
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Campus shopping, <br />
                <span className="text-emerald-600">delivered to your hostel.</span>
              </h2>
              <p className="text-slate-600 text-sm leading-relaxed">
                Connect directly with UNZA bookstores, hostel tuckshops, and student vendors. Pay safely using your simulated student digital wallet.
              </p>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-7">
                <div className="flex border-b border-slate-200 mb-5">
                  <button
                    onClick={() => { setIsLogin(true); setAuthError(null); }}
                    className={`flex-1 pb-2.5 text-xs font-semibold transition border-b-2 ${
                      isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => { setIsLogin(false); setAuthError(null); }}
                    className={`flex-1 pb-2.5 text-xs font-semibold transition border-b-2 ${
                      !isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {!isLogin && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Account Role:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setRole('CUSTOMER')}
                            className={`py-2 px-2 text-xs font-medium rounded-lg border flex items-center justify-center gap-1 ${
                              role === 'CUSTOMER' ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-bold' : 'bg-slate-50 text-slate-600'
                            }`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> Student Buyer
                          </button>
                          <button
                            type="button"
                            onClick={() => setRole('STORE_OWNER')}
                            className={`py-2 px-2 text-xs font-medium rounded-lg border flex items-center justify-center gap-1 ${
                              role === 'STORE_OWNER' ? 'bg-blue-50 border-blue-500 text-blue-700 font-bold' : 'bg-slate-50 text-slate-600'
                            }`}
                          >
                            <Store className="w-3.5 h-3.5" /> Campus Vendor
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                        <input
                          type="email"
                          required
                          placeholder="student@unza.zm"
                          value={authData.email}
                          onChange={(e) => setAuthData({...authData, email: e.target.value})}
                          className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      placeholder={isLogin ? "e.g. admin or Sifuniso_Kgotso" : "Choose username"}
                      value={authData.username}
                      onChange={(e) => setAuthData({...authData, username: e.target.value})}
                      className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={authData.password}
                      onChange={(e) => setAuthData({...authData, password: e.target.value})}
                      className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow transition flex items-center justify-center gap-2"
                  >
                    {authLoading ? 'Verifying...' : (isLogin ? 'Sign In' : 'Create Account')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : activeTab === 'admin' && user.role === 'ADMIN' ? (
          /* ================= STRICT RBAC: ADMIN GOVERNANCE ONLY ================= */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-purple-600" />
                  One-Stop Administrator Governance Console
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Platform GMV, store approvals, and digital wallet audit log.</p>
              </div>
              <button
                onClick={fetchAnalytics}
                className="p-2 text-slate-500 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition"
                title="Refresh Analytics"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loadingAnalytics || !analytics ? (
              <div className="text-center py-16 text-slate-400 text-xs">Loading analytics...</div>
            ) : (
              <div className="space-y-6">
                {/* KPI Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Gross Merchandise Value</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">ZMW {analytics.metrics.total_gmv}</p>
                    <span className="text-[10px] text-emerald-600 font-medium">Processed Platform Volume</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Platform Orders</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">{analytics.metrics.total_orders}</p>
                    <span className="text-[10px] text-blue-600 font-medium">{analytics.metrics.success_rate} Success Rate</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Registered Stores</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">{analytics.metrics.total_stores}</p>
                    <span className="text-[10px] text-purple-600 font-medium">Active & Pending Stores</span>
                  </div>
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Wallet Float</span>
                    <p className="text-2xl font-extrabold text-slate-900 mt-1">ZMW {analytics.metrics.total_wallet_circulation}</p>
                    <span className="text-[10px] text-amber-600 font-medium">Student Digital Balance</span>
                  </div>
                </div>

                {/* Store Approval & Governance Table */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Store className="w-4 h-4 text-purple-600" />
                      Store Moderation & Approval Queue
                    </h4>
                    <span className="text-xs text-slate-500">{analytics.stores?.length} stores recorded</span>
                  </div>

                  <div className="space-y-3">
                    {analytics.stores?.map((st) => (
                      <div key={st.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs text-slate-900">{st.name}</span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              st.is_approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                            }`}>
                              {st.is_approved ? 'APPROVED' : 'PENDING REVIEW'}
                            </span>
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              st.is_active ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {st.is_active ? 'ACTIVE' : 'SUSPENDED'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600">{st.description || "No physical description provided"}</p>
                          <p className="text-[11px] text-slate-400">Owner: @{st.owner} • Location: {st.location} • Products: {st.product_count}</p>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {!st.is_approved ? (
                            <button
                              onClick={() => handleApproveStore(st.id, 'approve')}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve Store
                            </button>
                          ) : (
                            <button
                              onClick={() => handleToggleStore(st.id)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                                st.is_active ? 'bg-rose-100 text-rose-700 hover:bg-rose-200' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                              }`}
                            >
                              <Power className="w-3.5 h-3.5" />
                              {st.is_active ? 'Suspend' : 'Activate'}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit Trail */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <h4 className="font-bold text-sm text-slate-900">Digital Wallet Financial Audit Log</h4>
                  <div className="space-y-2">
                    {analytics.recent_transactions?.map((tx) => (
                      <div key={tx.id} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-lg border text-xs">
                        <div>
                          <span className="font-semibold text-slate-800">@{tx.username}</span>
                          <span className="text-[10px] text-slate-400 block font-mono">{tx.reference} • {tx.created_at}</span>
                        </div>
                        <span className={`font-mono font-bold ${
                          tx.type === 'CREDIT' || tx.type === 'DEPOSIT' ? 'text-emerald-600' : 'text-rose-600'
                        }`}>
                          {tx.type === 'CREDIT' || tx.type === 'DEPOSIT' ? '+' : '-'} ZMW {tx.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        ) : activeTab === 'orders' ? (
          /* ================= ORDER TRACKING ================= */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  {user.role === 'STORE_OWNER' ? 'Vendor Order Fulfillment' : 'My Campus Orders'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Live order tracking and hostel delivery status.</p>
              </div>
              <button onClick={fetchOrders} className="p-2 text-slate-500 hover:text-emerald-600 rounded-xl transition">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {loadingOrders ? (
              <div className="text-center py-16 text-slate-400 text-xs">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 space-y-2">
                <Package className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
                <h4 className="text-sm font-semibold text-slate-700">No active orders found</h4>
                <p className="text-xs text-slate-400">Orders placed will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((ord) => {
                  const isStoreOrder = Boolean(ord.subtotal);
                  const storeOrdersList = isStoreOrder ? [ord] : (ord.store_orders || []);

                  return (
                    <div key={ord.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                      <div className="flex justify-between items-center border-b pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-slate-900">Order #{ord.id}</span>
                            <span className="text-xs text-slate-400">• {ord.created_at}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Delivery: <span className="font-semibold text-slate-700">{ord.delivery_location}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Total</span>
                          <p className="text-sm font-extrabold text-emerald-700">ZMW {ord.total_amount || ord.subtotal}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {storeOrdersList.map((so) => (
                          <div key={so.id} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2.5">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                                <Store className="w-3.5 h-3.5 text-emerald-600" /> {so.store_name}
                              </span>
                              <div>{getStatusBadge(so.status)}</div>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                              {so.items?.map((item) => (
                                <div key={item.id} className="bg-white border rounded-lg px-2.5 py-1 text-xs text-slate-700 flex items-center gap-2">
                                  <span className="font-semibold">{item.quantity}x</span>
                                  <span>{item.product_name}</span>
                                  <span className="text-slate-400">@ ZMW {item.unit_price}</span>
                                </div>
                              ))}
                            </div>

                            {user.role === 'STORE_OWNER' && (
                              <div className="pt-2 border-t flex flex-wrap gap-2 justify-end">
                                {so.status === 'PENDING' && (
                                  <button
                                    onClick={() => handleUpdateStatus(so.id, 'PREPARING')}
                                    className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1"
                                  >
                                    <ChefHat className="w-3 h-3" /> Start Preparing
                                  </button>
                                )}
                                {so.status === 'PREPARING' && (
                                  <button
                                    onClick={() => handleUpdateStatus(so.id, 'DISPATCHED')}
                                    className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1"
                                  >
                                    <Truck className="w-3 h-3" /> Dispatch Order
                                  </button>
                                )}
                                {so.status === 'DISPATCHED' && (
                                  <button
                                    onClick={() => handleUpdateStatus(so.id, 'DELIVERED')}
                                    className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg shadow-sm flex items-center gap-1"
                                  >
                                    <CheckCircle className="w-3 h-3" /> Mark Delivered
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ================= MARKETPLACE ================= */
          <div className="space-y-6">
            
            {/* Vendor Controls: Setup Store or Publish Listing */}
            {user?.role === 'STORE_OWNER' && (
              <div className="bg-emerald-950 text-white rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-md">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold mb-1">
                    <Store className="w-3.5 h-3.5" /> Vendor Management Console
                  </div>
                  <h3 className="text-lg font-bold">Manage Your Campus Stores & Products</h3>
                  <p className="text-xs text-emerald-200 mt-0.5">Register new tuckshops or publish items under your approved campus stores.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowCreateStoreModal(true)}
                    className="bg-emerald-800 hover:bg-emerald-700 text-white font-semibold px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 border border-emerald-600 transition shadow"
                  >
                    <Building className="w-3.5 h-3.5" /> Open New Store
                  </button>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-3.5 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Publish Product
                  </button>
                </div>
              </div>
            )}

            {/* Search, Store Dropdown & Favorites Filter */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search products or stores..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Store Filter + Favorite Toggles */}
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl border flex items-center gap-1.5 transition ${
                    showOnlyFavorites ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                  title="Filter to favorite stores"
                >
                  <Star className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-amber-500 text-amber-500' : ''}`} />
                  Favorites ({favoriteStoreIds.length})
                </button>

                <select
                  value={selectedStoreFilter}
                  onChange={(e) => setSelectedStoreFilter(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 focus:outline-none font-medium"
                >
                  <option value="ALL">All Campus Stores</option>
                  {stores.map(st => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Campus Stores Carousel / Cards */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Approved Campus Stores</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {stores.map(st => {
                  const isFav = favoriteStoreIds.includes(st.id);
                  return (
                    <div key={st.id} className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex justify-between items-start">
                      <div className="space-y-1">
                        <span className="font-bold text-xs text-slate-900 block">{st.name}</span>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{st.description || st.location}</p>
                        <span className="inline-block text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                          {st.category}
                        </span>
                      </div>
                      <button
                        onClick={() => toggleFavoriteStore(st.id)}
                        className={`p-1.5 rounded-lg transition ${
                          isFav ? 'text-amber-500 bg-amber-50' : 'text-slate-300 hover:text-amber-400'
                        }`}
                        title={isFav ? 'Remove Favorite' : 'Save as Favorite'}
                      >
                        <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Products Grid */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-600" />
                  Product Catalogue ({filteredProducts.length})
                </h3>
              </div>

              {loadingMarket ? (
                <div className="text-center py-12 text-slate-400 text-xs">Loading campus catalogue...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                  <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-600">No products found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
                  {filteredProducts.map((p) => (
                    <div key={p.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between">
                      {p.image_url && (
                        <div className="h-44 w-full bg-slate-100 overflow-hidden relative">
                          <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                          <span className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-slate-200">
                            {p.stock > 0 ? `${p.stock} in stock` : 'Out of Stock'}
                          </span>
                        </div>
                      )}
                      
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium mb-1">
                            <Store className="w-3 h-3" />
                            <span>{p.store_name}</span>
                          </div>
                          <h4 className="font-bold text-slate-900 text-sm leading-snug">{p.name}</h4>
                          <p className="text-slate-500 text-xs mt-1 line-clamp-2">{p.description}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase font-semibold">Price</span>
                            <p className="text-base font-extrabold text-emerald-700">ZMW {p.price}</p>
                          </div>
                          
                          <button
                            onClick={() => addToCart(p)}
                            disabled={p.stock <= 0}
                            className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-semibold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1 border border-emerald-200 disabled:opacity-40"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> {p.stock > 0 ? 'Add to Cart' : 'Sold Out'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* ================= DIGITAL WALLET MODAL (DEPOSIT / WITHDRAW) ================= */}
      {showWalletModal && user && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div className="flex items-center gap-2">
                <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Student Digital Wallet</h3>
                  <p className="text-[11px] text-slate-500">Airtel / MTN Mobile Money</p>
                </div>
              </div>
              <button onClick={() => setShowWalletModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Current Balance Display */}
            <div className="bg-slate-50 p-4 rounded-xl text-center border">
              <span className="text-[11px] font-semibold text-slate-500 uppercase">Available Float</span>
              <p className="text-2xl font-extrabold text-emerald-700 mt-1">ZMW {user.wallet_balance || "500.00"}</p>
            </div>

            {walletMsg && (
              <div className={`p-2.5 rounded-lg text-xs font-medium ${
                walletMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {walletMsg.text}
              </div>
            )}

            {/* Action Selector: Deposit or Withdraw */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setWalletAction('DEPOSIT')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                  walletAction === 'DEPOSIT' ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-slate-50 text-slate-700'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" /> Top-Up Float
              </button>
              <button
                type="button"
                onClick={() => setWalletAction('WITHDRAW')}
                className={`py-2 px-3 text-xs font-semibold rounded-xl border flex items-center justify-center gap-1.5 transition ${
                  walletAction === 'WITHDRAW' ? 'bg-slate-800 text-white border-slate-800 shadow-sm' : 'bg-slate-50 text-slate-700'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" /> Withdraw
              </button>
            </div>

            <form onSubmit={handleWalletSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {walletAction === 'DEPOSIT' ? 'Deposit Amount (ZMW)' : 'Withdrawal Amount (ZMW)'}
                </label>
                <input
                  type="number"
                  step="5.00"
                  required
                  placeholder="e.g. 100.00"
                  value={walletAmount}
                  onChange={(e) => setWalletAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={walletLoading}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow transition"
              >
                {walletLoading ? 'Processing...' : `Confirm ${walletAction === 'DEPOSIT' ? 'Top-Up' : 'Payout'}`}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= SELLER: CREATE STORE MODAL ================= */}
      {showCreateStoreModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-600" /> Register Campus Store
              </h3>
              <button onClick={() => setShowCreateStoreModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {storeMsg && (
              <div className={`p-2.5 rounded-lg text-xs font-medium ${
                storeMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {storeMsg.text}
              </div>
            )}

            <form onSubmit={handleCreateStore} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Store Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. October 4 Tuckshop or Vet Hill Printing"
                  value={newStore.name}
                  onChange={(e) => setNewStore({...newStore, name: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
                  <select
                    value={newStore.category}
                    onChange={(e) => setNewStore({...newStore, category: e.target.value})}
                    className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option value="General">General</option>
                    <option value="Food & Snacks">Food & Snacks</option>
                    <option value="Stationery & Books">Stationery & Books</option>
                    <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Campus Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. October Hostel Block 4"
                    value={newStore.location}
                    onChange={(e) => setNewStore({...newStore, location: e.target.value})}
                    className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Physical Store Details / Description</label>
                <textarea
                  rows="2"
                  placeholder="Room number, opening hours, physical pickup directions..."
                  value={newStore.description}
                  onChange={(e) => setNewStore({...newStore, description: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateStoreModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow"
                >
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && user && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
              
              <div className="p-5 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-emerald-100 text-emerald-700 p-2 rounded-xl">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900">Your Campus Cart</h3>
                    <p className="text-xs text-slate-500">{cart.length} item(s)</p>
                  </div>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {cart.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 space-y-2">
                    <ShoppingBag className="w-12 h-12 mx-auto stroke-1 text-slate-300" />
                    <p className="text-sm font-medium">Your cart is empty</p>
                  </div>
                ) : (
                  cart.map(item => (
                    <div key={item.id} className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                      {item.image_url && (
                        <img src={item.image_url} alt={item.name} className="w-16 h-16 object-cover rounded-lg" />
                      )}
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold text-xs text-slate-800 line-clamp-1">{item.name}</h4>
                            <p className="text-[11px] text-emerald-600 font-bold">ZMW {item.price}</p>
                          </div>
                          <button onClick={() => removeFromCart(item.id)} className="text-slate-400 hover:text-rose-500">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                          <button 
                            onClick={() => updateCartQty(item.id, -1)}
                            className="w-6 h-6 rounded-md bg-white border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-100"
                          >
                            -
                          </button>
                          <span className="text-xs font-semibold text-slate-700 w-4 text-center">{item.quantity}</span>
                          <button 
                            onClick={() => updateCartQty(item.id, 1)}
                            className="w-6 h-6 rounded-md bg-white border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600 hover:bg-slate-100"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Delivery Campus Location:
                    </label>
                    <input 
                      type="text" 
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      placeholder="e.g. Africa 5 Room 15 or Goma lakes(meet-up)"
                      className="w-full text-xs px-3 py-2 border rounded-xl bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 border-t pt-2">
                    <div className="flex justify-between">
                      <span>Items Subtotal:</span>
                      <span className="font-semibold text-slate-800">ZMW {cartSubtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Campus Delivery Fee:</span>
                      <span className="font-semibold text-slate-800">ZMW {deliveryFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm font-extrabold text-slate-900 border-t pt-1.5">
                      <span>Total Amount:</span>
                      <span className="text-emerald-700">ZMW {cartGrandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <CreditCard className="w-4 h-4" />
                    {isCheckingOut ? 'Processing Wallet Payment...' : `Pay ZMW ${cartGrandTotal.toFixed(2)} with Digital Wallet`}
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Order Success Receipt Modal */}
      {orderSuccess && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Order Placed Successfully!</h3>
              <p className="text-xs text-slate-500 mt-1">Cashless payment completed.</p>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl text-left text-xs space-y-2 border border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Order Reference:</span>
                <span className="font-mono font-bold text-slate-800">#ORD-{orderSuccess.order_id}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Amount Deducted:</span>
                <span className="font-bold text-rose-600">- ZMW {orderSuccess.grand_total}</span>
              </div>
              <div className="flex justify-between text-emerald-700 font-bold border-t pt-2">
                <span>Updated Wallet Balance:</span>
                <span>ZMW {orderSuccess.new_wallet_balance}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => { setOrderSuccess(null); setIsCartOpen(false); }}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => { setOrderSuccess(null); setIsCartOpen(false); setActiveTab('orders'); }}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow"
              >
                Track Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Seller Modal: Add Product */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" /> Publish Product Listing
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {addMsg && (
              <div className={`p-2.5 rounded-lg text-xs font-medium ${
                addMsg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {addMsg.text}
              </div>
            )}

            <form onSubmit={handleAddProduct} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Select Store</label>
                <select
                  value={newProduct.store_id}
                  onChange={(e) => setNewProduct({...newProduct, store_id: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {stores.map(st => (
                    <option key={st.id} value={st.id}>{st.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Scientific Calculator or Sausage Roll"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Price (ZMW)</label>
                  <input
                    type="number"
                    step="0.50"
                    required
                    placeholder="45.00"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                    className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    required
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                    className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newProduct.image_url}
                  onChange={(e) => setNewProduct({...newProduct, image_url: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  placeholder="Brief description for student buyers..."
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full px-3 py-1.5 text-xs border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow"
                >
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-3.5 px-6 text-center text-xs text-slate-500">
        One-Stop ~ Shop in Comfort • Final Year Project 2026 • University of Zambia (UNZA)
      </footer>
    </div>
  );
}