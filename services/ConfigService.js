const fs = require('fs').promises;
const path = require('path');

class ConfigService {
  constructor() {
    this.configPath = path.join(__dirname, '../config/app-config.json');
    this.defaultConfig = {
      apis: {
        qwen: {
          enabled: true,
          apiKey: process.env.QWEN_API_KEY || 'sk-94220d4351d14e39932ec683e9b31b72',
          baseUrl: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
          model: 'qwen-max',
          timeout: 30000,
          maxTokens: 2000,
          temperature: 0.7
        },
        webSearch: {
          enabled: true,
          provider: 'bocha',
          apiKey: process.env.BOCHA_API_KEY || '',
          baseUrl: 'https://api.bochaai.com/v1/web/search',
          timeout: 10000,
          maxResults: 10,
          language: 'zh-CN'
        },
        openai: {
          enabled: false,
          apiKey: process.env.OPENAI_API_KEY || '',
          baseUrl: 'https://api.openai.com/v1/chat/completions',
          model: 'gpt-4',
          timeout: 30000,
          maxTokens: 2000,
          temperature: 0.7
        },
        anthropic: {
          enabled: false,
          apiKey: process.env.ANTHROPIC_API_KEY || '',
          baseUrl: 'https://api.anthropic.com/v1/messages',
          model: 'claude-3-sonnet',
          timeout: 30000,
          maxTokens: 2000,
          temperature: 0.7
        },
        gemini: {
          enabled: false,
          apiKey: process.env.GEMINI_API_KEY || '',
          baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
          model: 'gemini-pro',
          timeout: 30000,
          maxTokens: 2000,
          temperature: 0.7
        },
        embedding: {
          enabled: true,
          provider: 'local',
          model: 'local-embedding',
          dimensions: 768,
          maxTokens: 512
        }
      },
      prompts: {
        systemPrompt: {
          dialogue: "你是{characterName}，性格：{personality}，思维模式：{thinkingPattern}，专业领域：{expertise}，语言风格：{languageStyle}。请严格按照这个身份进行回复。",
          analysis: "请基于提供的内容进行深度分析，体现专业性和逻辑性。"
        },
        userPrompt: {
          dialoguePrefix: "=== 对话语境信息 ===\n当前话题：{topic}\n对话轮次：第{turn}轮\n对话情绪：{mood}\n当前发言者：{speaker}",
          requirements: "=== 回复要求 ===\n请基于以上信息，用{speaker}的身份和风格，结合你的专业背景和思维模式，给出有见地的回复。",
          constraints: "回复必须简洁明了，整体不超过100字。"
        }
      },
      dialogueCards: {
        defaultCombinations: [
          {
            id: "physics-debate",
            name: "物理学家辩论",
            description: "爱因斯坦与玻尔关于量子力学的经典辩论",
            characters: ["爱因斯坦", "玻尔"],
            topic: "量子力学的本质：决定论 vs 概率论",
            mode: "debate",
            enabled: true
          },
          {
            id: "science-art",
            name: "科学与艺术对话",
            description: "达芬奇与爱因斯坦探讨科学与艺术的关系",
            characters: ["达芬奇", "爱因斯坦"],
            topic: "科学与艺术：观察与直觉的统一",
            mode: "collaboration",
            enabled: true
          },
          {
            id: "future-tech",
            name: "未来科技对话",
            description: "马斯克与爱因斯坦探讨科技发展的未来",
            characters: ["埃隆马斯克", "爱因斯坦"],
            topic: "科技革命：从相对论到人工智能",
            mode: "collaboration",
            enabled: true
          }
        ]
      },
      settings: {
        maxDialogueLength: 100,
        sessionTimeout: 3600000, // 1小时
        enableWebSearch: true,
        enableLocalKnowledge: true,
        debugMode: false
      }
    };
  }

  // 加载配置
  async loadConfig() {
    try {
      const configData = await fs.readFile(this.configPath, 'utf8');
      const config = JSON.parse(configData);
      
      // 合并默认配置，确保所有必需的字段都存在
      return this.mergeConfig(this.defaultConfig, config);
    } catch (error) {
      console.log('📝 配置文件不存在，使用默认配置');
      await this.saveConfig(this.defaultConfig);
      return this.defaultConfig;
    }
  }

  // 保存配置
  async saveConfig(config) {
    try {
      const configDir = path.dirname(this.configPath);
      await fs.mkdir(configDir, { recursive: true });
      await fs.writeFile(this.configPath, JSON.stringify(config, null, 2), 'utf8');
      console.log('✅ 配置保存成功');
      return true;
    } catch (error) {
      console.error('❌ 配置保存失败:', error);
      throw new Error('保存配置失败: ' + error.message);
    }
  }

  // 更新配置
  async updateConfig(updates) {
    try {
      const currentConfig = await this.loadConfig();
      const newConfig = this.mergeConfig(currentConfig, updates);
      await this.saveConfig(newConfig);
      return newConfig;
    } catch (error) {
      throw new Error('更新配置失败: ' + error.message);
    }
  }

  // 获取特定配置项
  async getConfigSection(section) {
    const config = await this.loadConfig();
    return config[section] || {};
  }

  // 更新特定配置项
  async updateConfigSection(section, data) {
    const config = await this.loadConfig();
    config[section] = { ...config[section], ...data };
    await this.saveConfig(config);
    return config[section];
  }

  // 重置配置为默认值
  async resetConfig() {
    await this.saveConfig(this.defaultConfig);
    return this.defaultConfig;
  }

  // 验证API配置
  async validateApiConfig(apiType, config) {
    switch (apiType) {
      case 'qwen':
        return this.validateQwenConfig(config);
      case 'webSearch':
        return this.validateWebSearchConfig(config);
      case 'openai':
        return this.validateOpenAIConfig(config);
      case 'anthropic':
        return this.validateAnthropicConfig(config);
      case 'gemini':
        return this.validateGeminiConfig(config);
      case 'embedding':
        return this.validateEmbeddingConfig(config);
      default:
        return { valid: false, error: '未知的API类型' };
    }
  }

  // 验证通义千问API配置
  async validateQwenConfig(config) {
    if (!config.apiKey) {
      return { valid: false, error: 'API Key不能为空' };
    }

    try {
      const axios = require('axios');
      const response = await axios.post(
        config.baseUrl,
        {
          model: config.model,
          input: {
            messages: [{ role: 'user', content: '测试' }]
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      return { valid: true, message: 'API配置有效' };
    } catch (error) {
      return { 
        valid: false, 
        error: `API验证失败: ${error.response?.data?.message || error.message}` 
      };
    }
  }

  // 验证网络搜索API配置
  async validateWebSearchConfig(config) {
    if (!config.apiKey && config.enabled) {
      return { valid: false, error: 'API Key不能为空' };
    }

    if (!config.enabled) {
      return { valid: true, message: 'API已禁用，无需验证' };
    }

    try {
      const axios = require('axios');
      const response = await axios.get(
        config.baseUrl + '?q=test&key=' + config.apiKey,
        { timeout: 5000 }
      );
      
      return { valid: true, message: 'API配置有效' };
    } catch (error) {
      return { 
        valid: false, 
        error: `API验证失败: ${error.response?.data?.message || error.message}` 
      };
    }
  }

  // 验证OpenAI API配置
  async validateOpenAIConfig(config) {
    if (!config.apiKey && config.enabled) {
      return { valid: false, error: 'API Key不能为空' };
    }

    if (!config.enabled) {
      return { valid: true, message: 'API已禁用，无需验证' };
    }

    try {
      const axios = require('axios');
      const response = await axios.post(
        config.baseUrl,
        {
          model: config.model || 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: 'Hello' }],
          max_tokens: config.maxTokens || 10
        },
        {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      return { valid: true, message: 'OpenAI API连接成功' };
    } catch (error) {
      return { 
        valid: false, 
        error: `OpenAI API验证失败: ${error.response?.data?.error?.message || error.message}` 
      };
    }
  }

  // 验证Anthropic Claude API配置
  async validateAnthropicConfig(config) {
    if (!config.apiKey && config.enabled) {
      return { valid: false, error: 'API Key不能为空' };
    }

    if (!config.enabled) {
      return { valid: true, message: 'API已禁用，无需验证' };
    }

    try {
      const axios = require('axios');
      const response = await axios.post(
        config.baseUrl,
        {
          model: config.model || 'claude-3-sonnet',
          max_tokens: config.maxTokens || 10,
          messages: [{ role: 'user', content: 'Hello' }]
        },
        {
          headers: {
            'x-api-key': config.apiKey,
            'Content-Type': 'application/json',
            'anthropic-version': '2023-06-01'
          },
          timeout: 5000
        }
      );
      
      return { valid: true, message: 'Claude API连接成功' };
    } catch (error) {
      return { 
        valid: false, 
        error: `Claude API验证失败: ${error.response?.data?.error?.message || error.message}` 
      };
    }
  }

  // 验证Google Gemini API配置
  async validateGeminiConfig(config) {
    if (!config.apiKey && config.enabled) {
      return { valid: false, error: 'API Key不能为空' };
    }

    if (!config.enabled) {
      return { valid: true, message: 'API已禁用，无需验证' };
    }

    try {
      const axios = require('axios');
      const response = await axios.post(
        `${config.baseUrl}/${config.model || 'gemini-pro'}:generateContent?key=${config.apiKey}`,
        {
          contents: [{
            parts: [{
              text: 'Hello'
            }]
          }]
        },
        {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 5000
        }
      );
      
      return { valid: true, message: 'Gemini API连接成功' };
    } catch (error) {
      return { 
        valid: false, 
        error: `Gemini API验证失败: ${error.response?.data?.error?.message || error.message}` 
      };
    }
  }

  // 验证Embedding API配置
  async validateEmbeddingConfig(config) {
    if (!config.enabled) {
      return { valid: true, message: 'API已禁用，无需验证' };
    }

    if (config.provider === 'local') {
      return { valid: true, message: '本地Embedding服务无需验证' };
    }

    if (!config.apiKey && config.provider !== 'local') {
      return { valid: false, error: 'API Key不能为空' };
    }

    try {
      const axios = require('axios');
      let response;
      
      if (config.provider === 'openai') {
        response = await axios.post(
          'https://api.openai.com/v1/embeddings',
          {
            model: config.model || 'text-embedding-ada-002',
            input: 'test'
          },
          {
            headers: {
              'Authorization': `Bearer ${config.apiKey}`,
              'Content-Type': 'application/json'
            },
            timeout: 5000
          }
        );
      } else {
        // 通用验证，只检查连接性
        response = await axios.get(config.baseUrl, {
          headers: {
            'Authorization': `Bearer ${config.apiKey}`,
            'Content-Type': 'application/json'
          },
          timeout: 5000
        });
      }
      
      return { valid: true, message: 'Embedding API连接成功' };
    } catch (error) {
      return { 
        valid: false, 
        error: `Embedding API验证失败: ${error.response?.data?.error?.message || error.message}` 
      };
    }
  }

  // 获取对话卡片
  async getDialogueCards() {
    const config = await this.loadConfig();
    let cards = config.dialogueCards?.defaultCombinations || [];
    
    // 只在卡片数量为0或少于7个API卡片时才同步
    const apiCards = cards.filter(card => card.source === 'api');
    if (apiCards.length < 7) {
      try {
        const axios = require('axios');
        const response = await axios.get('http://localhost:3002/api/dialogue/recommended-combinations');
        if (response.data.success) {
          const remoteApiCards = response.data.data;
          
          // 将API返回的卡片转换为配置格式
          const newCards = remoteApiCards.map((card, index) => ({
            id: card.id || `api-card-${index}`,
            name: card.name,
            description: card.description,
            characters: card.characters,
            topic: card.topic,
            mode: card.mode,
            enabled: true,
            source: 'api'
          }));
          
          // 检查是否有自定义卡片需要保留
          const customCards = cards.filter(card => card.source === 'custom');
          const allCards = [...newCards, ...customCards];
          
          // 更新配置
          config.dialogueCards = { defaultCombinations: allCards };
          await this.saveConfig(config);
          
          cards = allCards;
          console.log(`✅ 已同步 ${newCards.length} 个API卡片 + ${customCards.length} 个自定义卡片`);
        }
      } catch (error) {
        console.warn('同步对话卡片失败:', error.message);
      }
    }
    
    return cards;
  }

  // 添加对话卡片
  async addDialogueCard(card) {
    const config = await this.loadConfig();
    if (!config.dialogueCards) {
      config.dialogueCards = { defaultCombinations: [] };
    }
    
    // 生成ID和设置来源
    card.id = card.id || `custom-${Date.now()}`;
    card.enabled = card.enabled !== false; // 默认启用
    card.source = 'custom'; // 标记为自定义卡片
    
    config.dialogueCards.defaultCombinations.push(card);
    await this.saveConfig(config);
    return card;
  }

  // 更新对话卡片
  async updateDialogueCard(cardId, updates) {
    const config = await this.loadConfig();
    const cards = config.dialogueCards?.defaultCombinations || [];
    const index = cards.findIndex(card => card.id === cardId);
    
    if (index === -1) {
      throw new Error('卡片不存在');
    }
    
    cards[index] = { ...cards[index], ...updates };
    await this.saveConfig(config);
    return cards[index];
  }

  // 删除对话卡片
  async deleteDialogueCard(cardId) {
    const config = await this.loadConfig();
    const cards = config.dialogueCards?.defaultCombinations || [];
    const index = cards.findIndex(card => card.id === cardId);
    
    if (index === -1) {
      throw new Error('卡片不存在');
    }
    
    cards.splice(index, 1);
    await this.saveConfig(config);
    return true;
  }

  // 深度合并配置对象
  mergeConfig(target, source) {
    const result = JSON.parse(JSON.stringify(target));
    
    for (const key in source) {
      if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
        result[key] = this.mergeConfig(result[key] || {}, source[key]);
      } else {
        result[key] = source[key];
      }
    }
    
    return result;
  }

  // 获取配置统计信息
  async getConfigStats() {
    const config = await this.loadConfig();
    return {
      totalApis: Object.keys(config.apis || {}).length,
      enabledApis: Object.values(config.apis || {}).filter(api => api.enabled).length,
      totalPrompts: Object.keys(config.prompts || {}).length,
      totalCards: (config.dialogueCards?.defaultCombinations || []).length,
      enabledCards: (config.dialogueCards?.defaultCombinations || []).filter(card => card.enabled).length,
      lastModified: new Date().toISOString()
    };
  }

  // 生成安全的 API ID（支持中文名）
  createApiId(apiName, existingIds = []) {
    if (!apiName || typeof apiName !== 'string') {
      return `api-${Date.now()}`;
    }
    // 先尝试标准 slug（只保留 a-z0-9-）
    let slug = apiName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    // 如果 slug 为空（中文等非 ASCII 名称），使用字符码拼接的简短十六进制作为ID
    if (!slug) {
      const hex = Array.from(apiName)
        .map(ch => ch.charCodeAt(0).toString(16))
        .join('')
        .slice(0, 16);
      slug = `api-${hex}`;
    }
    // 去除前后连字符
    slug = slug.replace(/(^-+)|(-+$)/g, '');
    if (!slug) slug = `api-${Date.now()}`;
    // 保证唯一性
    let finalId = slug;
    let counter = 1;
    while (existingIds.includes(finalId)) {
      finalId = `${slug}-${counter++}`;
    }
    return finalId;
  }

  // 添加新的API配置
  async addApiConfig(apiName, apiConfig) {
    try {
      const config = await this.loadConfig();
      if (!config.apis) config.apis = {};
      
      // 生成唯一ID（兼容中文/非ASCII）
      const existingIds = Object.keys(config.apis);
      const apiId = this.createApiId(apiName, existingIds);
      
      // 设置默认配置
      const defaultConfig = {
        enabled: true,
        apiKey: '',
        baseUrl: '',
        model: '',
        timeout: 30000,
        maxTokens: 2000,
        temperature: 0.7,
        provider: 'custom',
        name: apiName,
        ...apiConfig
      };
      
      // 根据API类型设置特定字段
      if (apiConfig?.type === 'llm') {
        defaultConfig.model = apiConfig.model || 'gpt-4';
        defaultConfig.maxTokens = parseInt(apiConfig.maxTokens) || 2000;
        defaultConfig.temperature = parseFloat(apiConfig.temperature) || 0.7;
      } else if (apiConfig?.type === 'search') {
        defaultConfig.provider = apiConfig.provider || 'custom';
        defaultConfig.maxResults = parseInt(apiConfig.maxResults) || 10;
        defaultConfig.language = apiConfig.language || 'zh-CN';
      } else if (apiConfig?.type === 'embedding') {
        defaultConfig.model = apiConfig.model || 'text-embedding-ada-002';
        defaultConfig.dimensions = parseInt(apiConfig.dimensions) || 768;
        defaultConfig.maxTokens = parseInt(apiConfig.maxTokens) || 512;
      }
      
      config.apis[apiId] = defaultConfig;
      await this.saveConfig(config);
      
      console.log(`✅ 已添加新API配置: ${apiName} (${apiId})`, defaultConfig);
      return { success: true, apiId, config: defaultConfig };
    } catch (error) {
      console.error('添加API配置失败:', error);
      return { success: false, error: error.message };
    }
  }

  // 删除API配置
  async deleteApiConfig(apiId) {
    try {
      const config = await this.loadConfig();
      if (config.apis && config.apis[apiId]) {
        delete config.apis[apiId];
        await this.saveConfig(config);
        console.log(`✅ 已删除API配置: ${apiId}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('删除API配置失败:', error);
      return false;
    }
  }

  // 获取所有API配置
  async getAllApiConfigs() {
    const config = await this.loadConfig();
    return config.apis || {};
  }

  // 获取API配置模板
  getApiConfigTemplates() {
    return {
      'llm': {
        name: '大语言模型',
        fields: ['apiKey', 'baseUrl', 'model', 'timeout', 'maxTokens', 'temperature'],
        description: '通用大语言模型API配置'
      },
      'search': {
        name: '搜索服务',
        fields: ['apiKey', 'baseUrl', 'provider', 'timeout', 'maxResults', 'language'],
        description: '网络搜索服务API配置'
      },
      'embedding': {
        name: '向量嵌入',
        fields: ['apiKey', 'baseUrl', 'model', 'dimensions', 'maxTokens'],
        description: '文本向量化服务配置'
      },
      'custom': {
        name: '自定义API',
        fields: ['apiKey', 'baseUrl', 'timeout'],
        description: '完全自定义的API配置'
      }
    };
  }

  // 修复已有配置中的非法/空ID键
  async repairApiConfigIds() {
    const config = await this.loadConfig();
    if (!config.apis) return { repaired: false, details: 'no apis' };
    const oldApis = config.apis;
    const newApis = {};
    const report = [];
    for (const [key, value] of Object.entries(oldApis)) {
      // 跳过正常 key
      if (key && /^[a-z0-9-]+$/.test(key)) {
        if (!newApis[key]) newApis[key] = value; else {
          const newId = this.createApiId(value.name || 'api', Object.keys(newApis));
          newApis[newId] = value;
          report.push({ from: key, to: newId, reason: 'collision' });
        }
        continue;
      }
      // 为空或包含非法字符的 key 重新生成
      const newId = this.createApiId(value.name || 'api', Object.keys(newApis));
      newApis[newId] = value;
      report.push({ from: key, to: newId, reason: 'invalid-id' });
    }
    config.apis = newApis;
    await this.saveConfig(config);
    return { repaired: report.length > 0, report };
  }
}

module.exports = new ConfigService();
