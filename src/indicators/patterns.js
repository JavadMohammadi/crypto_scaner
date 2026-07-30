// src/indicators/patterns.js
class PatternDetector {
  static detectBOS(candles) {
    // Break of Structure: شکستن ساختار صعودی یا نزولی
    if (candles.length < 10) return false;
    
    const highs = candles.map(c => c.high);
    const lows = candles.map(c => c.low);
    const lastHigh = highs[highs.length - 1];
    const prevHigh = highs[highs.length - 2];
    
    // بررسی شکستن سقف قبلی در روند صعودی
    const lastSwingHigh = Math.max(...highs.slice(-5, -1));
    if (lastHigh > lastSwingHigh && lastHigh > prevHigh) {
      return 'bullish';
    }
    
    // بررسی شکستن کف قبلی در روند نزولی
    const lastSwingLow = Math.min(...lows.slice(-5, -1));
    if (lastSwingLow < lows[lows.length - 2]) {
      return 'bearish';
    }
    return false;
  }

  static detectCHOCH(candles) {
    // Change of Character: تغییر روند
    if (candles.length < 15) return false;
    
    const closes = candles.map(c => c.close);
    const last5 = closes.slice(-5);
    const prev5 = closes.slice(-10, -5);
    
    const lastTrend = this.getTrend(last5);
    const prevTrend = this.getTrend(prev5);
    
    if (lastTrend && prevTrend && lastTrend !== prevTrend) {
      return lastTrend; // 'bullish' یا 'bearish'
    }
    return false;
  }

  static getTrend(values) {
    if (values.length < 2) return null;
    const changes = values.slice(1).map((v, i) => v - values[i]);
    const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
    return avgChange > 0 ? 'bullish' : avgChange < 0 ? 'bearish' : null;
  }

  static detectOrderBlock(candles) {
    // Order Block: آخرین کندل مخالف قبل از حرکت قوی
    if (candles.length < 5) return null;
    
    const last = candles[candles.length - 1];
    const prev = candles[candles.length - 2];
    const body = Math.abs(last.close - last.open);
    const prevBody = Math.abs(prev.close - prev.open);
    
    // کندل فعلی بدنه‌ی بزرگ و کندل قبلی مخالف دارد
    if (body > prevBody * 2) {
      const isBullish = last.close > last.open;
      return {
        type: isBullish ? 'bullish' : 'bearish',
        high: isBullish ? prev.high : prev.low,
        low: isBullish ? prev.low : prev.high
      };
    }
    return null;
  }

  static detectFVG(candles) {
    // Fair Value Gap: شکاف قیمتی بین کندل‌ها
    if (candles.length < 3) return null;
    
    const c1 = candles[candles.length - 3];
    const c2 = candles[candles.length - 2];
    const c3 = candles[candles.length - 1];
    
    // FVG صعودی: پایین‌ترین c2 > بالاترین c3
    if (c2.low > c3.high) {
      return { type: 'bullish', top: c2.low, bottom: c3.high };
    }
    // FVG نزولی: بالاترین c2 < پایین‌ترین c3
    if (c2.high < c3.low) {
      return { type: 'bearish', top: c3.low, bottom: c2.high };
    }
    return null;
  }
}

module.exports = PatternDetector;