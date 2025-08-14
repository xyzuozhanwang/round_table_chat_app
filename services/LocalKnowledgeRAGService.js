const fs = require('fs-extra');
const path = require('path');
const chokidar = require('chokidar');
const natural = require('natural');
const nodejieba = require('nodejieba');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');

class LocalKnowledgeRAGService {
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
    
    // 确保知识库目录存在
    this.ensureKnowledgeBaseDir();
    
    // 初始化文件监控
    this.initFileWatcher();
    
    // 加载现有文件
    this.loadExistingFiles();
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
    
    // 移除chunks
    this.chunks = this.chunks.filter(chunk => !chunkIds.includes(chunk.id));
    
    // 移除文件索引
    this.fileIndex.delete(filePath);
    
    // 更新TF-IDF
    this.updateTfIdf();
  }

  // 语义搜索
  async search(query, maxResults = 5) {
    try {
      console.log('🔍 执行语义搜索:', query);
      
      const results = [];
      const queryTokens = this.tokenizer.tokenize(query);
      
      // 计算每个chunk的相关性分数
      for (const chunk of this.chunks) {
        const score = this.calculateRelevanceScore(query, queryTokens, chunk);
        if (score > 0) {
          results.push({
            ...chunk,
            score: score
          });
        }
      }

      // 按分数排序并返回前N个结果
      results.sort((a, b) => b.score - a.score);
      
      const topResults = results.slice(0, maxResults);
      console.log(`✅ 搜索完成，找到 ${topResults.length} 个相关结果`);
      
      return topResults;
    } catch (error) {
      console.error('❌ 搜索失败:', error);
      return [];
    }
  }

  // 计算相关性分数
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
    
    const fileTypes = {};
    for (const chunk of this.chunks) {
      const ext = path.extname(chunk.fileName).toLowerCase();
      fileTypes[ext] = (fileTypes[ext] || 0) + 1;
    }

    return {
      fileCount,
      chunkCount,
      totalSize,
      fileTypes,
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
    await this.loadExistingFiles();
    console.log('✅ 知识库重新加载完成');
  }
}

module.exports = new LocalKnowledgeRAGService(); 