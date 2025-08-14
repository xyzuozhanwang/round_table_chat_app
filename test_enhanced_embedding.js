const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/enhanced-knowledge-rag';

async function testEnhancedEmbedding() {
  console.log('🚀 开始测试增强版 Embedding 功能...\n');

  try {
    // 1. 测试 embedding 功能
    console.log('1️⃣ 测试 Embedding 功能...');
    const embeddingTest = await axios.post(`${BASE_URL}/test-embedding`, {
      text: '人工智能是计算机科学的一个分支，致力于创建能够执行通常需要人类智能的任务的系统。'
    });
    
    if (embeddingTest.data.success) {
      console.log('✅ Embedding 测试成功');
      console.log(`   文本: ${embeddingTest.data.data.text}`);
      console.log(`   向量维度: ${embeddingTest.data.data.embeddingLength}`);
      console.log(`   模型信息: ${embeddingTest.data.data.modelInfo.modelName}`);
    } else {
      console.log('❌ Embedding 测试失败');
    }

    // 2. 获取统计信息
    console.log('\n2️⃣ 获取知识库统计信息...');
    const stats = await axios.get(`${BASE_URL}/statistics`);
    
    if (stats.data.success) {
      console.log('✅ 统计信息获取成功');
      console.log(`   文件数量: ${stats.data.data.fileCount}`);
      console.log(`   文本块数量: ${stats.data.data.chunkCount}`);
      console.log(`   嵌入向量数量: ${stats.data.data.embeddingCount}`);
      console.log(`   使用 Embedding: ${stats.data.data.useEmbedding}`);
    } else {
      console.log('❌ 统计信息获取失败');
    }

    // 3. 测试不同搜索方法
    console.log('\n3️⃣ 测试不同搜索方法...');
    
    const searchQueries = [
      '人工智能的发展历程',
      '量子力学的基本原理',
      '马斯克对AI的看法'
    ];

    for (const query of searchQueries) {
      console.log(`\n   搜索查询: "${query}"`);
      
      // 测试 embedding 搜索
      try {
        const embeddingResults = await axios.post(`${BASE_URL}/search`, {
          query: query,
          method: 'embedding',
          maxResults: 3
        });
        
        if (embeddingResults.data.success) {
          console.log(`   ✅ Embedding 搜索: 找到 ${embeddingResults.data.data.totalResults} 个结果`);
          embeddingResults.data.data.results.forEach((result, index) => {
            console.log(`      ${index + 1}. ${result.fileName} (分数: ${result.score.toFixed(3)})`);
          });
        }
      } catch (error) {
        console.log(`   ❌ Embedding 搜索失败: ${error.message}`);
      }

      // 测试 NLP 搜索
      try {
        const nlpResults = await axios.post(`${BASE_URL}/search`, {
          query: query,
          method: 'nlp',
          maxResults: 3
        });
        
        if (nlpResults.data.success) {
          console.log(`   ✅ NLP 搜索: 找到 ${nlpResults.data.data.totalResults} 个结果`);
          nlpResults.data.data.results.forEach((result, index) => {
            console.log(`      ${index + 1}. ${result.fileName} (分数: ${result.score.toFixed(3)})`);
          });
        }
      } catch (error) {
        console.log(`   ❌ NLP 搜索失败: ${error.message}`);
      }

      // 测试混合搜索
      try {
        const hybridResults = await axios.post(`${BASE_URL}/search`, {
          query: query,
          method: 'hybrid',
          maxResults: 3
        });
        
        if (hybridResults.data.success) {
          console.log(`   ✅ 混合搜索: 找到 ${hybridResults.data.data.totalResults} 个结果`);
          hybridResults.data.data.results.forEach((result, index) => {
            console.log(`      ${index + 1}. ${result.fileName} (分数: ${result.score.toFixed(3)})`);
          });
        }
      } catch (error) {
        console.log(`   ❌ 混合搜索失败: ${error.message}`);
      }
    }

    // 4. 测试搜索方法设置
    console.log('\n4️⃣ 测试搜索方法设置...');
    
    const methods = ['embedding', 'nlp', 'hybrid'];
    for (const method of methods) {
      try {
        const setMethod = await axios.post(`${BASE_URL}/search-method`, { method });
        if (setMethod.data.success) {
          console.log(`   ✅ 设置搜索方法为: ${method}`);
        }
        
        const getMethod = await axios.get(`${BASE_URL}/search-method`);
        if (getMethod.data.success) {
          console.log(`   ✅ 当前搜索方法: ${getMethod.data.data.method}`);
        }
      } catch (error) {
        console.log(`   ❌ 设置搜索方法失败: ${error.message}`);
      }
    }

    // 5. 获取文件列表
    console.log('\n5️⃣ 获取文件列表...');
    try {
      const files = await axios.get(`${BASE_URL}/files`);
      if (files.data.success) {
        console.log('✅ 文件列表获取成功');
        files.data.data.forEach((file, index) => {
          console.log(`   ${index + 1}. ${file.name} (${file.chunkCount} 个块, ${file.size} 字符)`);
        });
      }
    } catch (error) {
      console.log(`❌ 获取文件列表失败: ${error.message}`);
    }

    console.log('\n🎉 增强版 Embedding 功能测试完成！');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 请确保服务器正在运行: npm start');
    }
  }
}

// 运行测试
testEnhancedEmbedding(); 