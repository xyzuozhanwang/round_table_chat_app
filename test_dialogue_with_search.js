const DialogueEngine = require('./services/DialogueEngine');
const WebSearchService = require('./services/WebSearchService');

async function testDialogueWithSearch() {
  console.log('🧪 测试对话引擎与博查搜索的集成...\n');
  
  const dialogueEngine = require('./services/DialogueEngine');
  const searchService = new WebSearchService();
  
  // 模拟用户输入
  const userInput = '埃隆马斯克传记作者是谁？';
  console.log(`🔍 用户输入: "${userInput}"`);
  
  // 1. 测试博查搜索
  console.log('\n📡 步骤1: 执行博查搜索...');
  const searchResults = await searchService.search(userInput, 3);
  
  if (searchResults && searchResults.length > 0) {
    console.log(`✅ 搜索成功，获得 ${searchResults.length} 个结果`);
    
    // 2. 格式化搜索结果
    console.log('\n📝 步骤2: 格式化搜索结果...');
    const formattedSearchInfo = searchService.formatSearchResults(searchResults);
    console.log('格式化后的搜索结果:');
    console.log(formattedSearchInfo);
    
    // 3. 模拟对话引擎处理
    console.log('\n🤖 步骤3: 模拟对话引擎处理...');
    
    // 模拟一个马斯克角色
    const mockSpeaker = {
      name: '埃隆马斯克',
      personality: '创新思维、追求突破、第一性原理思考',
      thinkingPatterns: [
        {
          name: '第一性原理思维',
          description: '从最基本的物理定律和逻辑出发，重新思考问题本质'
        }
      ],
      expertise: ['电动汽车', '太空探索', '人工智能', '可持续能源'],
      languageStyle: '直接、简洁、富有远见'
    };
    
    // 模拟对话上下文
    const mockContext = {
      topic: '埃隆马斯克传记',
      conversationHistory: [],
      turnCount: 1
    };
    
    // 模拟AI提示词构建
    console.log('\n📋 步骤4: 构建AI提示词...');
    const systemPrompt = `你是${mockSpeaker.name}，性格：${mockSpeaker.personality}，思维模式：${mockSpeaker.thinkingPatterns.map(t => t.name).join('、')}，专业领域：${mockSpeaker.expertise.join('、')}，语言风格：${mockSpeaker.languageStyle}。请严格按照这个身份进行回复。`;
    
    let userPrompt = `当前话题：${mockContext.topic}\n\n对话历史：对话刚开始\n\n用户提问：${userInput}\n\n`;
    
    // 添加网络搜索信息
    if (formattedSearchInfo) {
      userPrompt += `最新网络信息：\n${formattedSearchInfo}\n\n`;
    }
    
    // 构建回复指令
    userPrompt += `请基于以上信息，用${mockSpeaker.name}的身份和风格，结合你的专业背景和思维模式，给出有见地的回复。优先使用本地知识库信息，如果网络信息与你的专业领域相关，请结合你的专业知识进行分析。`;
    
    console.log('系统提示词:');
    console.log(systemPrompt);
    console.log('\n用户提示词:');
    console.log(userPrompt);
    
    // 4. 检查搜索结果是否包含关键信息
    console.log('\n🔍 步骤5: 分析搜索结果内容...');
    const hasMuskBiography = searchResults.some(result => 
      result.title.includes('马斯克') || 
      result.snippet.includes('马斯克') ||
      result.title.includes('艾萨克森') ||
      result.snippet.includes('艾萨克森')
    );
    
    console.log(`搜索结果是否包含马斯克传记信息: ${hasMuskBiography ? '✅ 是' : '❌ 否'}`);
    
    if (hasMuskBiography) {
      console.log('✅ 博查搜索成功找到了马斯克传记信息！');
      console.log('问题可能出现在AI回复生成阶段，需要检查：');
      console.log('1. AI模型是否正确理解了搜索信息');
      console.log('2. 提示词是否足够明确要求使用网络信息');
      console.log('3. AI回复是否被正确格式化');
    } else {
      console.log('❌ 搜索结果中没有找到马斯克传记信息');
    }
    
  } else {
    console.log('❌ 搜索失败，未获得结果');
  }
}

// 运行测试
testDialogueWithSearch().catch(console.error); 