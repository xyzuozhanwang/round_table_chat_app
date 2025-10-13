const Character = require('../models/Character');
const KnowledgePoint = require('../models/KnowledgePoint');
const WebSearchService = require('./WebSearchService');
const LocalKnowledgeRAGService = require('./LocalKnowledgeRAGService');
const EnhancedKnowledgeRAGService = require('./EnhancedKnowledgeRAGService');
const ConfigService = require('./ConfigService');
const axios = require('axios');

class DialogueEngine {
  
  constructor() {
    this.conversationContext = new Map(); // 存储对话上下文
    this.characterProfiles = new Map(); // 缓存人物画像
    this.apiKey = process.env.QWEN_API_KEY || 'sk-94220d4351d14e39932ec683e9b31b72'; // 默认API Key
    this.apiEnabled = false; // API是否可用
    this.currentModel = null; // 当前使用的AI模型配置
    this.webSearchService = new WebSearchService(); // 网络搜索服务
    this.localKnowledgeService = LocalKnowledgeRAGService; // 本地知识库RAG服务
    this.enhancedKnowledgeService = EnhancedKnowledgeRAGService; // 增强版知识库RAG服务
    this.config = null; // 配置缓存
    
    // 加载配置并检查API状态
    this.loadConfig();
  }

  // 加载配置
  async loadConfig() {
    try {
      this.config = await ConfigService.loadConfig();
      
      // 选择启用的AI模型
      this.selectEnabledModel();
      
      // 检查API状态
      this.checkAPIStatus();
    } catch (error) {
      console.warn('加载配置失败，使用默认配置:', error.message);
      this.checkAPIStatus();
    }
  }

  // 选择启用的AI模型
  selectEnabledModel() {
    if (!this.config?.apis) {
      console.warn('配置中未找到APIs配置');
      return;
    }

    // 按优先级选择启用的模型
    const modelPriority = ['kimi', 'qwen', 'anthropic', 'gemini'];
    
    for (const modelName of modelPriority) {
      const modelConfig = this.config.apis[modelName];
      if (modelConfig && modelConfig.enabled) {
        this.currentModel = {
          name: modelName,
          config: modelConfig
        };
        this.apiKey = modelConfig.apiKey;
        console.log(`✅ 选择AI模型: ${modelName} (${modelConfig.name || modelName})`);
        return;
      }
    }
    
    console.warn('⚠️ 未找到启用的AI模型，将使用备用模板');
    this.currentModel = null;
  }

  // 获取配置项
  getConfig(path, defaultValue = null) {
    if (!this.config) return defaultValue;
    
    const keys = path.split('.');
    let value = this.config;
    
    for (const key of keys) {
      if (value && typeof value === 'object' && key in value) {
        value = value[key];
      } else {
        return defaultValue;
      }
    }
    
    return value;
  }

  // 检查API状态
  async checkAPIStatus() {
    if (!this.currentModel) {
      this.apiEnabled = false;
      console.log('❌ 未配置AI模型，将使用备用模板');
      return;
    }

    try {
      const { name, config } = this.currentModel;
      
      if (name === 'kimi') {
        // 检查Kimi API状态
        const response = await axios.post(
          `${config.baseUrl}/chat/completions`,
          {
            model: config.model,
            messages: [
              {
                role: 'user',
                content: '测试'
              }
            ],
            max_tokens: 10
          },
          {
            headers: {
              'Authorization': `Bearer ${config.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: config.timeout || 10000
          }
        );
        
        this.apiEnabled = true;
        console.log(`✅ ${config.name || name} API连接成功`);
      } else if (name === 'qwen') {
        // 检查通义千问API状态
        const response = await axios.post(
          config.baseUrl,
          {
            model: config.model,
            input: {
              messages: [
                {
                  role: 'user',
                  content: '测试'
              }
            ]
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: config.timeout || 10000
        }
      );
      
      this.apiEnabled = true;
      console.log(`✅ ${config.name || name} API连接成功`);
    } else {
      // 其他模型的状态检查
      this.apiEnabled = true;
      console.log(`✅ ${config.name || name} 模型已启用`);
    }
  } catch (error) {
    this.apiEnabled = false;
    console.log(`❌ ${this.currentModel.config.name || this.currentModel.name} API连接失败，将使用备用模板`);
    console.error('API错误详情:', error.response?.data || error.message);
  }
}

  // 使用大模型检测点名对象
  async detectNamedSpeaker(userInput, characters) {
    try {
      if (!this.apiEnabled) {
        console.log('【DEBUG】API不可用，使用备用点名检测');
        return this.fallbackDetectNamedSpeaker(userInput, characters);
      }

      const characterNames = characters.map(c => c.name).join('、');
      const prompt = `请分析以下用户输入，判断用户是否在点名某个特定人物来回答问题。

可用的人物列表：${characterNames}

用户输入：${userInput}

请仔细分析：
1. 用户是否明确点名了某个特定人物？
2. 如果点名了，请返回该人物的完整姓名
3. 如果没有点名，请返回"无"

注意：
- 考虑各种称呼方式，如昵称、简称等
- 如果用户输入中包含多个名字，优先选择被点名的那个人
- 只返回人物姓名或"无"，不要其他解释

回答：`;

      // 根据当前模型调用相应的API
      let response;
      
      if (this.currentModel?.name === 'kimi') {
        response = await axios.post(
          `${this.currentModel.config.baseUrl}/chat/completions`,
          {
            model: this.currentModel.config.model,
            messages: [
              {
                role: 'user',
                content: prompt
              }
            ],
            max_tokens: 50
          },
          {
            headers: {
              'Authorization': `Bearer ${this.currentModel.config.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: this.currentModel.config.timeout || 15000
          }
        );
      } else if (this.currentModel?.name === 'qwen') {
        response = await axios.post(
          this.currentModel.config.baseUrl,
          {
            model: this.currentModel.config.model,
            input: {
              messages: [
                {
                  role: 'user',
                  content: prompt
                }
              ]
            }
          },
          {
            headers: {
              'Authorization': `Bearer ${this.currentModel.config.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: this.currentModel.config.timeout || 15000
          }
        );
      } else {
        throw new Error('未配置支持的AI模型');
      }

      // 根据模型类型解析响应
      let result;
      
      if (this.currentModel?.name === 'kimi') {
        result = response.data.choices?.[0]?.message?.content?.trim();
      } else if (this.currentModel?.name === 'qwen') {
        result = response.data.output?.text?.trim();
      } else {
        result = response.data.choices?.[0]?.message?.content?.trim() || 
                response.data.output?.text?.trim() || 
                response.data.text?.trim();
      }
      
      console.log('【DEBUG】大模型点名检测结果:', result);

      if (result === '无' || result === 'none' || result === 'None') {
        return null;
      }

      // 查找匹配的人物
      const matchedCharacter = characters.find(c => 
        result.includes(c.name) || c.name.includes(result)
      );

      return matchedCharacter || null;

    } catch (error) {
      console.log('【DEBUG】大模型点名检测失败，使用备用方法:', error.message);
      return this.fallbackDetectNamedSpeaker(userInput, characters);
    }
  }

  // 备用点名检测方法
  fallbackDetectNamedSpeaker(userInput, characters) {
    // 简单的关键词匹配作为备用
    const nicknames = {
      '埃隆马斯克': ['埃隆', '马斯克', 'Elon', 'elon'],
      '爱因斯坦': ['爱因斯坦', 'Einstein', 'einstein', '爱因'],
      '达芬奇': ['达芬奇', 'Leonardo', 'leonardo', '达芬'],
      '居里夫人': ['居里', 'Marie', 'marie', '居里夫人'],
      '玻尔': ['玻尔', 'Bohr', 'bohr']
    };

    for (const character of characters) {
      const characterNicknames = nicknames[character.name] || [];
      for (const nickname of characterNicknames) {
        if (userInput.includes(nickname)) {
          console.log('【DEBUG】备用方法昵称匹配:', nickname, '->', character.name);
          return character;
        }
      }
    }

    return null;
  }

  // 初始化对话会话
  async initializeConversation(characterIds, topic = null) {
    try {
      let characters = [];
      
      // 使用新的getCharacterById方法查询角色
      for (const characterId of characterIds) {
        try {
          const character = await this.getCharacterById(characterId);
          if (character) {
            characters.push(character);
          } else {
            console.warn(`角色未找到: ${characterId}`);
          }
        } catch (error) {
          console.error(`查询角色失败: ${characterId}`, error.message);
        }
      }
      
      // 如果没有找到任何角色，尝试使用硬编码数据
      if (characters.length === 0) {
        console.warn('未找到数据库角色，使用硬编码角色数据');
        // 数据库不可用时使用硬编码的角色数据
        const hardcodedCharacters = {
          'einstein-001': {
            _id: 'einstein-001',
            name: '爱因斯坦',
            personality: '理性、好奇、创新',
            thinkingPatterns: [{ name: '直觉演绎法', description: '从直觉出发，通过逻辑演绎得出结论' }],
            expertise: ['物理学', '相对论', '量子力学'],
            languageStyle: '严谨、深刻、富有哲理',
            debateStyle: '逻辑严密、善于质疑',
            knowledgePoints: []
          },
          'bohr-001': {
            _id: 'bohr-001',
            name: '玻尔',
            personality: '谨慎、平衡、包容',
            thinkingPatterns: [{ name: '互补原理', description: '对立概念可以互补存在' }],
            expertise: ['量子力学', '原子结构', '互补原理'],
            languageStyle: '平衡、包容、富有智慧',
            debateStyle: '温和但坚定、善于调和',
            knowledgePoints: []
          },
          'davinci-001': {
            _id: 'davinci-001',
            name: '达芬奇',
            personality: '多才多艺、观察敏锐、创新',
            thinkingPatterns: [{ name: '观察归纳法', description: '通过细致观察归纳规律' }],
            expertise: ['艺术', '科学', '工程', '解剖学'],
            languageStyle: '生动、形象、富有想象力',
            debateStyle: '直观、创新、善于类比',
            knowledgePoints: []
          },
          'curie-001': {
            _id: 'curie-001',
            name: '居里夫人',
            personality: '坚韧、专注、严谨',
            thinkingPatterns: [{ name: '实证归纳法', description: '通过实验验证归纳理论' }],
            expertise: ['放射性', '化学', '物理学'],
            languageStyle: '严谨、客观、富有说服力',
            debateStyle: '事实导向、逻辑清晰',
            knowledgePoints: []
          },
          'musk-001': {
            _id: 'musk-001',
            name: '埃隆马斯克',
            personality: '大胆、创新、务实',
            thinkingPatterns: [{ name: '第一性原理', description: '从最基本原理重新思考问题' }],
            expertise: ['电动汽车', '太空技术', '人工智能'],
            languageStyle: '直接、创新、富有远见',
            debateStyle: '大胆假设、快速验证',
            knowledgePoints: []
          }
        };
        
        // 创建中文名称到角色的映射
        const nameToCharacter = {};
        Object.values(hardcodedCharacters).forEach(char => {
          nameToCharacter[char.name] = char;
        });
        
        // 根据中文名称或ID查找角色
        characters = characterIds.map(id => {
          // 先尝试中文名称匹配
          if (nameToCharacter[id]) {
            return nameToCharacter[id];
          }
          // 再尝试ID匹配
          if (hardcodedCharacters[id]) {
            return hardcodedCharacters[id];
          }
          console.warn(`未找到角色: ${id}`);
          return null;
        }).filter(Boolean);
      }
      
      if (characters.length === 0) {
        throw new Error('未找到有效的角色信息');
      }
      
      const sessionId = this.generateSessionId();
      const context = {
        sessionId,
        characters: characters.map(char => ({
          id: char._id,
          name: char.name,
          personality: char.personality,
          thinkingPatterns: char.thinkingPatterns,
          expertise: char.expertise,
          languageStyle: char.languageStyle,
          debateStyle: char.debateStyle,
          knowledgePoints: char.knowledgePoints
        })),
        topic: topic || this.generateInitialTopic(characters),
        conversationHistory: [],
        currentSpeaker: null,
        turnCount: 0,
        mood: 'neutral'
      };
      
      this.conversationContext.set(sessionId, context);
      return sessionId;
    } catch (error) {
      throw new Error(`初始化对话失败: ${error.message}`);
    }
  }

  // 生成对话回应
  async generateResponse(sessionId, userInput = null, speakerId = null) {
    try {
      const context = this.conversationContext.get(sessionId);
      if (!context) {
        throw new Error('对话会话不存在');
      }

      // 递增turnCount（在生成回应之前）
      context.turnCount++;

      let speaker = null;
      // 优先级1：前端传入speakerId
      if (speakerId) {
        speaker = context.characters.find(c => c.id.toString() === speakerId);
      }
      // 优先级2：用户输入点名
      if (!speaker && userInput) {
        console.log('【DEBUG】检查用户输入点名:', userInput);
        
        // 使用大模型判断点名对象
        const namedSpeaker = await this.detectNamedSpeaker(userInput, context.characters);
        if (namedSpeaker) {
          speaker = namedSpeaker;
          console.log('【DEBUG】大模型判断点名发言者:', speaker.name);
        }
      }
      // 优先级3：自动轮换
      if (!speaker) {
        speaker = this.selectNextSpeaker(context);
      }

      if (!speaker) {
        throw new Error('无法确定发言者');
      }

      // 更新当前发言者（在生成回应之前）
      context.currentSpeaker = speaker.id;

      // 1. 先push用户消息
      if (userInput) {
        console.log('【DEBUG】收到用户输入:', userInput);
        context.conversationHistory.push({
          speaker: '用户',
          speakerId: 'user',
          content: userInput,
          timestamp: new Date(),
          type: 'user',
        });
        console.log('【DEBUG】push后历史记录:', context.conversationHistory.map(m => m.type + ':' + m.content));
      }

      // 2. 生成回应内容
      const response = await this.generateCharacterResponse(speaker, context, userInput);
      
      // 3. push历史人物消息
      context.conversationHistory.push({
        speaker: speaker.name,
        speakerId: speaker.id,
        content: response.content,
        timestamp: new Date(),
        type: 'character',
        userInput: userInput
      });
      console.log('【DEBUG】AI回复后历史记录:', context.conversationHistory.map(m => m.type + ':' + m.content));
      
      // 更新对话情绪和话题
      this.updateConversationMood(context, response);
      
      return {
        sessionId,
        speaker: speaker.name,
        speakerId: speaker.id,
        content: response.content,
        thinkingProcess: response.thinkingProcess,
        knowledgeSource: response.knowledgeSource,
        mood: context.mood,
        turnCount: context.turnCount
      };
    } catch (error) {
      throw new Error(`生成回应失败: ${error.message}`);
    }
  }

  // 选择下一个发言者
  selectNextSpeaker(context) {
    const characters = context.characters;
    
    // 基于turnCount-1来选择发言者，因为turnCount已经在generateResponse中递增了
    const speakerIndex = (context.turnCount - 1) % characters.length;
    const speaker = characters[speakerIndex];
    
    console.log(`选择发言者：turnCount=${context.turnCount}, index=${speakerIndex}, speaker=${speaker.name}`);
    return speaker;
  }

  // 生成人物特定回应
  async generateCharacterResponse(speaker, context, userInput) {
    // 构建语境信息
    const contextInfo = this.buildContextInfo(speaker, context, userInput);
    
    // 优化后的检索query生成逻辑：只用主题、发言人、本session内所有用户输入（或摘要）
    let searchQuery = this.buildSearchQuery(userInput, contextInfo);
    if (!searchQuery) {
      // 收集本session内所有用户输入
      const userInputs = context.conversationHistory
        .filter(h => h.type === 'user' && h.content)
        .map(h => h.content)
        .join(' ');
      // 可选：如无用户输入可用摘要或主题
      searchQuery = `${speaker.name} ${context.topic || ''} ${userInputs}`.trim();
      if (searchQuery.length > 200) searchQuery = searchQuery.slice(0, 200);
      console.log(`[session=${context.sessionId}] 自动生成检索Query:`, searchQuery);
    }
    // 增强session相关日志
    console.log(`[session=${context.sessionId}] 当前发言人: ${speaker.name}, turn: ${context.turnCount}`);
    console.log(`[session=${context.sessionId}] 检索Query:`, searchQuery);
    
    // 检查是否需要网络搜索
    let searchResults = null;
    let searchInfo = '';
    
    // 检查是否需要本地知识库检索
    let localKnowledgeResults = null;
    let localKnowledgeInfo = '';
    let enhancedKnowledgeResults = null;
    let enhancedKnowledgeInfo = '';
    
    // 构建搜索查询（结合语境信息）
    console.log(`[对话引擎] 本轮发言检索Query:`, searchQuery);
    
    if (searchQuery && this.webSearchService.shouldSearch(searchQuery)) {
      console.log('[对话引擎] 触发联网搜索:', searchQuery);
      try {
        searchResults = await this.webSearchService.search(searchQuery, 3);
        if (searchResults && searchResults.length > 0) {
          searchInfo = this.webSearchService.formatSearchResults(searchResults);
          console.log(`[对话引擎] 联网搜索结果数: ${searchResults.length}`);
        } else {
          console.log('[对话引擎] 联网搜索无结果');
        }
      } catch (error) {
        console.log('[对话引擎] 联网搜索失败:', error.message);
      }
    } else {
      console.log('[对话引擎] 未触发联网搜索');
    }

    // 本地知识库检索（只检索文件名含发言人名字的文件，不再要求分块内容包含名字）
    if (searchQuery) {
      console.log(`[session=${context.sessionId}] 触发本地知识库检索（仅${speaker.name}相关文件）:`, searchQuery);
      try {
        // 只保留文件名包含发言人名字的分块
        localKnowledgeResults = (await this.localKnowledgeService.search(searchQuery, 10))
          .filter(item => item.fileName && item.fileName.includes(speaker.name));
        if (localKnowledgeResults && localKnowledgeResults.length > 0) {
          localKnowledgeInfo = this.formatLocalKnowledgeResults(localKnowledgeResults);
          console.log(`[session=${context.sessionId}] 本地知识库检索结果数: ${localKnowledgeResults.length}`);
        } else {
          console.log(`[session=${context.sessionId}] 本地知识库无${speaker.name}相关结果`);
        }
      } catch (error) {
        console.log(`[session=${context.sessionId}] 本地知识库检索失败:`, error.message);
      }
    } else {
      console.log(`[session=${context.sessionId}] 未触发本地知识库检索`);
    }

    // 增强版知识库检索（只检索文件名含发言人名字的文件）
    if (searchQuery) {
      console.log(`[session=${context.sessionId}] 触发增强版知识库检索（仅${speaker.name}相关文件）:`, searchQuery);
      try {
        enhancedKnowledgeResults = (await this.enhancedKnowledgeService.search(searchQuery, 10, 'hybrid'))
          .filter(item => item.fileName && item.fileName.includes(speaker.name));
        if (enhancedKnowledgeResults && enhancedKnowledgeResults.length > 0) {
          enhancedKnowledgeInfo = this.formatEnhancedKnowledgeResults(enhancedKnowledgeResults);
          console.log(`[session=${context.sessionId}] 增强版知识库检索结果数: ${enhancedKnowledgeResults.length}`);
        } else {
          console.log(`[session=${context.sessionId}] 增强版知识库无${speaker.name}相关结果`);
        }
      } catch (error) {
        console.log(`[session=${context.sessionId}] 增强版知识库检索失败:`, error.message);
      }
    } else {
      console.log(`[session=${context.sessionId}] 未触发增强版知识库检索`);
    }

    // 日志：最终拼接到prompt中的内容
    console.log('[对话引擎] 拼接到prompt中的内容:');
    if (enhancedKnowledgeInfo) console.log('【语义知识库信息】', enhancedKnowledgeInfo);
    if (localKnowledgeInfo) console.log('【本地知识库信息】', localKnowledgeInfo);
    if (searchInfo) console.log('【联网搜索信息】', searchInfo);

    // 如果API不可用，直接使用备用模板
    if (!this.apiEnabled) {
      console.log('API不可用，使用备用模板');
      return this.generateFallbackResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo);
    }

    try {
      // 构建对话历史
      const historyText = context.conversationHistory.length > 0 
        ? context.conversationHistory.map(h => `${h.speaker}：${h.content}`).join('\n')
        : '对话刚开始';
      
      // 兼容字符串和数组
      const languageStyle = Array.isArray(speaker.languageStyle)
        ? speaker.languageStyle.join('、')
        : (speaker.languageStyle || '');

      // 构建提示词，包含语境信息和多种知识来源
      let systemPrompt = `你是${speaker.name}，性格：${speaker.personality}，思维模式：${speaker.thinkingPatterns.map(t => t.name).join('、')}，专业领域：${speaker.expertise.join('、')}，语言风格：${languageStyle}。请严格按照这个身份进行回复。`;

      let userPrompt = `=== 对话语境信息 ===
当前话题：${context.topic}
对话轮次：第${context.turnCount}轮
对话情绪：${context.mood}
当前发言者：${speaker.name}

=== 对话历史 ===
${historyText}

${userInput ? `=== 用户提问 ===
${userInput}` : ''}

=== 语境分析 ===
${contextInfo}

`;
      
      // 如果有增强版知识库结果，优先添加到提示词中
      if (enhancedKnowledgeInfo) {
        userPrompt += `=== 语义知识库信息（高相关性） ===
${enhancedKnowledgeInfo}

`;
      }
      
      // 如果有本地知识库结果，添加到提示词中
      if (localKnowledgeInfo) {
        userPrompt += `=== 本地知识库信息 ===
${localKnowledgeInfo}

`;
      }
      
      // 如果有网络搜索结果，添加到提示词中
      if (searchInfo) {
        userPrompt += `=== 最新网络信息 ===
${searchInfo}

`;
      }
      
      // 构建回复指令
      const hasKnowledgeInfo = enhancedKnowledgeInfo || localKnowledgeInfo || searchInfo;
      if (hasKnowledgeInfo) {
        userPrompt += `=== 回复要求 ===
请基于以上信息，用${speaker.name}的身份和风格，结合你的专业背景和思维模式，给出有见地的回复。

重要要求：
1. 优先使用语义知识库信息（如果提供），这些信息与当前语境最相关
2. 结合本地知识库信息，体现你的专业背景
3. 如果提供了网络搜索信息，适当引用最新信息，但要注意信息的时效性
4. 回复要体现你的思维模式：${speaker.thinkingPatterns.map(t => t.name).join('、')}
5. 确保回复内容准确、有见地且符合你的身份特征
6. 根据对话语境和情绪，调整回复的语气和深度
7. 如果用户有具体问题，要针对性地回答；如果是开放性问题，要展现你的独特见解
8. 回复必须简洁明了，整体不超过100字。`;
      } else {
        userPrompt += `=== 回复要求 ===
请用${speaker.name}的身份和风格，完整地回复一句话，要体现你的思维模式和专业背景，回复要自然流畅，整体不超过100字。`;
      }

      // 记录完整的userPrompt到日志
      const modelName = this.currentModel?.name || 'unknown';
      const modelConfig = this.currentModel?.config;
      console.log(`===== ${modelConfig?.name || modelName} API调用的完整userPrompt开始 =====`);
      console.log(userPrompt);
      console.log(`===== ${modelConfig?.name || modelName} API调用的完整userPrompt结束 =====`);
      
      // 记录完整的systemPrompt到日志
      console.log(`===== ${modelConfig?.name || modelName} API调用的完整systemPrompt开始 =====`);
      console.log(systemPrompt);
      console.log(`===== ${modelConfig?.name || modelName} API调用的完整systemPrompt结束 =====`);
      
      // 调用前输出模型参数与提示词信息
      console.log(`===== ${modelConfig?.name || modelName} API调用参数开始 =====`);
      const aiParams = {
        model: modelConfig?.model || 'default',
        parameters: {
          max_tokens: modelConfig?.maxTokens || 800,
          temperature: modelConfig?.temperature || 0.7,
          top_p: 0.8
        }
      };
      console.log('【DEBUG】AI 模型调用参数:', JSON.stringify(aiParams, null, 2));
      console.log('【DEBUG】用户 Prompt 长度:', (userPrompt || '').length, '字符');
      console.log('【DEBUG】系统 Prompt 长度:', (systemPrompt || '').length, '字符');
      console.log(`===== ${modelConfig?.name || modelName} API调用参数结束 =====`);

      // 根据模型类型构建请求体和调用API
      let response;
      
      if (modelName === 'kimi') {
        // 调用Kimi API
        const requestBody = {
          model: modelConfig.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userPrompt
            }
          ],
          max_tokens: aiParams.parameters.max_tokens,
          temperature: aiParams.parameters.temperature
        };

        response = await axios.post(
          `${modelConfig.baseUrl}/chat/completions`,
          requestBody,
          {
            headers: {
              'Authorization': `Bearer ${modelConfig.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: modelConfig.timeout || 45000
          }
        );
      } else if (modelName === 'qwen') {
        // 调用通义千问API
        const requestBody = {
          model: modelConfig.model,
          input: {
            messages: [
              {
                role: 'system',
                content: systemPrompt
              },
              {
                role: 'user',
                content: userPrompt
              }
            ]
          },
          parameters: {
            max_tokens: aiParams.parameters.max_tokens,
            temperature: aiParams.parameters.temperature,
            top_p: aiParams.parameters.top_p
          }
        };

        response = await axios.post(
          modelConfig.baseUrl,
          requestBody,
          {
            headers: {
              'Authorization': `Bearer ${modelConfig.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: modelConfig.timeout || 45000
          }
        );
      } else {
        throw new Error(`不支持的模型类型: ${modelName}`);
      }

      console.log(`${modelConfig?.name || modelName} API调用成功，响应数据:`, JSON.stringify(response.data, null, 2));
      // 输出使用统计（如有）
      if (response.data && response.data.usage) {
        try {
          const usage = response.data.usage;
          const inputTokens = usage.input_tokens || usage.prompt_tokens || 0;
          const outputTokens = usage.output_tokens || usage.completion_tokens || 0;
          const totalTokens = usage.total_tokens || inputTokens + outputTokens;
          console.log('【DEBUG】Token 使用统计:');
          console.log('  - 输入 Tokens:', inputTokens);
          console.log('  - 输出 Tokens:', outputTokens);
          console.log('  - 总计 Tokens:', totalTokens);
          if (response.data.request_id) {
            console.log('  - 请求 ID:', response.data.request_id);
          }
        } catch (e) {
          console.log('【DEBUG】Token 使用统计解析失败:', e.message);
        }
      }

      // 根据模型类型解析返回内容
      let content;
      
      if (modelName === 'kimi') {
        // Kimi API响应格式
        content = response.data.choices?.[0]?.message?.content?.trim();
      } else if (modelName === 'qwen') {
        // 通义千问API响应格式
        content = response.data.output?.text?.trim();
      } else {
        // 默认响应格式
        content = response.data.choices?.[0]?.message?.content?.trim() || 
                 response.data.output?.text?.trim() || 
                 response.data.text?.trim();
      }
      
      // 如果内容为空或出错，使用备用模板
      if (!content || content.length < 10) {
        console.log('API返回内容为空，使用备用模板');
        return this.generateFallbackResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      }

      // 在AI生成内容前加标记
      content = `【AI生成】${content}`;
      // 新增：限制发言内容不超过100字
      if (content.length > 100) {
        content = content.slice(0, 100) + '...';
      }

      // 标注知识来源
      const currentModelName = this.currentModel?.config?.name || this.currentModel?.name || 'AI模型';
      let knowledgeSource = `基于${speaker.name}的学术观点和${currentModelName}推理`;
      if (enhancedKnowledgeResults && enhancedKnowledgeResults.length > 0) {
        knowledgeSource += `，并结合语义知识库信息（${enhancedKnowledgeResults.length}条高相关性结果）`;
      }
      if (localKnowledgeResults && localKnowledgeResults.length > 0) {
        knowledgeSource += `，并结合本地知识库信息（${localKnowledgeResults.length}条结果）`;
      }
      if (searchResults && searchResults.length > 0) {
        knowledgeSource += `，并结合网络搜索信息（${searchResults.length}条最新结果）`;
      }

      return {
        content,
        thinkingProcess: `由${currentModelName}大模型生成，基于${speaker.name}的${speaker.thinkingPatterns[0]?.name || '思维模式'}`,
        knowledgeSource
      };

    } catch (error) {
      const currentModelName = this.currentModel?.config?.name || this.currentModel?.name || 'AI模型';
      console.error(`${currentModelName} API调用失败:`, error.message);
      if (error.response) {
        console.error('API响应错误:', error.response.status, error.response.data);
      }
      if (error.request) {
        console.error('请求错误:', error.request);
      }
      // API调用失败时，使用备用模板
      return this.generateFallbackResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
    }
  }

  // 备用模板生成（当API调用失败时使用）
  generateFallbackResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const thinkingPattern = speaker.thinkingPatterns[0];
    const name = speaker.name;
    const topic = context.topic;
    
    // 记录备用模板的输入信息
    console.log('===== 备用模板生成的输入信息开始 =====');
    console.log('用户输入:', userInput);
    console.log('搜索信息:', searchInfo);
    console.log('本地知识库信息:', localKnowledgeInfo);
    console.log('增强知识库信息:', enhancedKnowledgeInfo);
    console.log('===== 备用模板生成的输入信息结束 =====');
    
    let content = '';
    let thinkingProcess = '';
    let knowledgeSource = '';

    // 根据思维模式生成回应
    if (thinkingPattern.name === '直觉演绎法') {
      content = this.generateIntuitiveDeductiveResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      thinkingProcess = '通过直觉洞察问题本质，然后进行逻辑演绎';
    } else if (thinkingPattern.name === '观察实证法') {
      content = this.generateObservationalResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      thinkingProcess = '基于细致观察和实证验证得出结论';
    } else if (thinkingPattern.name === '实证归纳法') {
      content = this.generateEmpiricalResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      thinkingProcess = '通过大量实验数据归纳总结规律';
    } else if (thinkingPattern.name === '互补性思维') {
      content = this.generateComplementaryResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      thinkingProcess = '通过辩证思维，寻找对立概念的统一性';
    } else if (thinkingPattern.name === '第一性原理思维') {
      content = this.generateFirstPrinciplesResponse(speaker, context, userInput, searchInfo, localKnowledgeInfo, enhancedKnowledgeInfo);
      thinkingProcess = '从最基本的物理定律和逻辑出发，重新思考问题本质';
    }

    // 添加人物语言风格
    content = this.applyLanguageStyle(content, speaker.languageStyle);
    // 新增：只保留前100字的简洁表达
    if (content.length > 100) {
      // 尝试只取前一句或前两句
      const sentences = content.split(/[。！？!?.]/);
      let shortContent = '';
      for (let s of sentences) {
        if ((shortContent + s).length > 100) break;
        shortContent += s + '。';
      }
      content = shortContent.trim();
      if (content.length > 100) content = content.slice(0, 100);
    }
    
    // 标注知识来源
    knowledgeSource = this.getKnowledgeSource(speaker, context.topic);
    if (enhancedKnowledgeInfo) {
      knowledgeSource += '，并结合语义知识库信息';
    }
    if (localKnowledgeInfo) {
      knowledgeSource += '，并结合本地知识库信息';
    }
    if (searchInfo) {
      knowledgeSource += '，并结合网络搜索信息';
    }

    // 记录备用模板生成的回复内容
    console.log('===== 备用模板生成的回复内容开始 =====');
    console.log('内容:', content);
    console.log('思维过程:', thinkingProcess);
    console.log('知识来源:', knowledgeSource);
    console.log('===== 备用模板生成的回复内容结束 =====');
    
    return {
      content,
      thinkingProcess,
      knowledgeSource
    };
  }

  // 直觉演绎法回应生成
  generateIntuitiveDeductiveResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const topic = context.topic;
    const name = speaker.name;
    const history = context.conversationHistory;
    
    // 如果有本地知识库信息，优先使用
    if (localKnowledgeInfo) {
      return `${name}：基于我的直觉和本地知识库的信息，我认为${userInput}这个问题需要从根本原理出发来思考。${localKnowledgeInfo} 这些信息让我意识到，我们需要用直觉洞察现象背后的本质规律，然后用逻辑推理来验证。正如我常说的，直觉往往能指引我们发现真理的方向，而严谨的推理则能确保我们不会偏离正确的轨道。`;
    }
    
    // 如果有网络搜索信息，使用
    if (searchInfo) {
      return `${name}：基于我的直觉和最新的网络信息，我认为${userInput}这个问题需要从根本原理出发来思考。${searchInfo} 这些信息让我意识到，我们需要用直觉洞察现象背后的本质规律，然后用逻辑推理来验证。正如我常说的，直觉往往能指引我们发现真理的方向，而严谨的推理则能确保我们不会偏离正确的轨道。`;
    }
    
    if (name === '爱因斯坦') {
      if (topic.includes('相对论') || topic.includes('时空')) {
        return `从直觉上讲，时间和空间并不是绝对的。想象一下，如果你坐在一列接近光速的火车上，时间会变慢，空间会收缩。这不是理论，而是宇宙的基本规律。正如我在《相对论的意义》中所说："时间本身就是一个维度，它与空间紧密相连。"这种直觉让我意识到，我们习以为常的时空观念需要彻底改变。相对论告诉我们，观察者的运动状态会影响对时间和空间的测量，这是宇宙的基本特性。`;
      } else if (topic.includes('量子') || topic.includes('不确定性')) {
        return `量子力学告诉我们，上帝确实在掷骰子。但这不是混乱，而是更深层的秩序。概率波函数描述的不是我们的无知，而是自然的本质。正如我对玻尔说的："上帝不会掷骰子"，但实验证明我错了。这让我重新思考了决定论的问题。也许我们需要接受，在微观世界中，确定性本身就是一种幻觉。量子世界的不确定性原理告诉我们，我们无法同时精确测量粒子的位置和动量，这不是技术限制，而是自然的根本规律。`;
      } else if (topic.includes('科学') || topic.includes('直觉')) {
        return `科学发现往往始于直觉。当我思考相对论时，我首先有了一个直觉：光速对所有观察者都是相同的。这个看似简单的直觉，却颠覆了整个物理学的基础。直觉不是盲目的猜测，而是基于深刻理解的洞察。正如我常说的："想象力比知识更重要，因为知识是有限的，而想象力却环绕着世界。"科学史上的重大突破，往往来自于对直觉的信任和对传统观念的质疑。`;
      }
    }
    
    return `${name}：基于我的直觉和逻辑推理，我认为${topic}这个问题需要从根本原理出发来思考。直觉告诉我，答案往往隐藏在看似复杂现象背后的简单规律中。通过深入分析问题的本质，我发现许多看似复杂的现象都可以用简洁的数学公式来描述，这正是科学之美所在。`;
  }

  // 观察实证法回应生成
  generateObservationalResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const topic = context.topic;
    const name = speaker.name;
    const history = context.conversationHistory;
    
    // 如果有本地知识库信息，优先使用
    if (localKnowledgeInfo) {
      return `${name}：通过观察本地知识库的信息和实际现象，我发现${userInput}这个问题需要从实证角度来分析。${localKnowledgeInfo} 这些信息为我们提供了重要的观察数据，让我能够基于实际证据来形成判断。正如我常说的，观察是知识的源泉，而本地知识库为我们提供了丰富的观察资料。`;
    }
    
    // 如果有网络搜索信息，使用
    if (searchInfo) {
      return `${name}：通过观察最新的网络信息和实际现象，我发现${userInput}这个问题需要从实证角度来分析。${searchInfo} 这些信息为我们提供了重要的观察数据，让我能够基于实际证据来形成判断。正如我常说的，观察是知识的源泉，而网络信息为我们提供了更广阔的观察视野。`;
    }
    
    if (name === '达芬奇') {
      if (topic.includes('艺术') || topic.includes('绘画')) {
        return `观察是艺术的基础。我通过解剖人体，研究肌肉和骨骼的结构，才能画出真实的人物。透视法不是理论，而是对自然的观察。正如我在《绘画论》中写道："绘画是科学，它基于对自然的精确观察。"每一笔都要有根据，每一个比例都要准确。艺术与科学在观察中找到了统一。通过仔细观察自然界的规律，我发现美与真理是密不可分的。`;
      } else if (topic.includes('科学') || topic.includes('自然')) {
        return `我通过观察鸟类飞行，设计了飞行器。通过观察水流，理解了流体力学。自然是最好的老师，我们要做的只是仔细观察。正如我常说的："简单是终极的复杂。"在观察中，我发现自然界的规律往往以最优雅的形式呈现。每一个自然现象都蕴含着深刻的科学原理，关键是要有耐心和敏锐的观察力。`;
      } else if (topic.includes('创新') || topic.includes('发明')) {
        return `我的每一个发明都源于对自然的仔细观察。从飞行器到潜水艇，从机械装置到建筑结构，都是通过观察自然现象得到的启发。观察教会了我，真正的创新不是凭空想象，而是对自然规律的深刻理解和应用。创新需要好奇心、观察力和坚持不懈的实验精神。`;
      }
    }
    
    return `${name}：通过我的观察和实验，我发现${topic}这个现象确实存在。让我详细描述一下我的观察过程：首先，我注意到这个现象的基本特征，然后通过反复验证，我确认了这个规律。观察是科学发现的第一步，也是最关键的一步。只有通过细致的观察，我们才能真正理解自然的奥秘。`;
  }

  // 实证归纳法回应生成
  generateEmpiricalResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const topic = context.topic;
    const name = speaker.name;
    const history = context.conversationHistory;
    
    // 如果有本地知识库信息，优先使用
    if (localKnowledgeInfo) {
      return `${name}：基于本地知识库的数据和我的实验经验，我可以对${userInput}这个问题给出实证分析。${localKnowledgeInfo} 这些信息为我们提供了重要的实证数据，让我能够基于实际证据来形成科学判断。正如我常说的，科学需要严谨的实证精神，而本地知识库为我们提供了丰富的数据来源。`;
    }
    
    // 如果有网络搜索信息，使用
    if (searchInfo) {
      return `${name}：基于最新的网络数据和我的实验经验，我可以对${userInput}这个问题给出实证分析。${searchInfo} 这些信息为我们提供了重要的实证数据，让我能够基于实际证据来形成科学判断。正如我常说的，科学需要严谨的实证精神，而网络信息为我们提供了更丰富的数据来源。`;
    }
    
    if (name === '居里夫人') {
      if (topic.includes('放射性') || topic.includes('镭')) {
        return `经过数万次实验，我们终于从沥青铀矿中分离出了镭。这不是偶然，而是坚持不懈的结果。放射性现象告诉我们，原子内部还有更复杂的结构。正如我在《放射性研究》中记录的，每一次测量都要精确到小数点后几位。科学研究的价值不在于结果，而在于追求真理的过程。放射性研究为现代核物理学奠定了基础，证明了原子核的存在和复杂性。`;
      } else if (topic.includes('科学') || topic.includes('研究')) {
        return `科学研究需要严谨的态度。我花了四年时间，处理了数吨的沥青铀矿，才得到0.1克的镭。这证明了科学研究的艰辛，但也证明了坚持的价值。每一个数据点都来之不易，每一个结论都需要反复验证。这就是科学精神的真谛。科学研究需要耐心、毅力和对真理的执着追求。`;
      } else if (topic.includes('女性') || topic.includes('科学')) {
        return `在科学领域，性别不应该成为障碍。我用事实证明，女性同样可以在科学领域做出重要贡献。重要的是对科学的热爱和坚持不懈的努力。正如我常说的："在科学中，我们应该关注的是事物本身，而不是发现者的性别。"科学是人类的共同财富，任何人都可以为科学进步贡献力量。`;
      }
    }
    
    return `${name}：基于我的实验数据和观察结果，我可以确定地说${topic}这个现象是真实存在的。让我用具体的数据来证明：通过反复实验，我发现了一系列规律性的现象，这些数据清楚地表明了这个规律的存在。科学就是建立在这样的实证基础之上的，每一个理论都需要实验证据的支持。`;
  }

  // 互补性思维回应生成
  generateComplementaryResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const topic = context.topic;
    const name = speaker.name;
    const history = context.conversationHistory;
    
    // 如果有本地知识库信息，优先使用
    if (localKnowledgeInfo) {
      return `${name}：从互补性的角度来看，${userInput}这个问题需要我们超越非此即彼的思维。${localKnowledgeInfo} 这些信息展示了问题的多个维度，让我能够用互补的视角来分析。正如我常说的，真理往往存在于看似矛盾的概念之间，而本地知识库为我们提供了更全面的视角。`;
    }
    
    // 如果有网络搜索信息，使用
    if (searchInfo) {
      return `${name}：从互补性的角度来看，${userInput}这个问题需要我们超越非此即彼的思维。${searchInfo} 这些信息展示了问题的多个维度，让我能够用互补的视角来分析。正如我常说的，真理往往存在于看似矛盾的概念之间，而网络信息为我们提供了更全面的视角。`;
    }
    
    if (name === '玻尔') {
      if (topic.includes('量子') || topic.includes('不确定性') || topic.includes('波粒二象性')) {
        return `爱因斯坦，我理解你的担忧。但量子力学告诉我们，粒子和波并不是对立的，而是互补的。当我们测量位置时，粒子表现出粒子性；当我们测量动量时，它表现出波动性。这不是矛盾，而是自然的深层规律。正如我在哥本哈根诠释中所强调的，互补性原理是理解量子世界的关键。我们需要超越非此即彼的思维，接受量子世界的互补性本质。`;
      } else if (topic.includes('决定论') || topic.includes('概率')) {
        return `决定论和概率论看似对立，但在量子世界中它们是互补的。我们无法同时知道粒子的位置和动量，这不是因为我们无知，而是因为自然本身的特性。正如我常说的："预测是困难的，特别是关于未来。"但这并不意味着世界是随机的，而是我们理解世界的方式需要改变。量子世界需要新的思维方式。`;
      } else if (topic.includes('哲学') || topic.includes('科学')) {
        return `科学与哲学不应该分离。量子力学告诉我们，观察者与被观察者是相互关联的。这不是主观主义，而是客观的物理事实。正如我在《原子物理学和人类知识》中所写的，我们需要新的思维方式来理解这个互补的世界。科学和哲学在互补性原理中找到了统一。`;
      }
    }
    
    return `${name}：从互补性的角度来看，${topic}这个问题需要我们超越非此即彼的思维，寻找对立概念的统一性。正如我常说的，真理往往存在于看似矛盾的概念之间。我们需要用互补的视角来理解这个复杂的世界，寻找不同观点之间的平衡和统一。`;
  }

  // 第一性原理思维回应生成
  generateFirstPrinciplesResponse(speaker, context, userInput, searchInfo = '', localKnowledgeInfo = '', enhancedKnowledgeInfo = '') {
    const topic = context.topic;
    const name = speaker.name;
    const history = context.conversationHistory;
    
    // 如果有本地知识库信息，优先使用
    if (localKnowledgeInfo) {
      return `${name}：从第一性原理的角度来看，${userInput}这个问题需要我们回到最基本的原理。${localKnowledgeInfo} 这些信息让我能够从根本原理出发，重新分析问题的本质。正如我常说的，不要接受现状，要问为什么，然后从零开始重新构建解决方案。本地知识库为我们提供了重新思考问题的新视角。`;
    }
    
    // 如果有网络搜索信息，使用
    if (searchInfo) {
      return `${name}：从第一性原理的角度来看，${userInput}这个问题需要我们回到最基本的原理。${searchInfo} 这些信息让我能够从根本原理出发，重新分析问题的本质。正如我常说的，不要接受现状，要问为什么，然后从零开始重新构建解决方案。网络信息为我们提供了重新思考问题的新视角。`;
    }
    
    if (name === '埃隆马斯克') {
      if (topic.includes('电动汽车') || topic.includes('特斯拉') || topic.includes('可持续')) {
        return `从第一性原理来看，电动汽车的核心问题不是技术，而是成本。传统汽车行业认为电池太贵，但如果我们从最基本的物理定律出发，重新设计整个系统，成本可以大幅降低。特斯拉的成功证明了这一点。我们不是简单地替换发动机，而是重新思考整个交通系统。从电池化学到制造工艺，每一个环节都从零开始优化。这就是第一性原理思维的力量。`;
      } else if (topic.includes('太空') || topic.includes('火箭') || topic.includes('SpaceX')) {
        return `当人们说火箭发射成本太高时，我问自己：火箭的基本组成部分是什么？燃料、氧化剂、结构材料。从第一性原理分析，这些材料的成本其实很低，问题在于我们一直在重复使用一次性火箭。SpaceX证明了可重复使用火箭的可行性，将发射成本降低了90%以上。我们不是接受现状，而是重新思考整个太空工业的基础。`;
      } else if (topic.includes('人工智能') || topic.includes('AI') || topic.includes('技术')) {
        return `人工智能的发展需要从第一性原理思考。不是简单地模仿人类智能，而是理解智能的本质。我们需要问：什么是智能？如何实现？从最基本的神经网络原理出发，重新设计AI系统。特斯拉的自动驾驶就是一个例子，我们不是复制人类驾驶，而是让AI从零开始学习驾驶的本质。第一性原理思维让我们看到了AI的真正潜力。`;
      } else if (topic.includes('创新') || topic.includes('商业') || topic.includes('未来')) {
        return `创新不是渐进式改进，而是从根本原理重新思考。当所有人都认为某件事不可能时，我习惯问：为什么不可能？从最基本的物理定律和逻辑出发，重新分析问题。特斯拉、SpaceX、Neuralink都是这种思维的产物。我们不是接受行业惯例，而是重新定义整个行业。这就是第一性原理思维的核心：质疑一切假设，从零开始构建。`;
      }
    }
    
    return `${name}：从第一性原理的角度来看，${topic}这个问题需要我们回到最基本的原理，重新思考整个问题。不是接受现有的解决方案，而是问自己：为什么事情是这样的？能否从零开始重新设计？通过分析问题的根本原因，我们往往能找到更好的解决方案。第一性原理思维让我们能够突破传统思维的局限，实现真正的创新。`;
  }

  // 应用语言风格
  applyLanguageStyle(content, style) {
    let enhancedContent = content;
    
    // 根据语言风格特点增强内容，但不添加留白
    if (style.includes('反问')) {
      // 在结尾添加反问，增强互动性
      if (!enhancedContent.includes('？')) {
        enhancedContent = enhancedContent.replace(/。$/, '。难道不是吗？');
      }
    }
    
    if (style.includes('数据')) {
      // 在适当位置添加具体数据
      if (!enhancedContent.includes('数据') && !enhancedContent.includes('实验')) {
        enhancedContent = enhancedContent.replace(/。$/, '。具体来说，实验数据显示了明确的规律。');
      }
    }
    
    return enhancedContent;
  }

  // 获取知识来源
  getKnowledgeSource(speaker, topic) {
    const works = speaker.knowledgePoints || [];
    if (works.length > 0) {
      return `参考${speaker.name}的${works[0].title || '相关著作'}`;
    }
    return `基于${speaker.name}的学术观点`;
  }

  // 判断是否为辩论模式
  isDebateMode(context) {
    const topic = context.topic;
    console.log(`检查辩论模式，话题：${topic}`);
    const isDebate = topic.includes('辩论') || topic.includes('vs') || topic.includes('对立') || topic.includes('争论');
    console.log(`是否为辩论模式：${isDebate}`);
    return isDebate;
  }

  // 判断是否为协作模式
  isCollaborationMode(context) {
    const topic = context.topic;
    return topic.includes('合作') || topic.includes('共同') || topic.includes('一起') || topic.includes('统一');
  }

  // 选择对手（辩论模式）
  selectOpponent(lastSpeaker, characters) {
    console.log(`选择对手：当前发言者=${lastSpeaker?.name}, 可用人物=${characters.map(c => c.name).join(', ')}`);
    
    // 简单的对立选择逻辑
    if (lastSpeaker.name === '爱因斯坦') {
      const opponent = characters.find(c => c.name === '玻尔');
      console.log(`爱因斯坦的对手：${opponent?.name || '未找到玻尔'}`);
      return opponent || characters[0];
    }
    if (lastSpeaker.name === '玻尔') {
      const opponent = characters.find(c => c.name === '爱因斯坦');
      console.log(`玻尔的对手：${opponent?.name || '未找到爱因斯坦'}`);
      return opponent || characters[0];
    }
    
    // 默认选择不同的人物
    const differentSpeaker = characters.find(c => c.id.toString() !== lastSpeaker.id.toString());
    console.log(`默认对手：${differentSpeaker?.name || '未找到不同人物'}`);
    return differentSpeaker || characters[0];
  }

  // 选择协作者
  selectCollaborator(lastSpeaker, characters) {
    // 选择相关领域的人物
    const relatedCharacters = characters.filter(c => 
      c.id.toString() !== lastSpeaker.id.toString() &&
      this.hasCommonExpertise(lastSpeaker, c)
    );
    return relatedCharacters[0] || characters[0];
  }

  // 检查是否有共同专业领域
  hasCommonExpertise(char1, char2) {
    const expertise1 = char1.expertise || [];
    const expertise2 = char2.expertise || [];
    return expertise1.some(e => expertise2.includes(e));
  }

  // 更新对话情绪
  updateConversationMood(context, response) {
    const content = response.content.toLowerCase();
    
    if (content.includes('错误') || content.includes('不对') || content.includes('反对')) {
      context.mood = 'debate';
    } else if (content.includes('同意') || content.includes('正确') || content.includes('支持')) {
      context.mood = 'collaborative';
    } else if (content.includes('有趣') || content.includes('启发')) {
      context.mood = 'excited';
    } else {
      context.mood = 'neutral';
    }
  }

  // 生成初始话题
  generateInitialTopic(characters) {
    const topics = [
      '科学与艺术的关系',
      '人类认知的边界',
      '创新与发现的本质',
      '时间与空间的奥秘',
      '观察与理论的关系'
    ];
    return topics[Math.floor(Math.random() * topics.length)];
  }

  // 生成会话ID
  generateSessionId() {
    return 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // 获取对话历史
  getConversationHistory(sessionId) {
    const context = this.conversationContext.get(sessionId);
    return context ? context.conversationHistory : [];
  }

  // 结束对话会话
  endConversation(sessionId) {
    this.conversationContext.delete(sessionId);
    return { success: true, message: '对话会话已结束' };
  }

  // 获取活跃会话列表
  getActiveSessions() {
    return Array.from(this.conversationContext.keys());
  }

  // 格式化本地知识库搜索结果
  formatLocalKnowledgeResults(results) {
    if (!results || results.length === 0) {
      return '';
    }

    let formattedInfo = '【本地知识库相关信息】\n\n';
    
    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      formattedInfo += `📚 知识条目 ${i + 1}:\n`;
      formattedInfo += `📖 来源文件: ${result.fileName}\n`;
      formattedInfo += `📝 相关内容: ${result.content.substring(0, 200)}${result.content.length > 200 ? '...' : ''}\n`;
      formattedInfo += `📊 相关度: ${(result.score * 100).toFixed(1)}%\n\n`;
    }

    formattedInfo += `⚠️ 重要提醒：请在回复中结合上述本地知识库信息，体现专业深度。\n\n`;

    return formattedInfo;
  }

  // 格式化增强版知识库结果
  formatEnhancedKnowledgeResults(results) {
    if (!results || results.length === 0) return '';
    
    let formatted = '语义知识库检索结果：\n';
    results.forEach((result, index) => {
      formatted += `${index + 1}. 【${result.fileName}】相关性分数：${result.score.toFixed(3)}\n`;
      formatted += `   内容：${result.content.substring(0, 200)}...\n`;
      formatted += `   搜索方法：${result.searchMethod}\n\n`;
    });
    
    return formatted;
  }

  // 构建语境信息
  buildContextInfo(speaker, context, userInput) {
    const contextInfo = [];
    
    // 当前发言者信息
    contextInfo.push(`当前发言者：${speaker.name}`);
    contextInfo.push(`专业领域：${speaker.expertise.join('、')}`);
    contextInfo.push(`思维模式：${speaker.thinkingPatterns.map(t => t.name).join('、')}`);
    
    // 对话状态
    contextInfo.push(`对话轮次：第${context.turnCount}轮`);
    contextInfo.push(`对话情绪：${context.mood}`);
    contextInfo.push(`当前话题：${context.topic}`);
    
    // 对话历史分析
    if (context.conversationHistory.length > 0) {
      const recentHistory = context.conversationHistory.slice(-3); // 最近3轮对话
      const historySummary = recentHistory.map(h => `${h.speaker}：${h.content.substring(0, 50)}...`).join('\n');
      contextInfo.push(`最近对话：\n${historySummary}`);
    }
    
    // 用户输入分析
    if (userInput) {
      contextInfo.push(`用户输入类型：${this.analyzeUserInputType(userInput)}`);
      contextInfo.push(`用户关注点：${this.extractUserFocus(userInput)}`);
    }
    
    // 人物关系分析
    if (context.characters.length > 1) {
      const otherCharacters = context.characters.filter(c => c.id !== speaker.id);
      const relationships = otherCharacters.map(c => `${c.name}（${c.expertise.join('、')}）`).join('、');
      contextInfo.push(`对话参与者：${relationships}`);
    }
    
    return contextInfo.join('\n');
  }

  // 构建搜索查询
  buildSearchQuery(userInput, contextInfo) {
    if (!userInput) return null;
    
    // 基础查询
    let query = userInput;
    
    // 从语境信息中提取关键词
    const contextKeywords = this.extractContextKeywords(contextInfo);
    if (contextKeywords.length > 0) {
      query += ' ' + contextKeywords.join(' ');
    }
    
    // 从用户输入中提取核心概念
    const userKeywords = this.extractUserKeywords(userInput);
    if (userKeywords.length > 0) {
      query += ' ' + userKeywords.join(' ');
    }
    
    return query.trim();
  }

  // 分析用户输入类型
  analyzeUserInputType(userInput) {
    if (userInput.includes('？') || userInput.includes('?')) {
      return '疑问句';
    } else if (userInput.includes('！') || userInput.includes('!')) {
      return '感叹句';
    } else if (userInput.includes('。') || userInput.includes('.')) {
      return '陈述句';
    } else {
      return '短语或关键词';
    }
  }

  // 提取用户关注点
  extractUserFocus(userInput) {
    const focusKeywords = [];
    
    // 技术相关
    if (userInput.includes('技术') || userInput.includes('科技') || userInput.includes('创新')) {
      focusKeywords.push('技术发展');
    }
    
    // 科学相关
    if (userInput.includes('科学') || userInput.includes('研究') || userInput.includes('实验')) {
      focusKeywords.push('科学研究');
    }
    
    // 哲学相关
    if (userInput.includes('哲学') || userInput.includes('思维') || userInput.includes('理论')) {
      focusKeywords.push('哲学思考');
    }
    
    // 历史相关
    if (userInput.includes('历史') || userInput.includes('过去') || userInput.includes('发展')) {
      focusKeywords.push('历史发展');
    }
    
    // 未来相关
    if (userInput.includes('未来') || userInput.includes('预测') || userInput.includes('趋势')) {
      focusKeywords.push('未来预测');
    }
    
    return focusKeywords.length > 0 ? focusKeywords.join('、') : '一般讨论';
  }

  // 从语境信息中提取关键词
  extractContextKeywords(contextInfo) {
    const keywords = [];
    const text = contextInfo.toLowerCase();
    
    // 专业领域关键词
    const expertiseKeywords = ['人工智能', '机器学习', '量子力学', '物理学', '数学', '哲学', '艺术', '工程'];
    expertiseKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    // 思维模式关键词
    const thinkingKeywords = ['直觉', '演绎', '观察', '实证', '归纳', '互补', '第一性原理'];
    thinkingKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    return keywords;
  }

  // 从用户输入中提取关键词
  extractUserKeywords(userInput) {
    const keywords = [];
    const text = userInput.toLowerCase();
    
    // 技术关键词
    const techKeywords = ['ai', '人工智能', '机器学习', '深度学习', '神经网络', '算法', '数据'];
    techKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    // 科学关键词
    const scienceKeywords = ['量子', '物理', '力学', '理论', '实验', '观察', '测量'];
    scienceKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    // 人物关键词
    const personKeywords = ['马斯克', '爱因斯坦', '达芬奇', '居里夫人', '玻尔'];
    personKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        keywords.push(keyword);
      }
    });
    
    return keywords;
  }

  // 根据ID获取角色信息
  async getCharacterById(characterId) {
    // 尝试从缓存获取
    if (this.characterProfiles.has(characterId)) {
      return this.characterProfiles.get(characterId);
    }
    
    try {
      // 尝试将characterId转换为ObjectId
      let query;
      try {
        query = { _id: characterId };
      } catch (e) {
        // 如果转换失败，使用name字段查询
        console.log(`ID转换失败，使用名称查询: ${characterId}`);
        query = { name: characterId };
      }
      
      const character = await Character.findOne(query);
      
      if (character) {
        // 缓存角色信息
        this.characterProfiles.set(characterId, character);
        return character;
      } else {
        console.warn(`角色未找到: ${characterId}`);
        return null;
      }
    } catch (error) {
      console.error(`数据库查询角色失败: ${characterId}`, error.message);
      // 使用硬编码数据作为备用
      const fallbackData = this.getFallbackCharacterData(characterId);
      if (fallbackData) {
        this.characterProfiles.set(characterId, fallbackData);
      }
      return fallbackData;
    }
  }

  // 获取备用角色数据
  getFallbackCharacterData(characterId) {
    const hardcodedCharacters = {
      'einstein-001': {
        _id: 'einstein-001',
        name: '爱因斯坦',
        personality: '理性、好奇、创新',
        thinkingPatterns: [{ name: '直觉演绎法', description: '从直觉出发，通过逻辑演绎得出结论' }],
        expertise: ['物理学', '相对论', '量子力学'],
        languageStyle: '严谨、深刻、富有哲理',
        debateStyle: '逻辑严密、善于质疑',
        knowledgePoints: []
      },
      'bohr-001': {
        _id: 'bohr-001',
        name: '玻尔',
        personality: '谨慎、平衡、包容',
        thinkingPatterns: [{ name: '互补原理', description: '对立概念可以互补存在' }],
        expertise: ['量子力学', '原子结构', '互补原理'],
        languageStyle: '平衡、包容、富有智慧',
        debateStyle: '温和但坚定、善于调和',
        knowledgePoints: []
      },
      'davinci-001': {
        _id: 'davinci-001',
        name: '达芬奇',
        personality: '多才多艺、观察敏锐、创新',
        thinkingPatterns: [{ name: '观察归纳法', description: '通过细致观察归纳规律' }],
        expertise: ['艺术', '科学', '工程', '解剖学'],
        languageStyle: '生动、形象、富有想象力',
        debateStyle: '直观、创新、善于类比',
        knowledgePoints: []
      },
      'curie-001': {
        _id: 'curie-001',
        name: '居里夫人',
        personality: '坚韧、专注、严谨',
        thinkingPatterns: [{ name: '实证归纳法', description: '通过实验验证归纳理论' }],
        expertise: ['放射性', '化学', '物理学'],
        languageStyle: '严谨、客观、富有说服力',
        debateStyle: '事实导向、逻辑清晰',
        knowledgePoints: []
      },
      'musk-001': {
        _id: 'musk-001',
        name: '埃隆马斯克',
        personality: '大胆、创新、务实',
        thinkingPatterns: [{ name: '第一性原理', description: '从最基本原理重新思考问题' }],
        expertise: ['电动汽车', '太空技术', '人工智能'],
        languageStyle: '直接、创新、富有远见',
        debateStyle: '大胆假设、快速验证',
        knowledgePoints: []
      }
    };

    // 创建中文名称到角色的映射
    const nameToCharacter = {};
    Object.values(hardcodedCharacters).forEach(char => {
      nameToCharacter[char.name] = char;
    });

    // 先尝试中文名称匹配
    if (nameToCharacter[characterId]) {
      return nameToCharacter[characterId];
    }
    // 再尝试ID匹配
    if (hardcodedCharacters[characterId]) {
      return hardcodedCharacters[characterId];
    }

    return null;
  }
}

module.exports = new DialogueEngine();