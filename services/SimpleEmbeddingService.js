const natural = require('natural');

class SimpleEmbeddingService {
  constructor() {
    this.isModelLoaded = false;
    this.modelName = 'simple-nlp-embedding';
    this.embeddings = new Map(); // 存储文本块和对应的向量
    this.tokenizer = new natural.WordTokenizer();
    
    // 初始化
    this.initialize();
  }

  // 初始化模型
  async initialize() {
    try {
      console.log('🔄 正在初始化简化版 Embedding 服务...');
      
      // 模拟模型加载
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.isModelLoaded = true;
      console.log('✅ 简化版 Embedding 服务初始化完成');
    } catch (error) {
      console.error('❌ 简化版 Embedding 服务初始化失败:', error);
      throw error;
    }
  }

  // 生成文本的 embedding 向量（基于 TF-IDF 和关键词）
  async generateEmbedding(text) {
    if (!this.isModelLoaded) {
      await this.initialize();
    }

    try {
      // 限制文本长度
      const truncatedText = text.length > 512 ? text.substring(0, 512) : text;
      
      // 分词
      const tokens = this.tokenizer.tokenize(truncatedText);
      
      // 提取关键词
      const keywords = this.extractKeywords(truncatedText);
      
      // 创建简单的向量表示（基于词汇频率和关键词）
      const vocabulary = this.buildVocabulary();
      const embedding = new Array(vocabulary.length).fill(0);
      
      // 计算词频向量
      for (const token of tokens) {
        const index = vocabulary.indexOf(token);
        if (index !== -1) {
          embedding[index] += 1;
        }
      }
      
      // 关键词权重增强
      for (const keyword of keywords) {
        const index = vocabulary.indexOf(keyword);
        if (index !== -1) {
          embedding[index] += 2; // 关键词权重更高
        }
      }
      
      // 归一化向量
      const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
      if (magnitude > 0) {
        for (let i = 0; i < embedding.length; i++) {
          embedding[i] /= magnitude;
        }
      }
      
      return embedding;
    } catch (error) {
      console.error('❌ 生成 embedding 失败:', error);
      // 返回零向量作为备选
      return new Array(100).fill(0);
    }
  }

  // 批量生成 embeddings
  async generateEmbeddings(texts) {
    const embeddings = [];
    
    for (let i = 0; i < texts.length; i++) {
      try {
        const embedding = await this.generateEmbedding(texts[i]);
        embeddings.push(embedding);
        
        if ((i + 1) % 10 === 0) {
          console.log(`📊 已处理 ${i + 1}/${texts.length} 个文本块`);
        }
      } catch (error) {
        console.error(`❌ 处理第 ${i + 1} 个文本块失败:`, error);
        embeddings.push(new Array(100).fill(0));
      }
    }
    
    return embeddings;
  }

  // 计算两个向量的余弦相似度
  calculateCosineSimilarity(vec1, vec2) {
    if (!vec1 || !vec2 || vec1.length !== vec2.length) {
      return 0;
    }

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < vec1.length; i++) {
      dotProduct += vec1[i] * vec2[i];
      norm1 += vec1[i] * vec1[i];
      norm2 += vec2[i] * vec2[i];
    }

    norm1 = Math.sqrt(norm1);
    norm2 = Math.sqrt(norm2);

    if (norm1 === 0 || norm2 === 0) {
      return 0;
    }

    return dotProduct / (norm1 * norm2);
  }

  // 提取关键词
  extractKeywords(text) {
    const tokens = this.tokenizer.tokenize(text);
    const stopWords = new Set(['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']);
    
    return tokens
      .filter(token => token.length > 1 && !stopWords.has(token))
      .slice(0, 10);
  }

  // 构建词汇表
  buildVocabulary() {
    // 预定义的词汇表，包含常见的中文词汇
    const commonWords = [
      '人工智能', '机器学习', '深度学习', '神经网络', '算法', '数据', '模型', '训练', '预测', '分析',
      '技术', '科学', '研究', '发展', '创新', '应用', '系统', '平台', '服务', '产品',
      '公司', '企业', '市场', '用户', '客户', '需求', '解决方案', '价值', '效率', '质量',
      '量子', '物理', '力学', '理论', '实验', '观察', '测量', '计算', '数学', '公式',
      '马斯克', '特斯拉', 'SpaceX', '创业', '投资', '未来', '愿景', '目标', '计划', '执行',
      '管理', '领导', '团队', '合作', '沟通', '决策', '战略', '战术', '执行', '结果'
    ];
    
    return commonWords;
  }

  // 存储文本块的 embedding
  storeEmbedding(chunkId, embedding) {
    this.embeddings.set(chunkId, embedding);
  }

  // 获取文本块的 embedding
  getEmbedding(chunkId) {
    return this.embeddings.get(chunkId);
  }

  // 删除文本块的 embedding
  removeEmbedding(chunkId) {
    this.embeddings.delete(chunkId);
  }

  // 清空所有 embeddings
  clearEmbeddings() {
    this.embeddings.clear();
  }

  // 获取模型信息
  getModelInfo() {
    return {
      modelName: this.modelName,
      isLoaded: this.isModelLoaded,
      embeddingCount: this.embeddings.size,
      modelType: 'simple-nlp-embedding',
      description: '基于 NLP 的简化版 embedding 服务'
    };
  }

  // 检查模型是否已加载
  isReady() {
    return this.isModelLoaded;
  }
}

module.exports = new SimpleEmbeddingService(); 