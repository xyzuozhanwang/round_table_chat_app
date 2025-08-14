const WebSearchService = require('./services/WebSearchService');

async function testBochaLogs() {
  console.log('🧪 测试博查日志输出...\n');
  
  const searchService = new WebSearchService();
  
  // 测试查询
  const testQuery = '埃隆马斯克传记作者';
  console.log(`🔍 测试查询: "${testQuery}"`);
  
  try {
    const results = await searchService.search(testQuery, 3);
    
    if (results && results.length > 0) {
      console.log(`\n✅ 搜索成功，获得 ${results.length} 个结果:`);
      results.forEach((result, index) => {
        console.log(`\n${index + 1}. ${result.title}`);
        console.log(`   来源: ${result.source}`);
        console.log(`   摘要: ${result.snippet.substring(0, 100)}...`);
        if (result.url) {
          console.log(`   URL: ${result.url}`);
        }
      });
    } else {
      console.log('❌ 未获得搜索结果');
    }
  } catch (error) {
    console.error('❌ 搜索失败:', error.message);
  }
}

// 运行测试
testBochaLogs().catch(console.error); 