const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');

// SSL Bypass for environment compatibility
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const app = express();
// Allowed Origins (Render will need to talk to Vercel)
app.use(cors({
  origin: "*", 
  methods: ["GET", "POST"]
}));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// --- CONSTANTS ---
const UPDATE_INTERVAL_SEC = 60; 
const GOLD_22K_MULTIPLIER = 0.916; 
const OUNCE_TO_GRAM = 31.1035;
const USD_TO_INR = 83.33; 

// --- STATE ---
let BASE_GOLD_PRICE = 6380; 
let BASE_SILVER_PRICE = 85; 
let lastApiFetch = "Never";

// --- GLOBAL MARKET SYNC (USD BASED) ---
const syncMarketData = async () => {
  try {
    console.log('Syncing with Global Spot Market (XAU/USD, XAG/USD)...');
    const goldRes = await axios.get('https://api.gold-api.com/price/XAU/USD');
    const silverRes = await axios.get('https://api.gold-api.com/price/XAG/USD');

    if (goldRes.data && silverRes.data) {
      const goldUSDPerOunce = goldRes.data.price;
      const goldINRPerGram = (goldUSDPerOunce * USD_TO_INR) / OUNCE_TO_GRAM;
      BASE_GOLD_PRICE = goldINRPerGram * GOLD_22K_MULTIPLIER;
      
      const silverUSDPerOunce = silverRes.data.price;
      BASE_SILVER_PRICE = (silverUSDPerOunce * USD_TO_INR) / OUNCE_TO_GRAM;
      
      lastApiFetch = new Date().toLocaleTimeString();
      console.log(`[MARKET SYNC SUCCESS] Au(22K): ₹${BASE_GOLD_PRICE.toFixed(2)}, Ag: ₹${BASE_SILVER_PRICE.toFixed(2)}`);
      
      io.emit('priceUpdate', {
        gold: BASE_GOLD_PRICE,
        silver: BASE_SILVER_PRICE,
        timestamp: lastApiFetch,
        isLive: true,
        source: 'Real-time Market'
      });
    }
  } catch (error) {
    console.error('[SYNC ERROR]', error.message);
  }
};

// Start
syncMarketData();
setInterval(syncMarketData, UPDATE_INTERVAL_SEC * 1000);

// --- SOCKET LOGIC ---
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  socket.emit('priceUpdate', {
    gold: BASE_GOLD_PRICE,
    silver: BASE_SILVER_PRICE,
    timestamp: lastApiFetch,
    isLive: true,
    source: 'Market Monitor'
  });
});

// Use process.env.PORT for Render
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`100% RAW Gold-API Backend Server running on port ${PORT}`);
});
