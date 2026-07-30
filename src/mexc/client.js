// src/mexc/client.js
const axios = require('axios');
const config = require('../config');

class MexcClient {
    constructor() {
        this.baseURL = config.mexc.baseURL || 'https://contract.mexc.com';
        this.client = axios.create({ baseURL: this.baseURL });
    }

    // دریافت لیست قراردادهای فیوچرز فعال
    async getAllSymbols() {
        try {
            console.log("start recive symbols");
            
            const response = await this.client.get('/api/v1/contract/detail');

            // لاگ گرفتن از اولین قرارداد برای دیدن ساختار کامل
            if (response.data.data?.length > 0) {
                const sample = response.data.data[0];
                console.log('🔍 Sample contract keys:', Object.keys(sample));
                console.log('🔍 Sample contract state:', sample.state, sample.status);
            }

            // فعلاً همه _USDT را برگردان
            const symbols = response.data.data
                .filter(contract => contract.symbol.endsWith('_USDT'))
                .map(contract => contract.symbol);

            console.log(`✅ Found ${symbols.length} USDT futures symbols`);
            return symbols;
        } catch (error) {
            console.error('Error fetching futures symbols:', error);
            return [];
        }
    }

    // دریافت کندل‌های فیوچرز (فرمت symbol با آندرلاین: BTC_USDT)
    async getKlines(symbol, interval = 'Min15', limit = 100) {
        try {
            // ✅ symbol را در مسیر (Path) قرار می‌دهیم
            const response = await this.client.get(`/api/v1/contract/kline/${symbol}`, {
                params: {
                    interval: interval,
                    limit: limit
                }
            });
            const fullUrl = `${this.baseURL}/api/v1/contract/kline/${symbol}?interval=${interval}&limit=${limit}`;
            console.log('🌐 Full URL:', fullUrl);
            if (!response.data.success) {
                console.error(`API error for ${symbol}:`, response.data);
                return null;
            }

            const data = response.data.data;
            if (!data || !data.time || data.time.length === 0) {
                console.warn(`No kline data for ${symbol}`);
                return null;
            }

            // ساختار پاسخ: data شامل آرایه‌های time, open, close, high, low, vol است
            return data.time.map((time, index) => ({
                time: time,
                open: parseFloat(data.open[index]),
                high: parseFloat(data.high[index]),
                low: parseFloat(data.low[index]),
                close: parseFloat(data.close[index]),
                volume: parseFloat(data.vol[index])
            }));
        } catch (error) {
            console.error(`Error fetching klines for ${symbol}:`, error);
            return null;
        }
    }
}

module.exports = MexcClient;
