// src/indicators/calculator.js
const { calcRSI } = require('@stratchai/indicators');

class IndicatorCalculator {
  static calculateRSI(closes, period = 14) {
    return calcRSI(closes, period);
  }

  static calculateVolume(candles) {
    const totalVolume = candles.reduce((sum, c) => sum + c.volume, 0);
    const avgVolume = totalVolume / candles.length;
    const lastVolume = candles[candles.length - 1].volume;
    return {
      average: avgVolume,
      last: lastVolume,
      isHigh: lastVolume > avgVolume * 2 // حجم بالا: ۲ برابر میانگین
    };
  }

  static detectDivergence(closes, rsiValues) {
    // تشخیص واگرایی منفی یا مثبت RSI
    const len = closes.length;
    if (len < 20) return null;

    const lastPrice = closes[len - 1];
    const prevPrice = closes[len - 5];
    const lastRsi = rsiValues[rsiValues.length - 1];
    const prevRsi = rsiValues[rsiValues.length - 5];

    // واگرایی منفی: قیمت بالا رفته ولی RSI پایین آمده
    if (lastPrice > prevPrice && lastRsi < prevRsi) {
      return 'negative';
    }
    // واگرایی مثبت: قیمت پایین آمده ولی RSI بالا رفته
    if (lastPrice < prevPrice && lastRsi > prevRsi) {
      return 'positive';
    }
    return null;
  }

  static detectSpike(candles) {
    // تشخیص حرکت اسپایک: کندل با بدنه‌ی بسیار بزرگ
    const last = candles[candles.length - 1];
    const prev = candles[candles.length - 2];
    if (!prev) return false;

    const lastBody = Math.abs(last.close - last.open);
    const prevBody = Math.abs(prev.close - prev.open);
    const avgBody = candles.slice(-10).reduce((sum, c) => 
      sum + Math.abs(c.close - c.open), 0) / 10;

    return lastBody > avgBody * 3; // ۳ برابر میانگین
  }
}

module.exports = IndicatorCalculator;