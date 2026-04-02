const axios = require('axios');
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function testRaw() {
  try {
    const res = await axios.get('https://api.gold-api.com/price/XAU/INR');
    console.log('Raw Gold API Response:', res.data);
  } catch (e) {
    console.log('Error:', e.message);
  }
}
testRaw();
