const mongoose = require('mongoose');

const knowledgePointSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true }, // 知识点标题
  content: { type: String, required: true }, // 知识点内容
  summary: { type: String }, // 简要描述
  
  // 分类信息
  category: { type: String, required: true }, // 主分类：物理、数学、艺术等
  subCategory: { type: String }, // 子分类
  tags: [String], // 标签数组
  
  // 知识来源
  source: { type: String, required: true }, // 来源文献或资料
  sourceYear: { type: Number }, // 来源年份
  sourceAuthor: { type: String }, // 原作者
  sourceType: { type: String, enum: ['论文', '著作', '演讲', '信件', '技术文档', '技术报告', '其他'] },
  
  // 知识层级
  level: { type: String, enum: ['基础', '进阶', '专业'], default: '基础' },
  difficulty: { type: Number, min: 1, max: 10, default: 5 }, // 难度等级
  
  // 关联关系
  prerequisites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgePoint' }], // 前置知识点
  relatedPoints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgePoint' }], // 相关知识点
  derivedPoints: [{ type: mongoose.Schema.Types.ObjectId, ref: 'KnowledgePoint' }], // 衍生知识点
  
  // 应用场景
  applications: [String], // 应用场景
  examples: [String], // 具体示例
  
  // 历史背景
  historicalContext: { type: String }, // 历史背景
  significance: { type: String }, // 历史意义
  
  // 现代发展
  modernDevelopment: { type: String }, // 现代发展
  currentStatus: { type: String }, // 当前状态
  
  // 元数据
  accuracy: { type: Number, min: 0, max: 1, default: 0.95 }, // 准确性
  popularity: { type: Number, min: 0, max: 1, default: 0.5 }, // 受欢迎程度
  isActive: { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// 更新时间中间件
knowledgePointSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 索引
knowledgePointSchema.index({ title: 1 });
knowledgePointSchema.index({ category: 1, subCategory: 1 });
knowledgePointSchema.index({ tags: 1 });

module.exports = mongoose.model('KnowledgePoint', knowledgePointSchema); 