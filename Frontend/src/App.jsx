import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Store, ShieldCheck, Wallet, ArrowRight, 
  UserCheck, Lock, Mail, Phone, User as UserIcon, Search, 
  Plus, Tag, CheckCircle2, LogOut, Package, MapPin, AlertCircle
} from 'lucide-react';

export default function App() {
  const [user, setUser] = useState(null);
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('CUSTOMER');
  
  // Auth Form State
  const [authData, setAuthData] = useState({ username: '', email: '', phone_number: '', password: '' });
  const [authError, setAuthError] = useState(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Marketplace State (Iteration 2)
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [loadingMarket, setLoadingMarket] = useState(false);

  // New Product Modal for Sellers
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    stock: 10,
    description: '',
    image_url: ''
  });
  const [addMsg, setAddMsg] = useState(null);

  // Fetch Stores & Products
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
    } catch (err) {
      console.error("Failed to load catalog:", err);
    } finally {
      setLoadingMarket(false);
    }
  };

  useEffect(() => {
    fetchMarketData();
  }, []);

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

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!stores.length) {
      setAddMsg({ type: 'error', text: 'Please ensure at least one store is active!' });
      return;
    }
    try {
      const res = await fetch('http://127.0.0.1:8000/api/products/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newProduct,
          store: stores[0].id, // Default to first store for seller
          is_available: true
        })
      });
      if (!res.ok) throw new Error("Failed to add product");
      setAddMsg({ type: 'success', text: 'Product published to campus catalogue!' });
      setNewProduct({ name: '', price: '', stock: 10, description: '', image_url: '' });
      fetchMarketData();
      setTimeout(() => { setShowAddModal(false); setAddMsg(null); }, 1500);
    } catch (err) {
      setAddMsg({ type: 'error', text: err.message });
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.store_name?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 px-6 py-3.5 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-sm">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 leading-none">One-Stop</h1>
              <p className="text-[11px] text-emerald-600 font-medium tracking-wide">Shop in Comfort ~ UNZA</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center gap-3 bg-slate-100 py-1.5 px-3 rounded-full text-xs">
                <div className="flex items-center gap-1.5 font-medium text-slate-700">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{user.username}</span>
                  <span className="bg-emerald-200 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded-md uppercase font-semibold">
                    {user.role}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-emerald-700 font-bold border-l pl-2 border-slate-300">
                  <Wallet className="w-3.5 h-3.5" />
                  <span>ZMW {user.wallet_balance || "500.00"}</span>
                </div>
                <button 
                  onClick={() => setUser(null)}
                  className="text-slate-400 hover:text-rose-600 ml-1"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full font-medium">
                Academic Year 2025/2026 •
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        
        {!user ? (
          /* ================= LOGIN & LANDING VIEW ================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-6">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                <ShieldCheck className="w-4 h-4" /> Multi-Vendor Campus Commerce & Digital Wallet
              </div>
              <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Campus shopping, <br />
                <span className="text-emerald-600">delivered to your hostel.</span>
              </h2>
              <p className="text-slate-600 text-base leading-relaxed">
                Connect directly with UNZA bookstores, hostel tuckshops, student vendors, and many more vendors. Pay safely using your simulated student digital wallet.
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <h4 className="font-semibold text-xs text-slate-800 flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-emerald-600" /> Multi-Vendor Stores
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">Browse items from New Res, Ruins, and Bookstore vendors.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                  <h4 className="font-semibold text-xs text-slate-800 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-blue-600" /> Cashless Student Wallet
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1">Pre-funded digital balance for fast and secure checkout.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-8">
                <div className="flex border-b border-slate-200 mb-6">
                  <button
                    onClick={() => { setIsLogin(true); setAuthError(null); }}
                    className={`flex-1 pb-3 text-sm font-semibold transition border-b-2 ${
                      isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => { setIsLogin(false); setAuthError(null); }}
                    className={`flex-1 pb-3 text-sm font-semibold transition border-b-2 ${
                      !isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {authError && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                    {authError}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {!isLogin && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Select Account Role:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setRole('CUSTOMER')}
                            className={`py-2 px-3 text-xs font-medium rounded-lg border flex items-center justify-center gap-1.5 ${
                              role === 'CUSTOMER' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 text-slate-600'
                            }`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> Buyer (Student)
                          </button>
                          <button
                            type="button"
                            onClick={() => setRole('STORE_OWNER')}
                            className={`py-2 px-3 text-xs font-medium rounded-lg border flex items-center justify-center gap-1.5 ${
                              role === 'STORE_OWNER' ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 text-slate-600'
                            }`}
                          >
                            <Store className="w-3.5 h-3.5" /> Seller (Vendor)
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
                        <input
                          type="email"
                          required
                          placeholder="e.g. 2022025172@unza.zm"
                          value={authData.email}
                          onChange={(e) => setAuthData({...authData, email: e.target.value})}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="Username"
                      value={authData.username}
                      onChange={(e) => setAuthData({...authData, username: e.target.value})}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow transition flex items-center justify-center gap-2"
                  >
                    {authLoading ? 'Verifying...' : (isLogin ? 'Sign In' : 'Create Account')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : (
          /* ================= MARKETPLACE VIEW ================= */
          <div className="space-y-6">
            
            {/* Seller Banner with "Add Product" button */}
            {user.role === 'STORE_OWNER' && (
              <div className="bg-emerald-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold mb-1">
                    <Store className="w-3.5 h-3.5" /> Vendor Portal Active
                  </div>
                  <h3 className="text-xl font-bold">Manage Your Campus Inventory</h3>
                  <p className="text-xs text-emerald-200 mt-1">Publish new items or update prices directly for student buyers.</p>
                </div>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white font-semibold px-4 py-2.5 rounded-xl text-xs flex items-center gap-2 shadow-lg transition"
                >
                  <Plus className="w-4 h-4" /> Add New Product
                </button>
              </div>
            )}

            {/* Search & Store Directory Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200">
              <div className="relative w-full sm:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search books, food, electronics, tuckshops..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Campus Stores Badge List */}
              <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
                <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" /> Stores:
                </span>
                {stores.map(st => (
                  <span key={st.id} className="text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 whitespace-nowrap">
                    {st.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Product Catalogue Grid */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-600" />
                  Campus Product Listings ({filteredProducts.length})
                </h3>
              </div>

              {loadingMarket ? (
                <div className="text-center py-12 text-slate-400 text-xs">Loading campus catalogue...</div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                  <AlertCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-slate-600">No products found matching "{searchTerm}"</p>
                  <p className="text-xs text-slate-400 mt-1">Try another search or add a new product.</p>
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
                            onClick={() => alert(`Item "${p.name}" ready for Iteration 3 Shopping Cart!`)}
                            className="bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-semibold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1 border border-emerald-200"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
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

      {/* Seller Modal: Add Product */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" /> Add Product to Catalogue
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 text-sm font-bold">✕</button>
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. UNZA Lab Coat or Sausage Roll"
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Image URL (Unsplash or direct image)</label>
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
        One-Stop ~ Shop in Comfort • Final Year Project 2026 • Department of Computing and Informatics • University of Zambia (UNZA)
      </footer>
    </div>
  );
}