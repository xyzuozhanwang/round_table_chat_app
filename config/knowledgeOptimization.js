module.exports = {
  // 知识库检索配置
  retrieval: {
    // 检索数量配置
    maxResults: {
      local: 15,        // 本地知识库最大检索结果数
      enhanced: 15,     // 增强版知识库最大检索结果数
      web: 5,           // 网络搜索最大结果数
      final: 10         // 最终返回的最大结果数
    },
    
    // 相关性阈值配置
    relevanceThresholds: {
      minScore: 0.1,    // 最小相关性分数
      highRelevance: 0.7, // 高相关性阈值
      mediumRelevance: 0.4 // 中等相关性阈值
    },
    
    // 权重配置
    weights: {
      fileName: 0.3,    // 文件名相关性权重
      content: 0.4,     // 内容相关性权重
      expertise: 0.2,   // 专业领域相关性权重
      userInput: 0.1,   // 用户输入相关性权重
      originalScore: 0.3 // 原始相关性分数权重
    }
  },
  
  // 知识过滤配置
  filtering: {
    // 智能过滤策略
    strategies: {
      speakerRelevance: true,    // 发言人相关性过滤
      contentRelevance: true,    // 内容相关性过滤
      expertiseMatch: true,      // 专业领域匹配
      topicAlignment: true,      // 话题对齐
      qualityThreshold: true     // 质量阈值过滤
    },
    
    // 过滤规则
    rules: {
      minContentLength: 50,      // 最小内容长度
      maxContentLength: 1000,    // 最大内容长度
      requireSpeakerMatch: false, // 是否要求发言人匹配
      allowCrossDomain: true     // 是否允许跨领域知识
    }
  },
  
  // 知识整合配置
  integration: {
    // 提示词优化
    promptEnhancement: {
      emphasizeKnowledge: true,  // 强调知识库信息使用
      requireSpecificity: true,  // 要求具体性
      avoidVagueness: true,      // 避免空洞表述
      maxLength: 100             // 最大回复长度
    },
    
    // 知识引用策略
    citationStrategy: {
      preferDirectQuote: true,   // 优先直接引用
      includeSource: true,       // 包含来源信息
      highlightKeyPoints: true,  // 突出关键点
      explainSignificance: true  // 解释意义
    }
  },
  
  // 调试配置
  debug: {
    enableLogging: true,         // 启用日志记录
    logLevel: 'info',            // 日志级别
    showRelevanceScores: true,  // 显示相关性分数
    trackKnowledgeUsage: true   // 跟踪知识使用情况
  }
};





