import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Minus, 
  ShoppingCart, 
  History, 
  Package, 
  Search, 
  CheckCircle,
  X,
  Printer,
  Lock,
  User,
  LogOut,
  ChevronRight
} from 'lucide-react';

// Database Produk Sederhana
const INITIAL_PRODUCTS = [
  { id: 1, name: 'Beras Premium 5kg', price: 75000, category: 'Sembako', stock: 20 },
  { id: 2, name: 'Minyak Goreng 2L', price: 34000, category: 'Sembako', stock: 15 },
  { id: 3, name: 'Gula Pasir 1kg', price: 16000, category: 'Sembako', stock: 50 },
  { id: 4, name: 'Kopi Bubuk 200g', price: 25000, category: 'Minuman', stock: 30 },
  { id: 5, name: 'Teh Celup (Isi 50)', price: 12000, category: 'Minuman', stock: 40 },
  { id: 6, name: 'Sabun Cuci Piring 700ml', price: 15000, category: 'Kebutuhan Rumah', stock: 25 },
  { id: 7, name: 'Mie Instan Goreng', price: 3100, category: 'Makanan', stock: 100 },
  { id: 8, name: 'Susu UHT 1L', price: 18500, category: 'Minuman', stock: 12 },
];

export default function App() {
  // State untuk Login
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // State untuk Kasir
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('pos');
  const [history, setHistory] = useState([]);
  const [cashAmount, setCashAmount] = useState('');
  const [showReceipt, setShowReceipt] = useState(null);

  // Fungsi Login
  const handleLogin = (e) => {
    e.preventDefault();
    if (loginData.username === 'admin' && loginData.password === 'kasir123') {
      setIsLoggedIn(true);
      setLoginError('');
    } else {
      setLoginError('Username atau password salah!');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setLoginData({ username: '', password: '' });
    setCart([]);
  };

  // Filter Produk pencarian
  const filteredProducts = useMemo(() => {
    return INITIAL_PRODUCTS.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm]);

  // Hitung Total
  const subtotal = useMemo(() => {
    return cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  }, [cart]);

  const changeAmount = useMemo(() => {
    const cash = parseFloat(cashAmount) || 0;
    return cash - subtotal;
  }, [cashAmount, subtotal]);

  // Tambah ke Keranjang
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleCheckout = () => {
    if (cart.length === 0 || parseFloat(cashAmount) < subtotal) return;

    const transaction = {
      id: `TRX-${Date.now()}`,
      date: new Date().toLocaleString('id-ID'),
      items: [...cart],
      total: subtotal,
      cash: parseFloat(cashAmount),
      change: changeAmount
    };

    setHistory([transaction, ...history]);
    setShowReceipt(transaction);
    setCart([]);
    setCashAmount('');
  };

  const formatIDR = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Tampilan Login
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-200">
          <div className="text-center mb-8">
            <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">MASUK KASIR</h1>
            <p className="text-gray-500 text-sm">Gunakan admin / kasir123</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="text" 
              placeholder="Username"
              className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none"
              value={loginData.username}
              onChange={(e) => setLoginData({...loginData, username: e.target.value})}
              required
            />
            <input 
              type="password" 
              placeholder="Password"
              className="w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-blue-500 outline-none"
              value={loginData.password}
              onChange={(e) => setLoginData({...loginData, password: e.target.value})}
              required
            />
            {loginError && <p className="text-red-500 text-xs text-center">{loginError}</p>}
            <button className="w-full py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700">MASUK</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm p-4 sticky top-0 z-10 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Package className="text-blue-600" />
          <h1 className="font-bold text-gray-800">KASIR TOKO</h1>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setActiveTab('pos')} className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'pos' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>Kasir</button>
          <button onClick={() => setActiveTab('history')} className={`px-4 py-2 rounded-lg text-sm font-bold ${activeTab === 'history' ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>Riwayat</button>
          <button onClick={handleLogout} className="p-2 text-gray-400 hover:text-red-500"><LogOut size={20}/></button>
        </div>
      </header>

      <main className="p-4 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-6">
        {activeTab === 'pos' ? (
          <>
            {/* Produk */}
            <div className="lg:col-span-2 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={20}/>
                <input 
                  type="text" 
                  placeholder="Cari barang..." 
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-none shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map(p => (
                  <button key={p.id} onClick={() => addToCart(p)} className="bg-white p-4 rounded-xl border hover:border-blue-500 text-left transition-all">
                    <p className="text-[10px] text-blue-500 font-bold uppercase">{p.category}</p>
                    <h3 className="font-bold text-gray-800 truncate">{p.name}</h3>
                    <p className="text-blue-600 font-bold mt-2">{formatIDR(p.price)}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Keranjang */}
            <div className="bg-white rounded-2xl shadow-lg border flex flex-col h-fit sticky top-24">
              <div className="p-4 border-b font-bold">Item Belanja ({cart.length})</div>
              <div className="p-4 space-y-4 max-h-60 overflow-y-auto">
                {cart.length === 0 && <p className="text-center text-gray-400 text-sm py-4">Keranjang Kosong</p>}
                {cart.map(item => (
                  <div key={item.id} className="flex justify-between items-center text-sm">
                    <div className="flex-1 pr-2">
                      <p className="font-bold truncate">{item.name}</p>
                      <p className="text-gray-400">{formatIDR(item.price)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateQuantity(item.id, -1)} className="p-1 bg-gray-100 rounded"><Minus size={12}/></button>
                      <span className="w-4 text-center font-bold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)} className="p-1 bg-gray-100 rounded"><Plus size={12}/></button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-gray-50 border-t space-y-3">
                <div className="flex justify-between font-bold text-xl">
                  <span>TOTAL</span>
                  <span>{formatIDR(subtotal)}</span>
                </div>
                <input 
                  type="number" 
                  placeholder="Uang Tunai" 
                  className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-bold"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                />
                {parseFloat(cashAmount) >= subtotal && subtotal > 0 && (
                  <div className="flex justify-between text-green-600 font-bold">
                    <span>Kembali</span>
                    <span>{formatIDR(changeAmount)}</span>
                  </div>
                )}
                <button 
                  disabled={!cashAmount || parseFloat(cashAmount) < subtotal || cart.length === 0}
                  onClick={handleCheckout}
                  className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl disabled:bg-gray-300"
                >
                  BAYAR SEKARANG
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Riwayat */
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
            {history.length === 0 ? (
              <div className="col-span-3 text-center py-20 text-gray-400">Belum ada transaksi.</div>
            ) : (
              history.map(trx => (
                <div key={trx.id} className="bg-white p-4 rounded-xl border shadow-sm">
                  <div className="flex justify-between text-[10px] text-gray-400 mb-2">
                    <span>{trx.id}</span>
                    <span>{trx.date}</span>
                  </div>
                  <div className="border-b pb-2 mb-2 text-xs space-y-1">
                    {trx.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span>{it.name} x{it.quantity}</span>
                        <span>{formatIDR(it.price * it.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatIDR(trx.total)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Modal Struk */}
      {showReceipt && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-2xl w-full max-w-xs text-center shadow-2xl">
            <CheckCircle className="text-green-500 mx-auto mb-2" size={48}/>
            <h3 className="font-bold text-xl">Berhasil!</h3>
            <div className="my-4 text-left text-xs font-mono border-y border-dashed py-4 space-y-1">
              {showReceipt.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>{it.name} x{it.quantity}</span>
                  <span>{formatIDR(it.price * it.quantity)}</span>
                </div>
              ))}
              <div className="border-t border-dashed mt-2 pt-2 flex justify-between font-bold text-sm">
                <span>TOTAL</span>
                <span>{formatIDR(showReceipt.total)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setShowReceipt(null)} className="flex-1 py-2 bg-gray-100 rounded-lg font-bold">Tutup</button>
              <button onClick={() => window.print()} className="flex-1 py-2 bg-blue-600 text-white rounded-lg font-bold">Cetak</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}