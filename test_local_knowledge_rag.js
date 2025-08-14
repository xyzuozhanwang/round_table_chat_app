const LocalKnowledgeRAGService = require('./services/LocalKnowledgeRAGService');

async function testLocalKnowledgeRAG() {
  console.log('🧪 测试本地知识库RAG功能...\n');
  
  // 等待服务初始化
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // 测试1：获取统计信息
  console.log('📊 测试1：获取知识库统计信息');
  console.log('─'.repeat(50));
  try {
    const stats = LocalKnowledgeRAGService.getStatistics();
    console.log('知识库统计信息:', JSON.stringify(stats, null, 2));
  } catch (error) {
    console.error('获取统计信息失败:', error);
  }
  
  // 测试2：获取文件列表
  console.log('\n📁 测试2：获取文件列表');
  console.log('─'.repeat(50));
  try {
    const files = LocalKnowledgeRAGService.getFileList();
    console.log('文件列表:', JSON.stringify(files, null, 2));
  } catch (error) {
    console.error('获取文件列表失败:', error);
  }
  
  // 测试3：搜索功能
  console.log('\n🔍 测试3：搜索功能');
  console.log('─'.repeat(50));
  
  const testQueries = [
    '人工智能发展历史',
    '量子力学的基本原理',
    '波粒二象性',
    '不确定性原理',
    '深度学习',
    '神经网络'
  ];
  
  for (const query of testQueries) {
    console.log(`\n搜索查询: "${query}"`);
    try {
      const results = await LocalKnowledgeRAGService.search(query, 3);
      if (results && results.length > 0) {
        console.log(`✅ 找到 ${results.length} 个相关结果:`);
        results.forEach((result, index) => {
          console.log(`  ${index + 1}. 【${result.fileName}】`);
          console.log(`     相关度: ${(result.score * 100).toFixed(1)}%`);
          console.log(`     内容: ${result.content.substring(0, 100)}...`);
        });
      } else {
        console.log('❌ 未找到相关结果');
      }
    } catch (error) {
      console.error(`搜索失败: ${error.message}`);
    }
  }
  
  // 测试4：获取特定文件内容
  console.log('\n📄 测试4：获取文件内容');
  console.log('─'.repeat(50));
  try {
    const filePath = require('path').join(process.cwd(), 'knowledge_base', '人工智能发展史.md');
    const chunks = await LocalKnowledgeRAGService.getFileContent(filePath);
    console.log(`文件 "人工智能发展史.md" 包含 ${chunks.length} 个文本块`);
    if (chunks.length > 0) {
      console.log('第一个文本块内容:');
      console.log(chunks[0].content.substring(0, 200) + '...');
    }
  } catch (error) {
    console.error('获取文件内容失败:', error);
  }
  
  console.log('\n✅ 本地知识库RAG功能测试完成！');
}

// 运行测试
testLocalKnowledgeRAG().catch(console.error); 