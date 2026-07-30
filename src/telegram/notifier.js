// src/telegram/notifier.js
const TelegramBot = require('node-telegram-bot-api');
const config = require('../config');
const TOKEN = '287297957:NGSck-whs_xD0g7rK6d5Zi6aO0T60yhQdEM';

class TelegramNotifier {
  constructor() {
    // this.bot = new TelegramBot(config.telegram.token, { polling: false });
    this.bot = new TelegramBot(TOKEN, {
      polling: true,
      baseApiUrl: 'https://tapi.bale.ai'  // آدرس API پیام‌رسان بله
    });
    this.chatId = 301081020;
  }

  // تابع تبدیل نام ارز به فرمت تردینگ‌ویو
  getTradingViewSymbol(symbol) {
    // حذف آندرلاین و اضافه کردن .P برای فیوچرز
    const cleanSymbol = symbol.replace('_', '');
    return `${cleanSymbol}.P`;
  }

  sendSignal(symbol, analysis) {
    if (!analysis.isStrong) return;

    // ساخت لینک تردینگ‌ویو
    const tvSymbol = this.getTradingViewSymbol(symbol);
    const tvLink = `https://www.tradingview.com/chart/?symbol=${tvSymbol}`;

    let message = `📊 <b>${symbol}</b> - سیگنال جدید!\n\n`;
    message += `🔹 RSI: ${analysis.rsi?.toFixed(2)} (${analysis.rsiSignal})\n`;
    message += `🔹 حجم: ${analysis.volume.last.toFixed(0)} (${analysis.volume.isHigh ? '✅ بالا' : '❌ معمولی'})\n`;
    message += `🔹 BOS: ${analysis.bos ? '✅' : '❌'}\n`;
    message += `🔹 CHOCH: ${analysis.choch ? '✅' : '❌'}\n`;
    message += `🔹 Order Block: ${analysis.orderBlock ? '✅' : '❌'}\n`;
    message += `🔹 FVG: ${analysis.fvg ? '✅' : '❌'}\n`;
    message += `🔹 واگرایی RSI: ${analysis.divergence || '❌'}\n`;
    message += `🔹 اسپایک: ${analysis.spike ? '✅' : '❌'}\n`;
    message += `\n⭐ امتیاز سیگنال: ${analysis.score}/6.5`;
    message += `\n\n<a href="${tvLink}">📈 مشاهده در تردینگ‌ویو</a>`;

    this.bot.sendMessage(this.chatId, message, { 
      parse_mode: 'HTML',
      disable_web_page_preview: false // لینک پیش‌نمایش داشته باشد
    })
    .then(() => console.log(`✅ Signal sent for ${symbol}`))
    .catch(err => console.error('Telegram error:', err));
  }

  sendError(error) {
    const message = `⚠️ خطا در اسکنر: ${error.message}`;
    this.bot.sendMessage(this.chatId, message, { parse_mode: 'HTML' })
      .catch(() => {});
  }
}

module.exports = TelegramNotifier;