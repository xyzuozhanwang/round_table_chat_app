const WebSearchService = require('./services/WebSearchService');

async function testBochaAPI() {
  console.log('🧪 测试修复后的博查API...\n');
  
  const searchService = new WebSearchService();
  
  // 测试查询
  const testQuery = '阿里巴巴2024年的ESG报告';
  console.log(`🔍 测试查询: "${testQuery}"`);
  
  try {
    const results = await searchService.search(testQuery, 5);
    
    if (results && results.length > 0) {
      console.log(`✅ 搜索成功，获得 ${results.length} 个结果:`);
      results.forEach((result, index) => {
        console.log(`\n${index + 1}. ${result.title}`);
        console.log(`   来源: ${result.source}`);
        console.log(`   摘要: ${result.snippet.substring(0, 150)}...`);
        if (result.url) {
          console.log(`   URL: ${result.url}`);
        }
      });
    } else {
      console.log('❌ 未获得搜索结果');
    }
  } catch (error) {
    console.error('❌ 搜索失败:', error.message);
    if (error.response) {
      console.error('错误详情:', error.response.status, error.response.data);
    }
  }
}

// 运行测试
testBochaAPI().catch(console.error); 