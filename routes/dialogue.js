const express = require('express');
const router = express.Router();
const DialogueEngine = require('../services/DialogueEngine');
const Character = require('../models/Character');

// 初始化对话会话
router.post('/initialize', async (req, res) => {
  try {
    const { characterIds, topic } = req.body;
    
    if (!characterIds || !Array.isArray(characterIds) || characterIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: '请提供有效的历史人物ID列表'
      });
    }

    const sessionId = await DialogueEngine.initializeConversation(characterIds, topic);
    
    res.json({
      success: true,
      data: {
        sessionId,
        message: '对话会话初始化成功'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 生成对话回应
router.post('/generate-response', async (req, res) => {
  try {
    const { sessionId, userInput, speakerId } = req.body;
    
    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: '请提供会话ID'
      });
    }

    const response = await DialogueEngine.generateResponse(sessionId, userInput, speakerId);
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取对话历史
router.get('/history/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = DialogueEngine.getConversationHistory(sessionId);
    
    res.json({
      success: true,
      data: {
        sessionId,
        history,
        count: history.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 结束对话会话
router.delete('/session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const result = DialogueEngine.endConversation(sessionId);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取活跃会话列表
router.get('/active-sessions', async (req, res) => {
  try {
    const sessions = DialogueEngine.getActiveSessions();
    
    res.json({
      success: true,
      data: {
        sessions,
        count: sessions.length
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取可用的历史人物列表（用于对话选择）
router.get('/available-characters', async (req, res) => {
  try {
    const characters = await Character.find({ isActive: true })
      .select('name englishName profession expertise thinkingPatterns personality')
      .sort({ popularity: -1 });
    
    res.json({
      success: true,
      data: characters
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 根据领域获取历史人物
router.get('/characters-by-domain/:domain', async (req, res) => {
  try {
    const { domain } = req.params;
    const characters = await Character.find({ 
      isActive: true,
      expertise: { $in: [domain] }
    }).select('name englishName profession expertise thinkingPatterns');
    
    res.json({
      success: true,
      data: characters
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取推荐的历史人物组合
router.get('/recommended-combinations', async (req, res) => {
  try {
    const combinations = [
      {
        name: '物理学家辩论',
        description: '爱因斯坦与玻尔关于量子力学的经典辩论',
        characters: ['爱因斯坦', '玻尔'],
        topic: '量子力学的本质：决定论 vs 概率论',
        mode: 'debate'
      },
      {
        name: '科学与艺术对话',
        description: '达芬奇与爱因斯坦探讨科学与艺术的关系',
        characters: ['达芬奇', '爱因斯坦'],
        topic: '科学与艺术：观察与直觉的统一',
        mode: 'collaboration'
      },
      {
        name: '实验科学家讨论',
        description: '居里夫人与达芬奇分享实验精神',
        characters: ['居里夫人', '达芬奇'],
        topic: '实验观察：科学发现的基础',
        mode: 'collaboration'
      },
      {
        name: '跨时代对话',
        description: '三位大师探讨人类认知的边界',
        characters: ['爱因斯坦', '达芬奇', '居里夫人'],
        topic: '人类认知的边界与可能性',
        mode: 'discussion'
      },
      {
        name: '未来科技对话',
        description: '马斯克与爱因斯坦探讨科技发展的未来',
        characters: ['埃隆马斯克', '爱因斯坦'],
        topic: '科技革命：从相对论到人工智能',
        mode: 'collaboration'
      },
      {
        name: '创新思维碰撞',
        description: '马斯克与达芬奇分享创新理念',
        characters: ['埃隆马斯克', '达芬奇'],
        topic: '创新思维：从文艺复兴到太空时代',
        mode: 'collaboration'
      },
      {
        name: '现代科技三人谈',
        description: '马斯克、爱因斯坦、达芬奇探讨人类文明发展',
        characters: ['埃隆马斯克', '爱因斯坦', '达芬奇'],
        topic: '人类文明的未来：科技、艺术与哲学的统一',
        mode: 'discussion'
      }
    ];
    
    res.json({
      success: true,
      data: combinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取对话话题建议
router.get('/topic-suggestions', async (req, res) => {
  try {
    const topics = [
      {
        title: '相对论与时空观',
        description: '探讨时间、空间和引力的本质',
        suitableCharacters: ['爱因斯坦'],
        difficulty: 'advanced'
      },
      {
        title: '量子力学的哲学思考',
        description: '决定论与概率论的哲学辩论',
        suitableCharacters: ['爱因斯坦', '玻尔'],
        difficulty: 'expert'
      },
      {
        title: '艺术与科学的统一',
        description: '观察、直觉与创造力的关系',
        suitableCharacters: ['达芬奇', '爱因斯坦'],
        difficulty: 'intermediate'
      },
      {
        title: '实验精神与科学发现',
        description: '坚持与创新在科学研究中的作用',
        suitableCharacters: ['居里夫人', '达芬奇'],
        difficulty: 'intermediate'
      },
      {
        title: '人类认知的边界',
        description: '探索人类理解世界的极限',
        suitableCharacters: ['爱因斯坦', '达芬奇', '居里夫人'],
        difficulty: 'advanced'
      },
      {
        title: '创新思维的本质',
        description: '不同思维模式如何推动人类进步',
        suitableCharacters: ['爱因斯坦', '达芬奇', '居里夫人'],
        difficulty: 'beginner'
      },
      {
        title: '科技革命与人类未来',
        description: '从相对论到人工智能的科技发展历程',
        suitableCharacters: ['埃隆马斯克', '爱因斯坦'],
        difficulty: 'advanced'
      },
      {
        title: '创新与商业化的平衡',
        description: '如何将创新理念转化为现实产品',
        suitableCharacters: ['埃隆马斯克', '达芬奇'],
        difficulty: 'intermediate'
      },
      {
        title: '可持续能源与太空探索',
        description: '地球能源危机与太空殖民的可能性',
        suitableCharacters: ['埃隆马斯克', '居里夫人'],
        difficulty: 'advanced'
      },
      {
        title: '人工智能与人类文明',
        description: 'AI技术对人类社会的深远影响',
        suitableCharacters: ['埃隆马斯克', '爱因斯坦', '玻尔'],
        difficulty: 'expert'
      }
    ];
    
    res.json({
      success: true,
      data: topics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 快速开始推荐对话
router.post('/quick-start/:combinationId', async (req, res) => {
  try {
    const { combinationId } = req.params;
    
    // 根据组合ID获取对应的历史人物
    const combinations = {
      'physics-debate': {
        name: '物理学家辩论',
        description: '爱因斯坦与玻尔关于量子力学的经典辩论',
        characters: ['爱因斯坦', '玻尔'],
        topic: '量子力学的本质：决定论 vs 概率论',
        mode: 'debate'
      },
      'science-art': {
        name: '科学与艺术对话',
        description: '达芬奇与爱因斯坦探讨科学与艺术的关系',
        characters: ['达芬奇', '爱因斯坦'],
        topic: '科学与艺术：观察与直觉的统一',
        mode: 'collaboration'
      },
      'experimental-science': {
        name: '实验科学家讨论',
        description: '居里夫人与达芬奇分享实验精神',
        characters: ['居里夫人', '达芬奇'],
        topic: '实验观察：科学发现的基础',
        mode: 'collaboration'
      },
      'cross-era': {
        name: '跨时代对话',
        description: '三位大师探讨人类认知的边界',
        characters: ['爱因斯坦', '达芬奇', '居里夫人'],
        topic: '人类认知的边界与可能性',
        mode: 'discussion'
      },
      'future-tech': {
        name: '未来科技对话',
        description: '马斯克与爱因斯坦探讨科技发展的未来',
        characters: ['埃隆马斯克', '爱因斯坦'],
        topic: '科技革命：从相对论到人工智能',
        mode: 'collaboration'
      },
      'innovation-collision': {
        name: '创新思维碰撞',
        description: '马斯克与达芬奇分享创新理念',
        characters: ['埃隆马斯克', '达芬奇'],
        topic: '创新思维：从文艺复兴到太空时代',
        mode: 'collaboration'
      },
      'modern-tech-trio': {
        name: '现代科技三人谈',
        description: '马斯克、爱因斯坦、达芬奇探讨人类文明发展',
        characters: ['埃隆马斯克', '爱因斯坦', '达芬奇'],
        topic: '人类文明的未来：科技、艺术与哲学的统一',
        mode: 'discussion'
      }
    };
    
    const combination = combinations[combinationId];
    if (!combination) {
      return res.status(400).json({
        success: false,
        error: '无效的对话组合ID'
      });
    }
    
    // 根据人物名称查找对应的ID
    let characterIds = [];
    
    try {
      // 尝试从数据库查询角色
      for (const characterName of combination.characters) {
        const character = await Character.findOne({ 
          name: characterName,
          isActive: true 
        });
        if (character) {
          characterIds.push(character._id);
        }
      }
    } catch (dbError) {
      console.warn('数据库查询失败，使用硬编码角色ID:', dbError.message);
      // 数据库不可用时使用硬编码的角色ID
      const hardcodedIds = {
        '爱因斯坦': 'einstein-001',
        '玻尔': 'bohr-001', 
        '达芬奇': 'davinci-001',
        '居里夫人': 'curie-001',
        '埃隆马斯克': 'musk-001'
      };
      
      for (const characterName of combination.characters) {
        if (hardcodedIds[characterName]) {
          characterIds.push(hardcodedIds[characterName]);
        }
      }
    }
    
    if (characterIds.length === 0) {
      return res.status(400).json({
        success: false,
        error: '未找到指定的历史人物'
      });
    }
    
    // 初始化对话会话
    const sessionId = await DialogueEngine.initializeConversation(characterIds, combination.topic);
    
    res.json({
      success: true,
      data: {
        sessionId,
        combination: {
          name: combination.name,
          description: combination.description,
          characters: combination.characters,
          topic: combination.topic,
          mode: combination.mode
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router; 