const axios = require('axios');

async function testKimiAPI() {
  try {
    console.log('🔍 测试 Kimi API 调用...\n');
    
    const config = {
      enabled: true,
      apiKey: "sk-CmpIZu2gL9NdAV0kEc7anNsnZwFn8OW2z0tIDDYnmbCRSvY1",
      baseUrl: "https://api.moonshot.cn/v1",
      model: "moonshot-v1-8k",
      timeout: "30000",
      maxTokens: 2000,
      temperature: 0.7
    };
    
    console.log('📋 使用配置:', JSON.stringify(config, null, 2));
    
    // 测试简单的对话
    const requestBody = {
      model: config.model,
      messages: [
        {
          role: 'system',
          content: '你是一个友好的AI助手。'
        },
        {
          role: 'user',
          content: '你好，请简单介绍一下自己。'
        }
      ],
      max_tokens: 100,
      temperature: config.temperature
    };
    
    console.log('\n📤 发送请求到:', `${config.baseUrl}/chat/completions`);
    console.log('请求体:', JSON.stringify(requestBody, null, 2));
    
    const response = await axios.post(
      `${config.baseUrl}/chat/completions`,
      requestBody,
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: parseInt(config.timeout) || 30000
      }
    );
    
    console.log('\n✅ API 调用成功!');
    console.log('响应状态:', response.status);
    console.log('响应头:', JSON.stringify(response.headers, null, 2));
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    
    // 解析响应内容
    const content = response.data.choices?.[0]?.message?.content?.trim();
    if (content) {
      console.log('\n📝 解析的内容:', content);
    } else {
      console.log('\n⚠️ 响应内容为空或格式不正确');
      console.log('完整响应结构:', JSON.stringify(response.data, null, 2));
    }
    
  } catch (error) {
    console.error('❌ API 调用失败:', error.message);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
    }
    if (error.request) {
      console.error('请求错误:', error.request);
    }
  }
}

// 运行测试
testKimiAPI();
