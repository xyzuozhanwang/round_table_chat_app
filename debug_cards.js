// 临时调试脚本：监控卡片变化
const axios = require('axios');

async function monitorCards() {
    console.log('🔍 开始监控对话卡片变化...\n');
    
    let previousCount = 0;
    
    setInterval(async () => {
        try {
            const response = await axios.get('http://localhost:3002/api/config/cards/list');
            const currentCount = response.data.data.length;
            const customCards = response.data.data.filter(card => card.source === 'custom');
            
            if (currentCount !== previousCount) {
                console.log(`📊 卡片数量变化: ${previousCount} → ${currentCount}`);
                console.log(`🎨 自定义卡片: ${customCards.length}个`);
                customCards.forEach(card => {
                    console.log(`   - ${card.name} (ID: ${card.id})`);
                });
                console.log('');
                previousCount = currentCount;
            }
        } catch (error) {
            console.error('❌ 监控出错:', error.message);
        }
    }, 2000); // 每2秒检查一次
}

// 首次检查当前状态
async function checkCurrentState() {
    try {
        const response = await axios.get('http://localhost:3002/api/config/cards/list');
        const cards = response.data.data;
        const customCards = cards.filter(card => card.source === 'custom');
        
        console.log(`📊 当前卡片总数: ${cards.length}`);
        console.log(`🎨 自定义卡片: ${customCards.length}个`);
        customCards.forEach(card => {
            console.log(`   - ${card.name} (ID: ${card.id})`);
        });
        console.log('');
        
        return cards.length;
    } catch (error) {
        console.error('❌ 获取当前状态失败:', error.message);
        return 0;
    }
}

// 启动监控
checkCurrentState().then(count => {
    console.log('现在请在配置页面添加新卡片，我会实时监控变化...\n');
    monitorCards();
});










