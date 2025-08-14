const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api/dialogue';

async function testEnhancedDialogue() {
  console.log('🚀 开始测试增强版对话功能...\n');

  try {
    // 1. 初始化对话
    console.log('1️⃣ 初始化对话...');
    const initResponse = await axios.post(`${BASE_URL}/initialize`, {
      characterIds: ['687c7948672dbebf9931018f', '687c7948672dbebf99310183'], // 马斯克和爱因斯坦
      topic: '人工智能的未来发展'
    });
    
    if (initResponse.data.success) {
      const sessionId = initResponse.data.data.sessionId;
      console.log('✅ 对话初始化成功，会话ID:', sessionId);
  
      // 2. 测试不同场景的对话
      const testScenarios = [
        {
          name: '基础问题测试',
          userInput: '人工智能会对人类产生什么影响？',
          expectedFeatures: ['语境分析', '知识库检索', '人物特色回复']
        },
        {
          name: '点名对话测试',
          userInput: '马斯克，你对特斯拉的自动驾驶技术有什么看法？',
          expectedFeatures: ['点名检测', '专业领域匹配', '语义搜索']
        },
        {
          name: '技术深度问题',
          userInput: '量子计算在机器学习中的应用前景如何？',
          expectedFeatures: ['技术关键词提取', '多知识源融合', '思维模式体现']
        },
        {
          name: '历史对比问题',
          userInput: '爱因斯坦，你觉得现代物理学的发展方向如何？',
          expectedFeatures: ['历史背景', '专业对比', '个人观点']
        },
        {
          name: '开放性问题',
          userInput: '你们认为人类文明的未来会怎样？',
          expectedFeatures: ['多角度思考', '哲学思辨', '预测分析']
        }
      ];

      for (const scenario of testScenarios) {
        console.log(`\n2️⃣ 测试场景: ${scenario.name}`);
        console.log(`   用户输入: "${scenario.userInput}"`);
        console.log(`   预期功能: ${scenario.expectedFeatures.join('、')}`);
        
        try {
          const response = await axios.post(`${BASE_URL}/generate-response`, {
            sessionId: sessionId,
            userInput: scenario.userInput
          });
          
          if (response.data.success) {
            const result = response.data.data;
            console.log('   ✅ 对话生成成功');
            console.log(`   发言者: ${result.speaker}`);
            console.log(`   回复内容: ${result.content.substring(0, 100)}...`);
            console.log(`   思维过程: ${result.thinkingProcess}`);
            console.log(`   知识来源: ${result.knowledgeSource}`);
            
            // 检查是否包含预期功能
            const content = result.content.toLowerCase();
            const knowledgeSource = result.knowledgeSource.toLowerCase();
            
            if (knowledgeSource.includes('语义知识库') || knowledgeSource.includes('本地知识库') || knowledgeSource.includes('网络搜索')) {
              console.log('   ✅ 多知识源融合功能正常');
            }
            
            if (content.includes('ai生成') || content.includes('【ai生成】')) {
              console.log('   ✅ AI生成标记正常');
            }
            
            if (result.thinkingProcess && result.thinkingProcess.length > 0) {
              console.log('   ✅ 思维过程记录正常');
            }
            
          } else {
            console.log('   ❌ 对话生成失败:', response.data.message);
          }
        } catch (error) {
          console.log('   ❌ 对话测试失败:', error.message);
        }
      }

      // 3. 测试对话历史
      console.log('\n3️⃣ 测试对话历史...');
      try {
        const historyResponse = await axios.get(`${BASE_URL}/history/${sessionId}`);
        if (historyResponse.data.success) {
          const historyData = historyResponse.data.data;
          const history = historyData.history || [];
          console.log('✅ 对话历史获取成功');
          console.log(`   总轮次: ${historyData.count || history.length}`);
          console.log(`   用户输入: ${history.filter(h => h.type === 'user').length} 条`);
          console.log(`   人物回复: ${history.filter(h => h.type === 'character').length} 条`);
          
          // 显示最近的对话
          const recentHistory = history.slice(-4);
          console.log('   最近对话:');
          recentHistory.forEach((msg, index) => {
            console.log(`     ${index + 1}. ${msg.speaker}: ${msg.content.substring(0, 50)}...`);
          });
        }
      } catch (error) {
        console.log('❌ 获取对话历史失败:', error.message);
      }

      // 4. 测试语境感知
      console.log('\n4️⃣ 测试语境感知功能...');
      const contextTests = [
        '继续刚才的话题',
        '你能详细解释一下吗？',
        '这个观点很有意思，请进一步阐述'
      ];

      for (const contextTest of contextTests) {
        try {
          const response = await axios.post(`${BASE_URL}/generate-response`, {
            sessionId: sessionId,
            userInput: contextTest
          });
          
          if (response.data.success) {
            const result = response.data.data;
            console.log(`   ✅ 语境测试 "${contextTest}" 成功`);
            console.log(`   回复: ${result.content.substring(0, 80)}...`);
          }
        } catch (error) {
          console.log(`   ❌ 语境测试失败: ${error.message}`);
        }
      }
    
      // 5. 测试知识库集成
      console.log('\n5️⃣ 测试知识库集成...');
      const knowledgeTests = [
        '马斯克对AI的看法是什么？',
        '量子力学的基本原理',
        '人工智能的发展历程'
      ];

      for (const knowledgeTest of knowledgeTests) {
        try {
          const response = await axios.post(`${BASE_URL}/generate-response`, {
            sessionId: sessionId,
            userInput: knowledgeTest
          });
          
          if (response.data.success) {
            const result = response.data.data;
            console.log(`   ✅ 知识库测试 "${knowledgeTest}" 成功`);
            console.log(`   知识来源: ${result.knowledgeSource}`);
            
            // 检查是否使用了知识库信息
            if (result.knowledgeSource.includes('知识库') || result.knowledgeSource.includes('搜索')) {
              console.log('   ✅ 知识库信息已集成');
            }
          }
        } catch (error) {
          console.log(`   ❌ 知识库测试失败: ${error.message}`);
        }
      }

      // 6. 结束对话
      console.log('\n6️⃣ 结束对话...');
      try {
        const endResponse = await axios.delete(`${BASE_URL}/session/${sessionId}`);
        
        if (endResponse.data.success) {
          console.log('✅ 对话结束成功');
        }
      } catch (error) {
        console.log('❌ 结束对话失败:', error.message);
      }
      
    } else {
      console.log('❌ 对话初始化失败:', initResponse.data.message);
    }

    console.log('\n🎉 增强版对话功能测试完成！');

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 请确保服务器正在运行: npm start');
    }
  }
}

// 运行测试
testEnhancedDialogue(); 