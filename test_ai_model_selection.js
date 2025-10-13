const ConfigService = require('./services/ConfigService');

async function testAIModelSelection() {
  try {
    console.log('🔍 测试 AI 模型选择功能...\n');
    
    // 1. 加载配置
    const config = await ConfigService.loadConfig();
    console.log('✅ 配置加载成功');
    
    // 2. 检查 APIs 配置
    if (!config.apis) {
      console.log('❌ 配置中未找到 APIs 配置');
      return;
    }
    
    console.log('\n📋 当前 API 配置:');
    Object.entries(config.apis).forEach(([name, apiConfig]) => {
      const status = apiConfig.enabled ? '✅ 启用' : '❌ 禁用';
      console.log(`  ${name}: ${status} - ${apiConfig.name || name}`);
      if (apiConfig.enabled) {
        console.log(`    模型: ${apiConfig.model}`);
        console.log(`    基础URL: ${apiConfig.baseUrl}`);
        console.log(`    API Key: ${apiConfig.apiKey ? '已配置' : '未配置'}`);
      }
    });
    
    // 3. 模拟模型选择逻辑
    console.log('\n🤖 模型选择逻辑测试:');
    const modelPriority = ['kimi', 'qwen', 'anthropic', 'gemini'];
    
    for (const modelName of modelPriority) {
      const modelConfig = config.apis[modelName];
      if (modelConfig && modelConfig.enabled) {
        console.log(`✅ 选择模型: ${modelName} (${modelConfig.name || modelName})`);
        console.log(`   配置详情:`, JSON.stringify(modelConfig, null, 2));
        return;
      }
    }
    
    console.log('⚠️ 未找到启用的 AI 模型');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  }
}

// 运行测试
testAIModelSelection();









