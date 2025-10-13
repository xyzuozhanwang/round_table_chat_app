const axios = require('axios');

async function testDialogueSync() {
    try {
        console.log('🔍 测试对话卡片同步...');
        
        // 1. 检查对话API
        console.log('\n1. 检查对话API...');
        const dialogueResponse = await axios.get('http://localhost:3002/api/dialogue/recommended-combinations');
        console.log('对话API返回:', dialogueResponse.data.data.length, '个组合');
        
        // 2. 检查配置API
        console.log('\n2. 检查配置API...');
        const configResponse = await axios.get('http://localhost:3002/api/config/stats');
        console.log('配置统计:', configResponse.data.data);
        
        // 3. 检查对话卡片
        console.log('\n3. 检查对话卡片...');
        const cardsResponse = await axios.get('http://localhost:3002/api/config/dialogue-cards');
        console.log('对话卡片:', cardsResponse.data.data);
        
        // 4. 手动触发同步
        console.log('\n4. 手动触发同步...');
        const syncResponse = await axios.post('http://localhost:3002/api/config/sync-dialogue-cards');
        console.log('同步结果:', syncResponse.data);
        
        // 5. 再次检查对话卡片
        console.log('\n5. 同步后检查对话卡片...');
        const cardsAfterResponse = await axios.get('http://localhost:3002/api/config/dialogue-cards');
        console.log('同步后对话卡片:', cardsAfterResponse.data.data);
        
    } catch (error) {
        console.error('❌ 测试失败:', error.message);
        if (error.response) {
            console.error('响应状态:', error.response.status);
            console.error('响应数据:', error.response.data);
        }
    }
}

testDialogueSync();










