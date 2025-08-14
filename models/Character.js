const mongoose = require('mongoose');

// 思维特征模式
const thinkingPatternSchema = new mongoose.Schema({
  name: { type: String, required: true }, // 如"直觉演绎法"、"实证归纳法"
  description: { type: String, required: true },
  characteristics: [String], // 特征标签
  examples: [String] // 具体表现示例
});

// 知识点模式
const knowledgePointSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, required: true }, // 领域分类
  source: { type: String, required: true }, // 知识来源
  relatedPoints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgePoint' }], // 关联知识点
  level: { type: String, enum: ['基础', '进阶', '专业'], default: '基础' }
});

// 历史人物模式
const characterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // 如"爱因斯坦"
  englishName: { type: String }, // 英文名
  avatar: { type: String }, // 头像URL
  era: { type: String, required: true }, // 时代背景
  nationality: { type: String }, // 国籍
  profession: { type: String, required: true }, // 职业领域
  birthYear: { type: Number },
  deathYear: { type: Number },
  
  // 基础信息
  biography: { type: String, required: true }, // 生平简介
  achievements: [String], // 主要成就
  famousWorks: [String], // 代表作品
  
  // 思维特征
  thinkingPatterns: [thinkingPatternSchema],
  personality: { type: String }, // 性格特点
  communicationStyle: { type: String }, // 交流风格
  
  // 知识体系
  expertise: [String], // 专业领域
  knowledgePoints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgePoint' }],
  
  // 对话相关
  languageStyle: { type: String }, // 语言风格
  typicalTopics: [String], // 典型话题
  debateStyle: { type: String }, // 辩论风格
  
  // 元数据
  accuracy: { type: Number, min: 0, max: 1, default: 0.95 }, // 历史准确性
  popularity: { type: Number, min: 0, max: 1, default: 0.8 }, // 受欢迎程度
  isActive: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 更新时间中间件
characterSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Character', characterSchema); 