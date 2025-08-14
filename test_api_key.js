const axios = require('axios');

async function testApiKey() {
  const apiKey = 'sk-ee04b31dd7354bb2b968039e0306a4c2';
  const url = 'https://api.bochaai.com/v1/web-search';
  
  console.log('🔑 测试API Key有效性...');
  console.log('API Key:', apiKey);
  console.log('URL:', url);
  
  try {
    const response = await axios.post(url, {
      query: '测试',
      summary: true,
      freshness: 'noLimit',
      count: 1
    }, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ API Key 有效！');
    console.log('状态码:', response.status);
    console.log('响应数据:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.log('❌ API Key 无效或请求失败');
    console.log('错误信息:', error.message);
    if (error.response) {
      console.log('状态码:', error.response.status);
      console.log('错误响应:', error.response.data);
    }
  }
}

testApiKey(); 