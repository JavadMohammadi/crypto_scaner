// src/filters/signal.js
const IndicatorCalculator = require('../indicators/calculator');
const PatternDetector = require('../indicators/patterns');

class SignalDetector {
  static analyze(candles) {
    if (!candles || candles.length < 30) return null;

    const closes = candles.map(c => c.close);
    const rsi = IndicatorCalculator.calculateRSI(closes);
    const volume = IndicatorCalculator.calculateVolume(candles);
    const divergence = IndicatorCalculator.detectDivergence(closes, rsi);
    const isSpike = IndicatorCalculator.detectSpike(candles);
    
    const bos = PatternDetector.detectBOS(candles);
    const choch = PatternDetector.detectCHOCH(candles);
    const orderBlock = PatternDetector.detectOrderBlock(candles);
    const fvg = PatternDetector.detectFVG(candles);

    // جمع‌بندی سیگنال‌ها
    const signals = {
      rsi: rsi,
      rsiSignal: rsi < 30 ? 'oversold' : rsi > 70 ? 'overbought' : 'neutral',
      volume: volume,
      divergence: divergence,
      spike: isSpike,
      bos: bos,
      choch: choch,
      orderBlock: orderBlock,
      fvg: fvg
    };

    // امتیازدهی برای تشخیص کیفیت سیگنال
    let score = 0;
    if (bos) score += 1;
    if (choch) score += 1;
    if (orderBlock) score += 1;
    if (fvg) score += 1;
    if (divergence) score += 1;
    if (volume.isHigh) score += 1;
    if (isSpike) score += 0.5;

    return {
      ...signals,
      score: score,
      isStrong: score >= 3 // حداقل ۴ نشانگر برای سیگنال قوی
    };
  }
}

module.exports = SignalDetector;