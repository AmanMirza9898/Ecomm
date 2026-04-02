import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, User, ArrowRight, Heart } from 'lucide-react';

// --- CONFIG ---
const MAKING_CHARGES_PCT = 12; // 1.12 multiplier
const GST_PCT = 3;             // 1.03 multiplier
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

// --- PRODUCTS DATA (As per specified instructions) ---
const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Classic Gold Ring",
    material: "Gold",
    weight: 8.42, 
    image: "/images/gold-ring.png",
    category: "Rings"
  },
  {
    id: 2,
    name: "Infinity Silver Necklace",
    material: "Silver",
    weight: 12.1, 
    image: "/images/silver-necklace.png",
    category: "Necklaces"
  },
  {
    id: 4,
    name: "Royal Gold Bangle",
    material: "Gold",
    weight: 24.5, 
    image: "/images/silver-bangles.png", 
    category: "Bangles"
  }
];

function App() {
  const [rates, setRates] = useState({ gold: 6380, silver: 85 });
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);
  const blinkTimeoutRef = useRef(null);

  // Socket.io for Real-time updates
  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on('connect', () => {
      console.log('Connected to Price Server');
      setIsLive(true);
      setLoading(false);
    });

    socket.on('priceUpdate', (data) => {
      console.log('New Price Received:', data);
      setRates({ gold: data.gold, silver: data.silver });
      setLastUpdated(data.timestamp);
      
      // Trigger Green Flash Animation
      setIsBlinking(true);
      if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
      blinkTimeoutRef.current = setTimeout(() => setIsBlinking(false), 1500);
    });

    socket.on('disconnect', () => {
      console.log('Disconnected from Price Server');
      setIsLive(false);
    });

    return () => {
      socket.disconnect(); // Safety: Cleanup connection
      if (blinkTimeoutRef.current) clearTimeout(blinkTimeoutRef.current);
    };
  }, []); // Fix: Empty dependency array to prevent infinite loop

  const calculateDisplayPrice = (product) => {
    const rate = product.material === 'Gold' ? rates.gold : rates.silver;
    
    // Logic: (Weight * Rate * 1.12 making charges) * 1.03 GST
    const withMaking = product.weight * rate * (1 + MAKING_CHARGES_PCT / 100);
    const finalPrice = withMaking * (1 + GST_PCT / 100);

    return finalPrice.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
      style: 'currency',
      currency: 'INR'
    });
  };

  return (
    <div className="min-h-screen">
      {/* NAVBAR */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl bg-white/95 backdrop-blur-md rounded-2xl shadow-xl px-12 h-20 flex items-center justify-between">
        <div className="font-playfair text-3xl font-medium tracking-tight text-aurelian-gold uppercase">Aurelian</div>
        
        <div className="hidden lg:flex items-center gap-10 text-[11px] font-bold tracking-[0.2em] text-zinc-600 uppercase">
          <a href="#" className="border-b-[3px] border-aurelian-gold text-aurelian-gold pb-1 transition-all">Collections</a>
          <a href="#" className="hover:text-black transition-all">New Arrivals</a>
          <a href="#" className="hover:text-black transition-all">Shop</a>
          <a href="#" className="hover:text-black transition-all">About</a>
        </div>

        <div className="flex items-center gap-6 text-zinc-600">
          <div className="flex flex-col items-end mr-4 border-r border-black/5 pr-4">
             <div className="flex items-center gap-1">
                <div className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-accent-green animate-pulse' : 'bg-red-400'}`}></div>
                <span className="text-[9px] font-black tracking-widest">{isLive ? 'SERVERS LIVE' : 'OFFLINE'}</span>
             </div>
             <div className="flex gap-3 text-[10px] font-mono font-bold">
                <span className="text-aurelian-gold">Au(22K): ₹{rates.gold.toFixed(0)}</span>
                <span className="text-zinc-400">Ag: ₹{rates.silver.toFixed(0)}</span>
             </div>
          </div>
          <ShoppingCart size={20} className="cursor-pointer hover:text-black transition-all" />
          <User size={20} className="cursor-pointer hover:text-black transition-all" />
        </div>
      </nav>

      {/* HERO */}
      <section className="relative h-[110vh] overflow-hidden flex items-center bg-aurelian-bg">
        <div className="absolute inset-0 z-0">
          <img 
            src="/images/hero_new.png" 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-90 scale-100"
          />
          <div className="absolute inset-0 bg-linear-to-r from-white/60 via-transparent to-transparent"></div>
        </div>

        <div className="container relative z-10 px-8 mx-auto max-w-7xl pt-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2 }}
            className="max-w-2xl"
          >
             <p className="text-[10px] font-black tracking-[0.4em] text-aurelian-gold uppercase mb-6 drop-shadow-sm">GOLD-API LIVE MONITOR</p>
             <h1 className="font-playfair text-[6rem] leading-[0.9] text-aurelian-text mb-10">
               Live Market <br />
               <span className="text-aurelian-gold italic">Intelligence</span>
             </h1>
             <p className="text-zinc-500 text-lg font-light leading-relaxed mb-12 max-w-md">
               100% Raw prices from the global spot market. Updated every 60 seconds. Inclusive of GST and Making Charges.
             </p>
             <button className="luxury-button">EXPLORE CATALOG</button>
          </motion.div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="py-40 bg-aurelian-bg">
        <div className="container mx-auto px-8 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {INITIAL_PRODUCTS.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="product-card"
              >
                <div className="relative aspect-square overflow-hidden mb-8 bg-[#0a0a0a]">
                  <img 
                    src={p.image} 
                    alt={p.name} 
                    className="w-full h-full object-contain p-6 group-hover:scale-110 transition-all duration-1000"
                  />
                  <div className="absolute top-4 right-4">
                    <button className="p-2 bg-white/10 backdrop-blur-sm rounded-full text-white/50 hover:text-white transition-all">
                      <Heart size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-playfair text-xl mb-3">{p.name}</h3>
                    <p className="font-mono text-[10px] text-zinc-400 font-bold tracking-widest">{p.weight} GRAMS</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className={`px-2 py-1 transition-all duration-500 rounded-sm text-[8px] font-black tracking-widest uppercase ${isBlinking ? 'bg-accent-green text-white scale-110 shadow-lg' : 'bg-aurelian-mint text-aurelian-mint-text'}`}>
                        {isBlinking ? 'NEW UPDATE' : 'SPOT PRICE'}
                    </div>
                    <p className="text-[7px] text-zinc-400 font-bold uppercase tracking-widest leading-none">Last Sync: {lastUpdated || 'SYNCING...'}</p>
                  </div>
                </div>

                <div className={`mb-8 font-playfair text-3xl tracking-tight transition-all duration-700 p-2 rounded-md ${isBlinking ? 'price-update-animate' : 'text-aurelian-gold'}`}>
                   {loading ? "..." : calculateDisplayPrice(p)}
                </div>

                <div className="pt-6 border-t border-black/5 flex flex-col gap-2">
                   <p className="text-[8px] font-black tracking-[0.2em] text-zinc-400 uppercase">12% MAKING + 3% GST INCLUDED</p>
                   <div className="flex justify-between items-center text-[10px] font-bold text-zinc-300">
                      <span>{p.material.toUpperCase()} {p.material === 'Gold' ? '22K' : '925'}</span>
                      <ShoppingCart size={14} className="pointer-events-none" />
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-32 bg-aurelian-light">
        <div className="container mx-auto px-8 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-20">
            <div>
              <div className="font-playfair text-2xl font-medium tracking-tight text-aurelian-gold mb-10 uppercase">Aurelian</div>
              <p className="text-[9px] font-black tracking-[0.3em] text-zinc-400 uppercase leading-[2]">
                 POWERED BY GOLD-API.COM <br />
                 REAL-TIME MARKET TRANSPARENCY. <br />
                 100% VERIFIED CALCULATION.
              </p>
            </div>

            <div>
              <h4 className="text-[10px] font-black tracking-[0.4em] text-zinc-900 uppercase mb-8">DISCOVER</h4>
              <ul className="flex flex-col gap-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                <li><a href="#" className="hover:text-black transition-all">Collections</a></li>
                <li><a href="#" className="hover:text-black transition-all">New Arrivals</a></li>
                <li><a href="#" className="hover:text-black transition-all">Bespoke</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black tracking-[0.4em] text-zinc-900 uppercase mb-8">CLIENT CARE</h4>
              <ul className="flex flex-col gap-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                <li><a href="#" className="hover:text-black transition-all">Gold Exchange</a></li>
                <li><a href="#" className="hover:text-black transition-all">Shipping</a></li>
                <li><a href="#" className="hover:text-black transition-all">Contact</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[10px] font-black tracking-[0.4em] text-zinc-900 uppercase mb-8">NEWSLETTER</h4>
              <div className="relative group">
                <input 
                  type="email" 
                  placeholder="YOUR EMAIL" 
                  className="w-full bg-transparent border-b border-black/10 py-4 text-[10px] font-bold outline-hidden focus:border-aurelian-gold transition-all"
                />
                <button className="absolute right-0 top-1/2 -translate-y-1/2 p-2 hover:text-aurelian-gold transition-all">
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
