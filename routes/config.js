const express = require('express');
const router = express.Router();
const ConfigService = require('../services/ConfigService');
const DialogueEngine = require('../services/DialogueEngine');

// 获取完整配置
router.get('/', async (req, res) => {
  try {
    const config = await ConfigService.loadConfig();
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取配置统计信息
router.get('/stats', async (req, res) => {
  try {
    const stats = await ConfigService.getConfigStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 获取特定配置项
router.get('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const data = await ConfigService.getConfigSection(section);
    res.json({
      success: true,
      data: data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 更新完整配置
router.put('/', async (req, res) => {
  try {
    const config = await ConfigService.updateConfig(req.body);
    // 让对话引擎加载最新配置
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      data: config,
      message: '配置更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 更新特定配置项
router.put('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const data = await ConfigService.updateConfigSection(section, req.body);
    // 让对话引擎加载最新配置
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      data: data,
      message: `${section}配置更新成功`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 验证API配置
router.post('/validate/:apiType', async (req, res) => {
  try {
    const { apiType } = req.params;
    const config = req.body;
    const result = await ConfigService.validateApiConfig(apiType, config);
    
    res.json({
      success: result.valid,
      data: result,
      message: result.valid ? result.message : result.error
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 重置配置
router.post('/reset', async (req, res) => {
  try {
    const config = await ConfigService.resetConfig();
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      data: config,
      message: '配置已重置为默认值'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== 对话卡片管理 =====

// 获取所有对话卡片
router.get('/cards/list', async (req, res) => {
  try {
    const cards = await ConfigService.getDialogueCards();
    res.json({
      success: true,
      data: cards
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 添加对话卡片
router.post('/cards', async (req, res) => {
  try {
    const card = await ConfigService.addDialogueCard(req.body);
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      data: card,
      message: '对话卡片添加成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 更新对话卡片
router.put('/cards/:cardId', async (req, res) => {
  try {
    const { cardId } = req.params;
    const card = await ConfigService.updateDialogueCard(cardId, req.body);
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      data: card,
      message: '对话卡片更新成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 删除对话卡片
router.delete('/cards/:cardId', async (req, res) => {
  try {
    const { cardId } = req.params;
    await ConfigService.deleteDialogueCard(cardId);
    await DialogueEngine.loadConfig();
    res.json({
      success: true,
      message: '对话卡片删除成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// ===== API配置管理 =====

// 添加新的API配置
router.post('/apis', async (req, res) => {
  try {
    console.log('📝 收到添加API配置请求:', req.body);
    
    const { name, type, description, ...config } = req.body;
    
    if (!name) {
      return res.status(400).json({ 
        success: false, 
        error: 'API名称不能为空' 
      });
    }
    
    const result = await ConfigService.addApiConfig(name, { 
      type, 
      description, 
      ...config 
    });
    
    await DialogueEngine.loadConfig();
    console.log('✅ API配置添加结果:', result);
    res.json(result);
  } catch (error) {
    console.error('❌ 添加API配置失败:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

// 更新全部API配置（供前端“保存配置”按钮使用）
router.put('/apis', async (req, res) => {
  try {
    const apis = req.body; // 期望是一个对象映射 { apiId: { ...config } }
    const fullConfig = await ConfigService.loadConfig();
    fullConfig.apis = apis;
    await ConfigService.saveConfig(fullConfig);
    await DialogueEngine.loadConfig();
    res.json({ success: true, data: apis, message: 'API配置已保存' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 删除API配置
router.delete('/apis/:apiId', async (req, res) => {
  try {
    const { apiId } = req.params;
    const result = await ConfigService.deleteApiConfig(apiId);
    await DialogueEngine.loadConfig();
    res.json({ success: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取API配置模板
router.get('/api-templates', async (req, res) => {
  try {
    const templates = ConfigService.getApiConfigTemplates();
    res.json({ success: true, data: templates });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 获取所有API配置
router.get('/apis', async (req, res) => {
  try {
    const apis = await ConfigService.getAllApiConfigs();
    res.json({ success: true, data: apis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 同步对话卡片
router.post('/sync-dialogue-cards', async (req, res) => {
  try {
    console.log('🔄 开始同步对话卡片...');
    
    // 强制重新加载配置并同步对话卡片
    const cards = await ConfigService.getDialogueCards();
    
    console.log(`✅ 同步完成，共 ${cards.length} 个对话卡片`);
    
    res.json({
      success: true,
      data: cards,
      message: `成功同步 ${cards.length} 个对话卡片`
    });
  } catch (error) {
    console.error('❌ 同步对话卡片失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 修复API配置ID
router.post('/apis/repair-ids', async (req, res) => {
  try {
    const result = await ConfigService.repairApiConfigIds();
    await DialogueEngine.loadConfig();
    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
