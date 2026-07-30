// src/index.js
const MexcClient = require('./mexc/client');
const SignalDetector = require('./filters/signal');
const TelegramNotifier = require('./telegram/notifier');
const config = require('./config');

class Scanner {
  constructor() {
    this.mexc = new MexcClient();
    this.telegram = new TelegramNotifier();
  }

  async scan() {
    console.log('🔍 Starting scan...');
    
    // ۱. دریافت لیست ارزها
    const symbols = await this.mexc.getAllSymbols();

    console.log(`📈 Found ${symbols.length} symbols`);

    // ۲. اسکن هر ارز
    for (const symbol of symbols) {
      try {
        // دریافت کندل‌ها
        const candles = await this.mexc.getKlines(
          symbol, 
          config.scanner.timeframe, 
          config.scanner.limit
        ); 
        
        if (!candles) continue;

        // تحلیل و تشخیص سیگنال
        const analysis = SignalDetector.analyze(candles);
        // console.log(analysis);
        
        // ارسال سیگنال قوی به تلگرام
        if (analysis && analysis.isStrong) {
          this.telegram.sendSignal(symbol, analysis);
        }

        // جلوگیری از Rate Limit
        await this.sleep(100);
        
      } catch (error) {
        console.error(`Error scanning ${symbol}:`, error);
      }
    }

    console.log('✅ Scan completed!');
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // اجرای مداوم اسکنر
  startLoop() {
    this.scan();
    setInterval(() => {
      console.log("start")
      this.scan();
      console.log("end")
    }, 15 * 60 * 1000); // هر ۱۵ دقیقه
  }
}

// اجرا
const scanner = new Scanner();
scanner.startLoop();