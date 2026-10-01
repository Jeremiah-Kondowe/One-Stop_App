import React, { useState } from 'react';
import { ShoppingBag, Store, ShieldCheck, Wallet, ArrowRight, UserCheck, Lock, Mail, Phone, User as UserIcon } from 'lucide-react';

export default function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState('CUSTOMER'); // 'CUSTOMER' or 'STORE_OWNER'
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    phone_number: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [user, setUser] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const endpoint = isLogin 
      ? 'http://127.0.0.1:8000/api/auth/login/' 
      : 'http://127.0.0.1:8000/api/auth/register/';

    const payload = isLogin
      ? { username: formData.username, password: formData.password }
      : { ...formData, role };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.non_field_errors?.[0] || Object.values(data).flat().join(', ') || 'Something went wrong';
        throw new Error(errorMsg);
      }

      setUser(data.user);
      setMessage(data.message || 'Success!');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setMessage('Logged out successfully');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Top Navigation */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-sm">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">One-Stop</h1>
              <p className="text-xs text-emerald-600 font-medium tracking-wide">Shop in Comfort ~ UNZA</p>
            </div>
          </div>
          
          <div className="text-xs bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full font-medium">
            Academic Year 2026 • Iteration 1
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Left Side: Proposal Pitch & Platform Pillars */}
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <ShieldCheck className="w-4 h-4" /> Multi-Vendor Campus Commerce & Digital Wallet
          </div>
          <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
            Campus trade, <br />
            <span className="text-emerald-600">simplified & secure.</span>
          </h2>
          <p className="text-slate-600 text-base leading-relaxed">
            Eliminating informal WhatsApp groups and cash-in-person risks. 
            Connect with campus tuckshops, bookstores, and student vendors with simulated digital wallet payments and integrated delivery tracking.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3">
                <Store className="w-4 h-4" />
              </div>
              <h4 className="font-semibold text-sm text-slate-800">For Sellers</h4>
              <p className="text-xs text-slate-500 mt-1">Organized product catalog, live inventory, and instant digital payouts.</p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-3">
                <Wallet className="w-4 h-4" />
              </div>
              <h4 className="font-semibold text-sm text-slate-800">Digital Wallet</h4>
              <p className="text-xs text-slate-500 mt-1">Simulated cashless payments with pre-funded student balances.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Auth Card or User Profile */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-8">
            
            {user ? (
              /* Authenticated View */
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <UserCheck className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Welcome, {user.username}!</h3>
                  <p className="text-xs text-slate-500 mt-1">Logged in as <span className="font-semibold text-emerald-600">{user.role}</span></p>
                </div>

                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-left space-y-2">
                  <div className="flex justify-between items-center text-xs text-emerald-800 font-medium">
                    <span>Digital Wallet Balance:</span>
                    <span className="text-emerald-700 text-base font-bold">ZMW {user.wallet_balance || "500.00"}</span>
                  </div>
                  <div className="text-[11px] text-emerald-600">
                    Account: {user.email || 'campus-student@unza.zm'}
                  </div>
                </div>

                <div className="text-xs text-slate-500 p-3 bg-slate-50 rounded-lg text-left">
                  ✅ <strong>Iteration 1 Complete!</strong> User authenticated via Django REST Framework and PostgreSQL database.
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm rounded-xl transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              /* Login / Register Tabs */
              <div>
                <div className="flex border-b border-slate-200 mb-6">
                  <button
                    onClick={() => { setIsLogin(true); setError(null); setMessage(null); }}
                    className={`flex-1 pb-3 text-sm font-semibold transition border-b-2 ${
                      isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => { setIsLogin(false); setError(null); setMessage(null); }}
                    className={`flex-1 pb-3 text-sm font-semibold transition border-b-2 ${
                      !isLogin ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Register
                  </button>
                </div>

                {message && (
                  <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-lg">
                    {message}
                  </div>
                )}
                {error && (
                  <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  {!isLogin && (
                    <>
                      {/* Role Selector Pill */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1.5">I want to register as:</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setRole('CUSTOMER')}
                            className={`py-2 px-3 text-xs font-medium rounded-lg border flex items-center justify-center gap-1.5 transition ${
                              role === 'CUSTOMER' 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            <ShoppingBag className="w-3.5 h-3.5" /> Buyer (Student)
                          </button>
                          <button
                            type="button"
                            onClick={() => setRole('STORE_OWNER')}
                            className={`py-2 px-3 text-xs font-medium rounded-lg border flex items-center justify-center gap-1.5 transition ${
                              role === 'STORE_OWNER' 
                                ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                                : 'bg-slate-50 border-slate-200 text-slate-600'
                            }`}
                          >
                            <Store className="w-3.5 h-3.5" /> Seller (Vendor)
                          </button>
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="email"
                            name="email"
                            required
                            placeholder="e.g. 2022025172@unza.zm"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Phone */}
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            name="phone_number"
                            placeholder="e.g. +260 97 1234567"
                            value={formData.phone_number}
                            onChange={handleChange}
                            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  {/* Username */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                    <div className="relative">
                      <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        name="username"
                        required
                        placeholder="Enter username"
                        value={formData.username}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        name="password"
                        required
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow transition flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 px-6 text-center text-xs text-slate-500">
        One-Stop ~ Shop in Comfort • Final Year Project • University of Zambia (UNZA)
      </footer>
    </div>
  );
}