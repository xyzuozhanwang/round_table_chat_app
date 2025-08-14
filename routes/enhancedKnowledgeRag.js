const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const EnhancedKnowledgeRAGService = require('../services/EnhancedKnowledgeRAGService');

const router = express.Router();

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'knowledge_base'));
  },
  filename: function (req, file, cb) {
    // 保持原文件名，避免重复
    cb(null, file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    const allowedExtensions = ['.txt', '.md', '.pdf', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件格式。支持格式: ' + allowedExtensions.join(', ')), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});

// 搜索知识库
router.post('/search', async (req, res) => {
  console.log(`[增强RAG] POST /search, body:`, req.body);
  try {
    const { query, maxResults = 5, method = 'hybrid' } = req.body;
    
    if (!query || query.trim() === '') {
      console.warn(`[增强RAG] 搜索内容为空`);
      return res.status(400).json({
        success: false,
        message: '查询内容不能为空'
      });
    }

    console.log(`🔍 执行知识库搜索: ${query}, 方法: ${method}, 最大结果数: ${maxResults}`);
    
    const results = await EnhancedKnowledgeRAGService.search(query, maxResults, method);
    console.log(`[增强RAG] 搜索结果:`, results);
    
    res.json({
      success: true,
      data: {
        query: query,
        method: method,
        results: results,
        totalResults: results.length,
        searchMethod: EnhancedKnowledgeRAGService.getSearchMethod()
      }
    });
  } catch (error) {
    console.error('❌ 搜索失败:', error);
    res.status(500).json({
      success: false,
      message: '搜索失败',
      error: error.message
    });
  }
});

// 上传文件到知识库
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的文件'
      });
    }

    const filePath = req.file.path;
    const fileName = req.file.originalname;
    
    console.log(`📤 文件上传成功: ${fileName}`);
    
    // 文件会自动被文件监控系统处理
    // 等待一段时间确保文件被处理完成
    setTimeout(async () => {
      const statistics = EnhancedKnowledgeRAGService.getStatistics();
      
      res.json({
        success: true,
        message: '文件上传成功',
        data: {
          fileName: fileName,
          filePath: filePath,
          statistics: statistics
        }
      });
    }, 2000);
    
  } catch (error) {
    console.error('❌ 文件上传失败:', error);
    res.status(500).json({
      success: false,
      message: '文件上传失败',
      error: error.message
    });
  }
});

// 获取知识库统计信息
router.get('/statistics', (req, res) => {
  try {
    const statistics = EnhancedKnowledgeRAGService.getStatistics();
    
    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    console.error('❌ 获取统计信息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计信息失败',
      error: error.message
    });
  }
});

// 获取文件列表
router.get('/files', (req, res) => {
  try {
    const files = EnhancedKnowledgeRAGService.getFileList();
    
    res.json({
      success: true,
      data: files
    });
  } catch (error) {
    console.error('❌ 获取文件列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取文件列表失败',
      error: error.message
    });
  }
});

// 获取文件内容
router.get('/file/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(process.cwd(), 'knowledge_base', fileName);
    
    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      });
    }
    
    const chunks = await EnhancedKnowledgeRAGService.getFileContent(filePath);
    
    res.json({
      success: true,
      data: {
        fileName: fileName,
        chunks: chunks
      }
    });
  } catch (error) {
    console.error('❌ 获取文件内容失败:', error);
    res.status(500).json({
      success: false,
      message: '获取文件内容失败',
      error: error.message
    });
  }
});

// 删除文件
router.delete('/file/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(process.cwd(), 'knowledge_base', fileName);
    
    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      });
    }
    
    const success = await EnhancedKnowledgeRAGService.deleteFile(filePath);
    
    if (success) {
      res.json({
        success: true,
        message: '文件删除成功'
      });
    } else {
      res.status(500).json({
        success: false,
        message: '文件删除失败'
      });
    }
  } catch (error) {
    console.error('❌ 删除文件失败:', error);
    res.status(500).json({
      success: false,
      message: '删除文件失败',
      error: error.message
    });
  }
});

// 重新加载知识库
router.post('/reload', async (req, res) => {
  try {
    await EnhancedKnowledgeRAGService.reloadKnowledgeBase();
    
    res.json({
      success: true,
      message: '知识库重新加载成功'
    });
  } catch (error) {
    console.error('❌ 重新加载知识库失败:', error);
    res.status(500).json({
      success: false,
      message: '重新加载知识库失败',
      error: error.message
    });
  }
});

// 设置搜索方法
router.post('/search-method', (req, res) => {
  try {
    const { method } = req.body;
    
    if (!method) {
      return res.status(400).json({
        success: false,
        message: '请指定搜索方法'
      });
    }
    
    EnhancedKnowledgeRAGService.setSearchMethod(method);
    
    res.json({
      success: true,
      message: `搜索方法已设置为: ${method}`,
      data: {
        currentMethod: EnhancedKnowledgeRAGService.getSearchMethod()
      }
    });
  } catch (error) {
    console.error('❌ 设置搜索方法失败:', error);
    res.status(500).json({
      success: false,
      message: '设置搜索方法失败',
      error: error.message
    });
  }
});

// 获取当前搜索方法
router.get('/search-method', (req, res) => {
  try {
    const method = EnhancedKnowledgeRAGService.getSearchMethod();
    
    res.json({
      success: true,
      data: {
        method: method
      }
    });
  } catch (error) {
    console.error('❌ 获取搜索方法失败:', error);
    res.status(500).json({
      success: false,
      message: '获取搜索方法失败',
      error: error.message
    });
  }
});

// 测试 embedding 功能
router.post('/test-embedding', async (req, res) => {
  try {
    const { text } = req.body;
    
    if (!text) {
      return res.status(400).json({
        success: false,
        message: '请提供测试文本'
      });
    }
    
    const EmbeddingService = require('../services/SimpleEmbeddingService');
    
    if (!EmbeddingService.isReady()) {
      return res.status(503).json({
        success: false,
        message: 'Embedding 模型尚未加载完成'
      });
    }
    
    const embedding = await EmbeddingService.generateEmbedding(text);
    
    res.json({
      success: true,
      data: {
        text: text,
        embeddingLength: embedding.length,
        embeddingPreview: embedding.slice(0, 10), // 只显示前10个维度
        modelInfo: EmbeddingService.getModelInfo()
      }
    });
  } catch (error) {
    console.error('❌ 测试 embedding 失败:', error);
    res.status(500).json({
      success: false,
      message: '测试 embedding 失败',
      error: error.message
    });
  }
});

module.exports = router; 