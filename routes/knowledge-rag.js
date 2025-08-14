const express = require('express');
const router = express.Router();
const LocalKnowledgeRAGService = require('../services/LocalKnowledgeRAGService');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const knowledgeBasePath = path.join(process.cwd(), 'knowledge_base');
    cb(null, knowledgeBasePath);
  },
  filename: function (req, file, cb) {
    // 保持原始文件名，避免重复
    const fileName = file.originalname;
    cb(null, fileName);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    // 只允许特定文件类型
    const allowedTypes = ['.txt', '.md', '.pdf', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'), false);
    }
  },
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB限制
  }
});

// 获取知识库统计信息
router.get('/statistics', async (req, res) => {
  try {
    const stats = LocalKnowledgeRAGService.getStatistics();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取知识库统计信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取文件列表
router.get('/files', async (req, res) => {
  try {
    const files = LocalKnowledgeRAGService.getFileList();
    res.json({
      success: true,
      data: files
    });
  } catch (error) {
    console.error('获取文件列表失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取文件内容
router.get('/files/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(process.cwd(), 'knowledge_base', fileName);
    
    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({
        success: false,
        error: '文件不存在'
      });
    }

    const chunks = await LocalKnowledgeRAGService.getFileContent(filePath);
    res.json({
      success: true,
      data: {
        fileName,
        chunks
      }
    });
  } catch (error) {
    console.error('获取文件内容失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 上传文件
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: '没有上传文件'
      });
    }

    const fileName = req.file.originalname;
    const filePath = req.file.path;

    console.log(`文件上传成功: ${fileName}`);

    // 文件会自动被监控系统处理
    res.json({
      success: true,
      message: '文件上传成功',
      data: {
        fileName,
        filePath
      }
    });
  } catch (error) {
    console.error('文件上传失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 删除文件
router.delete('/files/:fileName', async (req, res) => {
  try {
    const fileName = req.params.fileName;
    const filePath = path.join(process.cwd(), 'knowledge_base', fileName);
    
    if (!await fs.pathExists(filePath)) {
      return res.status(404).json({
        success: false,
        error: '文件不存在'
      });
    }

    const success = await LocalKnowledgeRAGService.deleteFile(filePath);
    
    if (success) {
      res.json({
        success: true,
        message: '文件删除成功'
      });
    } else {
      res.status(500).json({
        success: false,
        error: '文件删除失败'
      });
    }
  } catch (error) {
    console.error('删除文件失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 搜索知识库
router.post('/search', async (req, res) => {
  console.log(`[本地RAG] POST /search, body:`, req.body);
  try {
    const { query, maxResults = 5 } = req.body;
    
    if (!query) {
      console.warn(`[本地RAG] 搜索内容为空`);
      return res.status(400).json({
        success: false,
        error: '搜索查询不能为空'
      });
    }

    const results = await LocalKnowledgeRAGService.search(query, maxResults);
    console.log(`[本地RAG] 搜索结果:`, results);
    
    res.json({
      success: true,
      data: {
        query,
        results,
        total: results.length
      }
    });
  } catch (error) {
    console.error('[本地RAG] 搜索知识库失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 重新加载知识库
router.post('/reload', async (req, res) => {
  try {
    await LocalKnowledgeRAGService.reloadKnowledgeBase();
    
    res.json({
      success: true,
      message: '知识库重新加载成功'
    });
  } catch (error) {
    console.error('重新加载知识库失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取知识库目录信息
router.get('/directory', async (req, res) => {
  try {
    const knowledgeBasePath = path.join(process.cwd(), 'knowledge_base');
    const exists = await fs.pathExists(knowledgeBasePath);
    
    if (!exists) {
      await fs.ensureDir(knowledgeBasePath);
    }

    const stats = await fs.stat(knowledgeBasePath);
    
    res.json({
      success: true,
      data: {
        path: knowledgeBasePath,
        exists,
        created: stats.birthtime,
        modified: stats.mtime
      }
    });
  } catch (error) {
    console.error('获取知识库目录信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 