const fs = require('fs-extra');
const path = require('path');
const chokidar = require('chokidar');
const natural = require('natural');
const nodejieba = require('nodejieba');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const EmbeddingService = require('./SimpleEmbeddingService');

class EnhancedKnowledgeRAGService {
  constructor() {
    this.knowledgeBasePath = path.join(process.cwd(), 'knowledge_base');
    this.chunks = [];
    this.fileIndex = new Map();
    this.tokenizer = {
      tokenize: (text) => {
        // nodejieba.cut 返回中英文分词数组
        return nodejieba.cut(text);
      }
    };
    this.tfidf = new natural.TfIdf();
    this.embeddingService = EmbeddingService;
    this.useEmbedding = true; // 是否使用 embedding 搜索
    this.searchMethod = 'hybrid'; // 'embedding', 'nlp', 'hybrid'
    
    // 确保知识库目录存在
    this.ensureKnowledgeBaseDir();
    
    // 初始化文件监控
    this.initFileWatcher();
    
    // 初始化 embedding 模型
    this.initializeEmbedding();
    
    // 加载现有文件
    this.loadExistingFiles();
  }

  // 初始化 embedding 模型
  async initializeEmbedding() {
    try {
      await this.embeddingService.initialize();
      console.log('✅ Embedding 服务初始化完成');
    } catch (error) {
      console.error('❌ Embedding 服务初始化失败，将使用 NLP 搜索:', error);
      this.useEmbedding = false;
    }
  }

  // 确保知识库目录存在
  async ensureKnowledgeBaseDir() {
    try {
      await fs.ensureDir(this.knowledgeBasePath);
      console.log('✅ 知识库目录已创建:', this.knowledgeBasePath);
    } catch (error) {
      console.error('❌ 创建知识库目录失败:', error);
    }
  }

  // 初始化文件监控
  initFileWatcher() {
    const watcher = chokidar.watch(this.knowledgeBasePath, {
      ignored: /(^|[\/\\])\../, // 忽略隐藏文件
      persistent: true,
      ignoreInitial: false
    });

    watcher
      .on('add', (filePath) => this.handleFileAdded(filePath))
      .on('change', (filePath) => this.handleFileChanged(filePath))
      .on('unlink', (filePath) => this.handleFileRemoved(filePath))
      .on('error', (error) => console.error('文件监控错误:', error));

    console.log('🔍 文件监控已启动，监控目录:', this.knowledgeBasePath);
  }

  // 处理文件添加
  async handleFileAdded(filePath) {
    console.log('📄 检测到新文件:', filePath);
    await this.processFile(filePath);
  }

  // 处理文件修改
  async handleFileChanged(filePath) {
    console.log('📝 检测到文件修改:', filePath);
    await this.processFile(filePath);
  }

  // 处理文件删除
  async handleFileRemoved(filePath) {
    console.log('🗑️ 检测到文件删除:', filePath);
    this.removeFileFromIndex(filePath);
  }

  // 加载现有文件
  async loadExistingFiles() {
    try {
      const files = await this.getSupportedFiles();
      console.log(`📚 发现 ${files.length} 个支持的文件`);
      
      for (const file of files) {
        await this.processFile(file);
      }
      
      console.log(`✅ 知识库加载完成，共 ${this.chunks.length} 个文本块`);
    } catch (error) {
      console.error('❌ 加载现有文件失败:', error);
    }
  }

  // 获取支持的文件列表
  async getSupportedFiles() {
    const supportedExtensions = ['.txt', '.md', '.pdf', '.docx'];
    const files = [];

    try {
      const items = await fs.readdir(this.knowledgeBasePath, { withFileTypes: true });
      
      for (const item of items) {
        if (item.isFile()) {
          const ext = path.extname(item.name).toLowerCase();
          if (supportedExtensions.includes(ext)) {
            files.push(path.join(this.knowledgeBasePath, item.name));
          }
        }
      }
    } catch (error) {
      console.error('读取目录失败:', error);
    }

    return files;
  }

  // 处理文件
  async processFile(filePath) {
    try {
      const ext = path.extname(filePath).toLowerCase();
      let content = '';

      switch (ext) {
        case '.txt':
        case '.md':
          content = await fs.readFile(filePath, 'utf-8');
          break;
        case '.pdf':
          content = await this.extractPdfContent(filePath);
          break;
        case '.docx':
          content = await this.extractDocxContent(filePath);
          break;
        default:
          console.log('⚠️ 不支持的文件格式:', ext);
          return;
      }

      if (content.trim()) {
        await this.indexContent(filePath, content);
        console.log(`✅ 文件处理完成: ${path.basename(filePath)}`);
      }
    } catch (error) {
      console.error(`❌ 处理文件失败 ${filePath}:`, error);
    }
  }

  // 提取PDF内容
  async extractPdfContent(filePath) {
    try {
      const dataBuffer = await fs.readFile(filePath);
      const data = await pdf(dataBuffer);
      return data.text;
    } catch (error) {
      console.error('PDF解析失败:', error);
      return '';
    }
  }

  // 提取DOCX内容
  async extractDocxContent(filePath) {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    } catch (error) {
      console.error('DOCX解析失败:', error);
      return '';
    }
  }

  // 索引内容
  async indexContent(filePath, content) {
    // 移除文件旧索引
    this.removeFileFromIndex(filePath);

    // 文本分块
    const chunks = this.splitTextIntoChunks(content);
    
    // 为每个块创建索引
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const chunkId = `${path.basename(filePath)}_${i}`;
      
      const chunkData = {
        id: chunkId,
        filePath: filePath,
        fileName: path.basename(filePath),
        content: chunk,
        tokens: this.tokenizer.tokenize(chunk),
        keywords: this.extractKeywords(chunk),
        timestamp: new Date()
      };

      // 生成 embedding（如果可用）
      if (this.useEmbedding && this.embeddingService.isReady()) {
        try {
          const embedding = await this.embeddingService.generateEmbedding(chunk);
          chunkData.embedding = embedding;
          this.embeddingService.storeEmbedding(chunkId, embedding);
        } catch (error) {
          console.error(`❌ 生成 embedding 失败 ${chunkId}:`, error);
        }
      }

      this.chunks.push(chunkData);
      this.fileIndex.set(filePath, this.fileIndex.get(filePath) || []);
      this.fileIndex.get(filePath).push(chunkId);
    }

    // 更新TF-IDF
    this.updateTfIdf();
  }

  // 文本分块
  splitTextIntoChunks(text, maxChunkSize = 1000) {
    const sentences = text.split(/[。！？.!?]/).filter(s => s.trim());
    const chunks = [];
    let currentChunk = '';

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length > maxChunkSize && currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += sentence + '。';
      }
    }

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }

    return chunks.length > 0 ? chunks : [text];
  }

  // 提取关键词
  extractKeywords(text) {
    const tokens = this.tokenizer.tokenize(text);
    const stopWords = new Set(['的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这']);
    
    return tokens
      .filter(token => token.length > 1 && !stopWords.has(token))
      .slice(0, 10);
  }

  // 更新TF-IDF
  updateTfIdf() {
    this.tfidf = new natural.TfIdf();
    
    for (const chunk of this.chunks) {
      this.tfidf.addDocument(chunk.content);
    }
  }

  // 移除文件索引
  removeFileFromIndex(filePath) {
    const chunkIds = this.fileIndex.get(filePath) || [];
    
    // 移除 embeddings
    for (const chunkId of chunkIds) {
      this.embeddingService.removeEmbedding(chunkId);
    }
    
    // 移除chunks
    this.chunks = this.chunks.filter(chunk => !chunkIds.includes(chunk.id));
    
    // 移除文件索引
    this.fileIndex.delete(filePath);
    
    // 更新TF-IDF
    this.updateTfIdf();
  }

  // 语义搜索
  async search(query, maxResults = 5, method = 'hybrid') {
    try {
      console.log(`🔍 执行${method}搜索:`, query);
      
      let results = [];
      
      switch (method) {
        case 'embedding':
          results = await this.embeddingSearch(query, maxResults);
          break;
        case 'nlp':
          results = await this.nlpSearch(query, maxResults);
          break;
        case 'hybrid':
        default:
          results = await this.hybridSearch(query, maxResults);
          break;
      }
      
      console.log(`✅ 搜索完成，找到 ${results.length} 个相关结果`);
      return results;
    } catch (error) {
      console.error('❌ 搜索失败:', error);
      return [];
    }
  }

  // Embedding 搜索
  async embeddingSearch(query, maxResults) {
    if (!this.useEmbedding || !this.embeddingService.isReady()) {
      console.log('⚠️ Embedding 不可用，回退到 NLP 搜索');
      return await this.nlpSearch(query, maxResults);
    }

    try {
      const queryEmbedding = await this.embeddingService.generateEmbedding(query);
      const results = [];

      for (const chunk of this.chunks) {
        if (chunk.embedding) {
          const similarity = this.embeddingService.calculateCosineSimilarity(
            queryEmbedding, 
            chunk.embedding
          );
          
          if (similarity > 0.1) { // 设置最小相似度阈值
            results.push({
              ...chunk,
              score: similarity,
              searchMethod: 'embedding'
            });
          }
        }
      }

      results.sort((a, b) => b.score - a.score);
      return results.slice(0, maxResults);
    } catch (error) {
      console.error('❌ Embedding 搜索失败:', error);
      return await this.nlpSearch(query, maxResults);
    }
  }

  // NLP 搜索
  async nlpSearch(query, maxResults) {
    const results = [];
    const queryTokens = this.tokenizer.tokenize(query);
    
    for (const chunk of this.chunks) {
      const score = this.calculateRelevanceScore(query, queryTokens, chunk);
      if (score > 0) {
        results.push({
          ...chunk,
          score: score,
          searchMethod: 'nlp'
        });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, maxResults);
  }

  // 混合搜索
  async hybridSearch(query, maxResults) {
    const [embeddingResults, nlpResults] = await Promise.all([
      this.embeddingSearch(query, maxResults * 2),
      this.nlpSearch(query, maxResults * 2)
    ]);

    // 合并结果并去重
    const combinedResults = new Map();
    
    // 添加 embedding 结果
    for (const result of embeddingResults) {
      combinedResults.set(result.id, {
        ...result,
        embeddingScore: result.score,
        nlpScore: 0
      });
    }
    
    // 添加或更新 NLP 结果
    for (const result of nlpResults) {
      if (combinedResults.has(result.id)) {
        combinedResults.get(result.id).nlpScore = result.score;
      } else {
        combinedResults.set(result.id, {
          ...result,
          embeddingScore: 0,
          nlpScore: result.score
        });
      }
    }

    // 计算综合分数
    const finalResults = Array.from(combinedResults.values()).map(result => ({
      ...result,
      score: (result.embeddingScore * 0.7) + (result.nlpScore * 0.3), // 权重分配
      searchMethod: 'hybrid'
    }));

    finalResults.sort((a, b) => b.score - a.score);
    return finalResults.slice(0, maxResults);
  }

  // 计算相关性分数（NLP 方法）
  calculateRelevanceScore(query, queryTokens, chunk) {
    let score = 0;
    
    // 关键词匹配
    const keywordMatches = queryTokens.filter(token => 
      chunk.keywords.includes(token)
    ).length;
    score += keywordMatches * 2;
    
    // 内容相似度
    const contentSimilarity = this.calculateTextSimilarity(query, chunk.content);
    score += contentSimilarity * 3;
    
    // 文件名相关性
    const fileNameSimilarity = this.calculateTextSimilarity(query, chunk.fileName);
    score += fileNameSimilarity * 1;
    
    return score;
  }

  // 计算文本相似度
  calculateTextSimilarity(text1, text2) {
    const tokens1 = new Set(this.tokenizer.tokenize(text1));
    const tokens2 = new Set(this.tokenizer.tokenize(text2));
    
    const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
    const union = new Set([...tokens1, ...tokens2]);
    
    return union.size > 0 ? intersection.size / union.size : 0;
  }

  // 获取知识库统计信息
  getStatistics() {
    const fileCount = this.fileIndex.size;
    const chunkCount = this.chunks.length;
    const totalSize = this.chunks.reduce((sum, chunk) => sum + chunk.content.length, 0);
    const embeddingCount = this.chunks.filter(chunk => chunk.embedding).length;
    
    const fileTypes = {};
    for (const chunk of this.chunks) {
      const ext = path.extname(chunk.fileName).toLowerCase();
      fileTypes[ext] = (fileTypes[ext] || 0) + 1;
    }

    return {
      fileCount,
      chunkCount,
      totalSize,
      embeddingCount,
      fileTypes,
      useEmbedding: this.useEmbedding,
      embeddingModelInfo: this.embeddingService.getModelInfo(),
      lastUpdate: new Date()
    };
  }

  // 获取所有文件列表
  getFileList() {
    const files = [];
    for (const [filePath, chunkIds] of this.fileIndex) {
      files.push({
        path: filePath,
        name: path.basename(filePath),
        chunkCount: chunkIds.length,
        size: this.chunks.filter(chunk => chunkIds.includes(chunk.id))
          .reduce((sum, chunk) => sum + chunk.content.length, 0)
      });
    }
    return files;
  }

  // 获取文件内容
  async getFileContent(filePath) {
    const chunkIds = this.fileIndex.get(filePath) || [];
    return this.chunks.filter(chunk => chunkIds.includes(chunk.id));
  }

  // 删除文件
  async deleteFile(filePath) {
    try {
      await fs.remove(filePath);
      this.removeFileFromIndex(filePath);
      console.log(`✅ 文件删除成功: ${path.basename(filePath)}`);
      return true;
    } catch (error) {
      console.error(`❌ 文件删除失败: ${filePath}`, error);
      return false;
    }
  }

  // 重新加载知识库
  async reloadKnowledgeBase() {
    console.log('🔄 重新加载知识库...');
    this.chunks = [];
    this.fileIndex.clear();
    this.embeddingService.clearEmbeddings();
    await this.loadExistingFiles();
    console.log('✅ 知识库重新加载完成');
  }

  // 设置搜索方法
  setSearchMethod(method) {
    if (['embedding', 'nlp', 'hybrid'].includes(method)) {
      this.searchMethod = method;
      console.log(`✅ 搜索方法已设置为: ${method}`);
    } else {
      console.error('❌ 无效的搜索方法:', method);
    }
  }

  // 获取当前搜索方法
  getSearchMethod() {
    return this.searchMethod;
  }
}

module.exports = new EnhancedKnowledgeRAGService(); 