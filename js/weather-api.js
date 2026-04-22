/**
 * 天气 API 模块 - 洛阳桥实时天气数据
 * 支持多个天气 API 服务（和风天气、心知天气等）
 */

const WeatherAPI = {
    // API 配置（请替换为你自己的 API Key）
    config: {
        // 和风天气配置 (https://dev.qweather.com/)
        qweather: {
            key: 'YOUR_QWEATHER_KEY', // 替换为你的和风天气 API Key
            location: '101230301', // 泉州 ID（可查 https://github.com/hewhwind/idchina/blob/master/county_code.csv）
            type: 'now' // 实时天气
        },
        // 心知天气配置 (https://www.seniverse.com/)
        seniverse: {
            key: 'YOUR_SENIVERSE_KEY', // 替换为你的心知天气 API Key
            location: 'quanzhou', // 泉州
            language: 'zh-hans'
        }
    },
    
    // 当前使用的 API 提供商
    provider: 'qweather', // 可选：'qweather' 或 'seniverse'
    
    // 缓存数据（避免频繁请求）
    cache: {
        data: null,
        timestamp: 0,
        ttl: 600000 // 缓存有效期 10 分钟
    },
    
    /**
     * 获取实时天气数据
     * @returns {Promise<Object>} 天气数据对象
     */
    async getRealTimeWeather() {
        // 检查缓存
        const now = Date.now();
        if (this.cache.data && (now - this.cache.timestamp) < this.cache.ttl) {
            console.log('🌤️ 使用缓存的天气数据');
            return this.cache.data;
        }
        
        try {
            let weatherData;
            
            if (this.provider === 'qweather') {
                weatherData = await this._fetchQWeather();
            } else if (this.provider === 'seniverse') {
                weatherData = await this._fetchSeniverse();
            } else {
                throw new Error('未知的 API 提供商');
            }
            
            // 更新缓存
            this.cache.data = weatherData;
            this.cache.timestamp = now;
            
            console.log('✅ 天气数据获取成功:', weatherData);
            return weatherData;
            
        } catch (error) {
            console.error('❌ 天气数据获取失败:', error);
            // 返回默认数据（降级方案）
            return this._getDefaultWeather();
        }
    },
    
    /**
     * 获取和风天气数据
     * @private
     */
    async _fetchQWeather() {
        const { key, location, type } = this.config.qweather;
        
        // 检查 API Key 是否配置
        if (key === 'YOUR_QWEATHER_KEY' || !key) {
            console.warn('⚠️ 和风天气 API Key 未配置，使用默认数据');
            return this._getDefaultWeather();
        }
        
        const url = `https://devapi.qweather.com/v7/weather/${type}.json?key=${key}&location=${location}`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`和风天气 API 错误：${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.code !== '200') {
            throw new Error(`和风天气返回错误码：${data.code}`);
        }
        
        const now = data.now;
        return {
            temperature: parseInt(now.temp), // 摄氏度
            feelsLike: parseInt(now.feelsLike), // 体感温度
            icon: now.icon, // 天气图标代码
            text: now.text, // 天气现象文字（晴、多云、雨等）
            windDirection: now.windDir || '无持续风向', // 风向
            windScale: now.windScale || '0', // 风力等级
            humidity: now.humidity || '0', // 相对湿度 (%)
            pressure: now.pressure || '0', // 大气压强 (百帕)
            visibility: now.vis || '0', // 能见度 (km)
            updateTime: now.updateTime // 更新时间
        };
    },
    
    /**
     * 获取心知天气数据
     * @private
     */
    async _fetchSeniverse() {
        const { key, location, language } = this.config.seniverse;
        const url = `https://api.seniverse.com/v3/weather/now.json?key=${key}&location=${location}&language=${language}`;
        
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`心知天气 API 错误：${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.results || !data.results[0]) {
            throw new Error('心知天气数据格式异常');
        }
        
        const now = data.results[0].now;
        return {
            temperature: parseInt(now.temperature),
            feelsLike: parseInt(now.feels_like),
            icon: now.code,
            text: now.text,
            windDirection: now.wind_direction || '无持续风向',
            windScale: now.wind_scale || '0',
            humidity: now.humidity || '0',
            pressure: now.pressure || '0',
            visibility: now.visibility || '0',
            updateTime: now.last_update
        };
    },
    
    /**
     * 默认天气数据（降级方案）
     * @private
     */
    _getDefaultWeather() {
        return {
            temperature: 26,
            feelsLike: 28,
            icon: '100',
            text: '晴',
            windDirection: '东北风',
            windScale: '3',
            humidity: '65',
            pressure: '1013',
            visibility: '10',
            updateTime: new Date().toISOString()
        };
    },
    
    /**
     * 格式化天气描述（用于显示）
     * @param {Object} weather 天气数据
     * @returns {string} 格式化的天气字符串
     */
    formatWeatherDisplay(weather) {
        return `${weather.temperature}°C ${weather.text}`;
    },
    
    /**
     * 格式化风速风向（用于显示）
     * @param {Object} weather 天气数据
     * @returns {string} 格式化的风向字符串
     */
    formatWindDisplay(weather) {
        return `${weather.windDirection}${weather.windScale}级`;
    },
    
    /**
     * 获取天气状态类名（用于样式）
     * @param {string} weatherText 天气现象文字
     * @returns {string} CSS 类名
     */
    getWeatherStatusClass(weatherText) {
        const statusMap = {
            '晴': 'weather-sunny',
            '多云': 'weather-cloudy',
            '阴': 'weather-overcast',
            '小雨': 'weather-rainy',
            '中雨': 'weather-rainy',
            '大雨': 'weather-storm',
            '雷阵雨': 'weather-storm',
            '雪': 'weather-snow'
        };
        return statusMap[weatherText] || 'weather-default';
    }
};

// 导出到全局作用域
window.WeatherAPI = WeatherAPI;
