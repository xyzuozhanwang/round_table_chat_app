const axios = require('axios');

async function testSimpleDialogue() {
  try {
    console.log('🔍 测试简单对话功能...\n');
    
    const baseUrl = 'http://localhost:3001';
    
    // 1. 初始化对话
    console.log('1️⃣ 初始化对话...');
    const initResponse = await axios.post(`${baseUrl}/api/dialogue/initialize`, {
      characterIds: ["达芬奇"],
      topic: "简单测试"
    });
    
    if (initResponse.data.success) {
      const sessionId = initResponse.data.data.sessionId;
      console.log('✅ 对话初始化成功，会话ID:', sessionId);
      
      // 2. 生成回应
      console.log('\n2️⃣ 生成回应...');
      const response = await axios.post(`${baseUrl}/api/dialogue/generate-response`, {
        sessionId: sessionId,
        userInput: "你好，请简单介绍一下自己"
      });
      
      if (response.data.success) {
        console.log('✅ 回应生成成功!');
        console.log('内容:', response.data.data.content);
        console.log('思考过程:', response.data.data.thinkingProcess);
        console.log('知识来源:', response.data.data.knowledgeSource);
      } else {
        console.log('❌ 回应生成失败:', response.data.error);
      }
    } else {
      console.log('❌ 对话初始化失败:', initResponse.data.error);
    }
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
testSimpleDialogue();









