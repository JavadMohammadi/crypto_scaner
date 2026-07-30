// src/config.js
require('dotenv').config();

module.exports = {
  mexc: {
    // آدرس جدید مخصوص فیوچرز
    baseURL: process.env.MEXC_FUTURES_BASE_URL || 'https://contract.mexc.com'
  },
  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID
  },
  scanner: {
    timeframe: 'Min15',
    limit: 100,
    minVolume: 100000,
    rsiPeriod: 14,
    rsiOversold: 30,
    rsiOverbought: 70
  }
};