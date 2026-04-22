// 游客足迹滚动屏 - 覆盖版本
document.addEventListener('DOMContentLoaded', function() {
    window.initFootprintMap = function() {
        const scrollContent = document.getElementById('visitorScrollContent');
        if (!scrollContent) return;
        
        const visitorDatabase = {
            countries: [
                { name: '中国', flag: '🇨🇳', cities: ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆', '厦门', '泉州', '福州', '长沙', '郑州'] },
                { name: '美国', flag: '🇺🇸', cities: ['纽约', '洛杉矶', '旧金山', '芝加哥', '波士顿', '西雅图', '休斯顿', '迈阿密'] },
                { name: '英国', flag: '🇬🇧', cities: ['伦敦', '曼彻斯特', '爱丁堡', '伯明翰', '利物浦'] },
                { name: '法国', flag: '🇫🇷', cities: ['巴黎', '里昂', '马赛', '尼斯', '波尔多'] },
                { name: '德国', flag: '🇩🇪', cities: ['柏林', '慕尼黑', '法兰克福', '汉堡', '科隆'] },
                { name: '日本', flag: '🇯🇵', cities: ['东京', '大阪', '京都', '横滨', '名古屋', '福冈'] },
                { name: '韩国', flag: '🇰🇷', cities: ['首尔', '釜山', '济州岛', '仁川'] },
                { name: '澳大利亚', flag: '🇦🇺', cities: ['悉尼', '墨尔本', '布里斯班', '珀斯'] },
                { name: '加拿大', flag: '🇨🇦', cities: ['多伦多', '温哥华', '蒙特利尔', '渥太华'] },
                { name: '新加坡', flag: '🇸🇬', cities: ['新加坡'] },
                { name: '马来西亚', flag: '🇲🇾', cities: ['吉隆坡', '槟城', '马六甲'] },
                { name: '泰国', flag: '🇹🇭', cities: ['曼谷', '清迈', '普吉岛'] },
                { name: '意大利', flag: '🇮🇹', cities: ['罗马', '米兰', '威尼斯', '佛罗伦萨'] },
                { name: '西班牙', flag: '🇪🇸', cities: ['马德里', '巴塞罗那', '塞维利亚'] },
                { name: '荷兰', flag: '🇳🇱', cities: ['阿姆斯特丹', '鹿特丹', '海牙'] },
                { name: '俄罗斯', flag: '🇷🇺', cities: ['莫斯科', '圣彼得堡', '符拉迪沃斯托克'] },
                { name: '巴西', flag: '🇧🇷', cities: ['圣保罗', '里约热内卢'] },
                { name: '印度', flag: '🇮🇳', cities: ['新德里', '孟买', '班加罗尔'] },
                { name: '南非', flag: '🇿🇦', cities: ['开普敦', '约翰内斯堡'] },
                { name: '阿联酋', flag: '🇦🇪', cities: ['迪拜', '阿布扎比'] }
            ],
            actions: ['参观了洛阳桥', '打卡留念', '分享照片', '写下祝福', '了解历史', '体验 VR', '购买文创', '推荐给朋友'],
            names: {
                chinese: ['张伟', '李娜', '王芳', '刘洋', '陈静', '杨帆', '赵敏', '孙丽', '周杰', '吴强', '郑浩', '钱雯', '褚磊', '卫婷', '蒋勇', '沈琳', '韩雪', '谭晶', '邹杰', '熊磊'],
                western: ['Emma', 'Liam', 'Olivia', 'Noah', 'Ava', 'Oliver', 'Isabella', 'Elijah', 'Sophia', 'James', 'Mia', 'Benjamin', 'Charlotte', 'Lucas', 'Amelia'],
                japanese: ['美咲', '翔太', '结衣', '大翔', '葵', '湊', '樱', '莲'],
                korean: ['지은', '민수', '서연', '준호', '수진', '현우']
            }
        };
        
        function generateVisitorRecord() {
            const country = visitorDatabase.countries[Math.floor(Math.random() * visitorDatabase.countries.length)];
            const city = country.cities[Math.floor(Math.random() * country.cities.length)];
            let name;
            if (country.name === '中国') {
                name = visitorDatabase.names.chinese[Math.floor(Math.random() * visitorDatabase.names.chinese.length)];
            } else if (country.name === '日本') {
                name = visitorDatabase.names.japanese[Math.floor(Math.random() * visitorDatabase.names.japanese.length)];
            } else if (country.name === '韩国') {
                name = visitorDatabase.names.korean[Math.floor(Math.random() * visitorDatabase.names.korean.length)];
            } else {
                name = visitorDatabase.names.western[Math.floor(Math.random() * visitorDatabase.names.western.length)];
            }
            const action = visitorDatabase.actions[Math.floor(Math.random() * visitorDatabase.actions.length)];
            const minutesAgo = Math.floor(Math.random() * 59) + 1;
            const isVip = Math.random() < 0.15;
            const hasPhoto = Math.random() < 0.25;
            return { name, country: country.name, city, flag: country.flag, action, time: `${minutesAgo}分钟前`, isVip, hasPhoto };
        }
        
        function createVisitorCard(visitor) {
            const card = document.createElement('div');
            card.className = 'visitor-item';
            card.innerHTML = `<div class="visitor-flag">${visitor.flag}</div><div class="visitor-info"><div class="visitor-name">${visitor.name} ${visitor.isVip ? '<span class="visitor-action vip">⭐ VIP</span>' : ''}${visitor.hasPhoto ? '<span class="visitor-action photo">📷 拍照</span>' : ''}</div><div class="visitor-location">📍 ${visitor.city}, ${visitor.country} · ${visitor.action}</div></div><div class="visitor-time">${visitor.time}</div>`;
            return card;
        }
        
        function updateStats() {
            const onlineCount = document.getElementById('onlineCount');
            const countryCount = document.getElementById('countryCount');
            const todayCount = document.getElementById('todayCount');
            if (onlineCount) {
                const baseOnline = 2160;
                const fluctuation = Math.floor(Math.random() * 100) - 50;
                onlineCount.textContent = (baseOnline + fluctuation).toLocaleString();
            }
            if (countryCount) {
                const baseCountries = 89;
                const change = Math.random() < 0.3 ? 1 : 0;
                countryCount.textContent = (baseCountries + change).toString();
            }
            if (todayCount) {
                const baseToday = 15.6;
                const increment = (Math.random() * 0.1).toFixed(1);
                todayCount.textContent = (baseToday + parseFloat(increment)).toFixed(1) + '万';
            }
        }
        
        function addVisitorRecord() {
            const visitor = generateVisitorRecord();
            const card = createVisitorCard(visitor);
            scrollContent.insertBefore(card, scrollContent.firstChild);
            while (scrollContent.children.length > 15) {
                scrollContent.removeChild(scrollContent.lastChild);
            }
            setTimeout(() => {
                card.style.opacity = '1';
            }, 50);
        }
        
        for (let i = 0; i < 8; i++) {
            addVisitorRecord();
        }
        
        setInterval(addVisitorRecord, 2500);
        setInterval(updateStats, 5000);
        
        let scrollPosition = 0;
        function autoScroll() {
            if (scrollContent.children.length > 5) {
                scrollPosition += 0.5;
                if (scrollPosition >= scrollContent.scrollHeight / 2) {
                    scrollPosition = 0;
                }
                scrollContent.scrollTop = scrollPosition;
            }
            requestAnimationFrame(autoScroll);
        }
        
        autoScroll();
        console.log('✅ 游客足迹滚动屏已启动（覆盖版本）');
    };
    
    // 立即调用
    if (typeof initFootprintMap === 'function') {
        initFootprintMap();
    }
});
