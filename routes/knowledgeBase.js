const express = require('express');
const router = express.Router();
const KnowledgeBaseService = require('../services/KnowledgeBaseService');

// 获取知识库统计信息
router.get('/statistics', async (req, res) => {
  console.log(`[知识库] GET /statistics, query:`, req.query);
  try {
    const stats = await KnowledgeBaseService.getStatistics();
    console.log(`[知识库] 统计信息返回:`, stats);
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('[知识库] 获取统计信息失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 历史人物相关路由
// 获取所有历史人物
router.get('/characters', async (req, res) => {
  console.log(`[知识库] GET /characters, query:`, req.query);
  try {
    const { domain, pattern } = req.query;
    let characters;
    
    if (domain) {
      characters = await KnowledgeBaseService.getCharactersByDomain(domain);
    } else if (pattern) {
      characters = await KnowledgeBaseService.getCharactersByThinkingPattern(pattern);
    } else {
      characters = await KnowledgeBaseService.getAllCharacters();
    }
    console.log(`[知识库] 角色返回:`, characters);
    res.json({
      success: true,
      data: characters
    });
  } catch (error) {
    console.error('[知识库] 获取角色失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取单个历史人物详情
router.get('/characters/:id', async (req, res) => {
  try {
    const character = await KnowledgeBaseService.getCharacterById(req.params.id);
    if (!character) {
      return res.status(404).json({
        success: false,
        error: '历史人物不存在'
      });
    }
    
    res.json({
      success: true,
      data: character
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 创建历史人物
router.post('/characters', async (req, res) => {
  console.log(`[知识库] POST /characters, body:`, req.body);
  try {
    const character = await KnowledgeBaseService.createCharacter(req.body);
    console.log(`[知识库] 新建角色返回:`, character);
    res.status(201).json({
      success: true,
      data: character
    });
  } catch (error) {
    console.error('[知识库] 新建角色失败:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 更新历史人物
router.put('/characters/:id', async (req, res) => {
  try {
    const character = await KnowledgeBaseService.updateCharacter(req.params.id, req.body);
    if (!character) {
      return res.status(404).json({
        success: false,
        error: '历史人物不存在'
      });
    }
    
    res.json({
      success: true,
      data: character
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 删除历史人物
router.delete('/characters/:id', async (req, res) => {
  try {
    const character = await KnowledgeBaseService.deleteCharacter(req.params.id);
    if (!character) {
      return res.status(404).json({
        success: false,
        error: '历史人物不存在'
      });
    }
    
    res.json({
      success: true,
      message: '历史人物删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 知识点相关路由
// 获取知识点
router.get('/knowledge-points', async (req, res) => {
  console.log(`[知识库] GET /knowledge-points, query:`, req.query);
  try {
    const { category, search } = req.query;
    let points;
    
    if (search) {
      points = await KnowledgeBaseService.searchKnowledgePoints(search);
    } else if (category) {
      points = await KnowledgeBaseService.getKnowledgePointsByCategory(category);
    } else {
      // 获取所有知识点
      const KnowledgePoint = require('../models/KnowledgePoint');
      points = await KnowledgePoint.find({ isActive: true }).populate('relatedPoints');
    }
    console.log(`[知识库] 知识点返回:`, points);
    res.json({
      success: true,
      data: points
    });
  } catch (error) {
    console.error('[知识库] 获取知识点失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取单个知识点详情
router.get('/knowledge-points/:id', async (req, res) => {
  console.log(`[知识库] GET /knowledge-points/:id, params:`, req.params);
  try {
    const point = await KnowledgeBaseService.getKnowledgePointById(req.params.id);
    if (!point) {
      console.warn(`[知识库] 知识点不存在:`, req.params.id);
      return res.status(404).json({
        success: false,
        error: '知识点不存在'
      });
    }
    console.log(`[知识库] 知识点详情返回:`, point);
    res.json({
      success: true,
      data: point
    });
  } catch (error) {
    console.error('[知识库] 获取知识点详情失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取知识点关联网络
router.get('/knowledge-points/:id/network', async (req, res) => {
  try {
    const { depth = 2 } = req.query;
    const network = await KnowledgeBaseService.getKnowledgeNetwork(req.params.id, parseInt(depth));
    
    res.json({
      success: true,
      data: network
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 创建知识点
router.post('/knowledge-points', async (req, res) => {
  console.log(`[知识库] POST /knowledge-points, body:`, req.body);
  try {
    const point = await KnowledgeBaseService.createKnowledgePoint(req.body);
    console.log(`[知识库] 新建知识点返回:`, point);
    res.status(201).json({
      success: true,
      data: point
    });
  } catch (error) {
    console.error('[知识库] 新建知识点失败:', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 更新知识点
router.put('/knowledge-points/:id', async (req, res) => {
  try {
    const point = await KnowledgeBaseService.updateKnowledgePoint(req.params.id, req.body);
    if (!point) {
      return res.status(404).json({
        success: false,
        error: '知识点不存在'
      });
    }
    
    res.json({
      success: true,
      data: point
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// 删除知识点
router.delete('/knowledge-points/:id', async (req, res) => {
  try {
    const point = await KnowledgeBaseService.deleteKnowledgePoint(req.params.id);
    if (!point) {
      return res.status(404).json({
        success: false,
        error: '知识点不存在'
      });
    }
    
    res.json({
      success: true,
      message: '知识点删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 