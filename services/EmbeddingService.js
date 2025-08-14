const { pipeline } = require('@xenova/transformers');

class EmbeddingService {
  constructor() {
    this.model = null;
    this.isModelLoaded = false;
    this.modelName = 'Xenova/all-MiniLM-L6-v2'; // 轻量级多语言模型
    this.embeddings = new Map(); // 存储文本块和对应的向量
  }

  // 初始化模型
  async initialize() {
    try {
      console.log('🔄 正在加载 embedding 模型...');
      
      // 加载模型
      this.model = await pipeline('feature-extraction', this.modelName, {
        quantized: false, // 使用完整精度模型
        progress_callback: (progress) => {
          if (progress.status === 'progress') {
            console.log(`📥 模型加载进度: ${Math.round(progress.progress * 100)}%`);
          }
        }
      });
      
      this.isModelLoaded = true;
      console.log('✅ Embedding 模型加载完成');
    } catch (error) {
      console.error('❌ Embedding 模型加载失败:', error);
      throw error;
    }
  }

  // 生成文本的 embedding 向量
  async generateEmbedding(text) {
    if (!this.isModelLoaded) {
      await this.initialize();
    }

    try {
      // 限制文本长度以避免内存问题
      const truncatedText = text.length > 512 ? text.substring(0, 512) : text;
      
      const output = await this.model(truncatedText, {
        pooling: 'mean',
        normalize: true
      });
      
      // 转换为普通数组
      const embedding = Array.from(output.data);
      return embedding;
    } catch (error) {
      console.error('❌ 生成 embedding 失败:', error);
      throw error;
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
        embeddings.push(null);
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
      modelType: 'sentence-transformers'
    };
  }

  // 检查模型是否已加载
  isReady() {
    return this.isModelLoaded;
  }
}

module.exports = new EmbeddingService(); 