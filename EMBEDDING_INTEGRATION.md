# 增强版知识库 RAG 系统 - Embedding 集成

## 概述

本项目已成功集成了 embedding 模型，将传统的 NLP 搜索升级为支持语义搜索的增强版知识库系统。

## 功能特性

### 🔍 多种搜索方式
- **Embedding 搜索**: 基于语义相似度的向量搜索
- **NLP 搜索**: 传统的基于关键词和 TF-IDF 的搜索
- **混合搜索**: 结合两种方法的优势，提供最佳搜索结果

### 🚀 核心组件

#### 1. EmbeddingService (`services/SimpleEmbeddingService.js`)
- 基于 NLP 的简化版 embedding 服务
- 支持中文文本处理
- 自动向量化和相似度计算
- 轻量级实现，无需外部依赖

#### 2. EnhancedKnowledgeRAGService (`services/EnhancedKnowledgeRAGService.js`)
- 增强版知识库服务
- 支持多种文件格式 (TXT, MD, PDF, DOCX)
- 实时文件监控和索引更新
- 智能文本分块和向量化

#### 3. API 路由 (`routes/enhancedKnowledgeRag.js`)
- 完整的 RESTful API
- 支持文件上传、搜索、管理
- 搜索方法配置
- 统计信息查询

## API 接口

### 基础 URL
```
http://localhost:3000/api/enhanced-knowledge-rag
```

### 主要接口

#### 1. 搜索知识库
```http
POST /search
Content-Type: application/json

{
  "query": "搜索内容",
  "method": "hybrid",  // "embedding", "nlp", "hybrid"
  "maxResults": 5
}
```

#### 2. 上传文件
```http
POST /upload
Content-Type: multipart/form-data

file: [文件]
```

#### 3. 获取统计信息
```http
GET /statistics
```

#### 4. 获取文件列表
```http
GET /files
```

#### 5. 设置搜索方法
```http
POST /search-method
Content-Type: application/json

{
  "method": "hybrid"
}
```

#### 6. 测试 Embedding
```http
POST /test-embedding
Content-Type: application/json

{
  "text": "测试文本"
}
```

## 使用方法

### 1. 启动服务器
```bash
npm start
```

### 2. 访问演示页面
```
http://localhost:3000/enhanced-knowledge-demo.html
```

### 3. 运行测试脚本
```bash
node test_enhanced_embedding.js
```

## 技术实现

### Embedding 模型
- **模型类型**: 简化版 NLP-based embedding
- **向量维度**: 60 维
- **相似度计算**: 余弦相似度
- **词汇表**: 预定义的中文技术词汇

### 搜索算法

#### Embedding 搜索
1. 将查询文本转换为向量
2. 计算与所有文档块的余弦相似度
3. 按相似度排序返回结果

#### NLP 搜索
1. 关键词匹配
2. 文本相似度计算
3. 文件名相关性评分

#### 混合搜索
1. 并行执行 embedding 和 NLP 搜索
2. 合并结果并去重
3. 加权计算综合分数 (embedding: 70%, NLP: 30%)

### 文件处理
- **支持格式**: TXT, MD, PDF, DOCX
- **文本分块**: 按句子分割，最大 1000 字符
- **实时监控**: 文件变化自动重新索引
- **向量存储**: 内存中存储，支持快速检索

## 性能特点

### 优势
- ✅ 轻量级实现，无需大型模型
- ✅ 支持中文语义搜索
- ✅ 实时文件监控
- ✅ 多种搜索策略
- ✅ 易于扩展和定制

### 限制
- ⚠️ 简化版 embedding，语义理解能力有限
- ⚠️ 内存存储，重启后需要重新计算
- ⚠️ 词汇表固定，需要手动更新

## 扩展建议

### 1. 升级到专业 Embedding 模型
```javascript
// 可以替换为 OpenAI Embedding API
const openaiEmbedding = await openai.embeddings.create({
  model: "text-embedding-ada-002",
  input: text
});
```

### 2. 添加向量数据库
```javascript
// 使用 Pinecone 或 Weaviate 等向量数据库
const vectorDB = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
});
```

### 3. 支持更多文件格式
- Excel 文件 (.xlsx, .xls)
- PowerPoint 文件 (.pptx, .ppt)
- 图片 OCR (.jpg, .png)

### 4. 优化搜索算法
- 添加 BM25 算法
- 支持模糊搜索
- 实现语义聚类

## 测试结果

根据测试脚本的结果：

```
✅ Embedding 测试成功
✅ 统计信息获取成功
✅ 搜索方法设置成功
✅ 文件列表获取成功
✅ 混合搜索找到相关结果
```

## 总结

通过集成 embedding 模型，我们成功将传统的 NLP 搜索升级为支持语义理解的智能搜索系统。虽然当前使用的是简化版实现，但已经为后续升级到专业 embedding 模型奠定了良好的基础。

系统现在支持：
- 🔍 语义搜索
- 📁 多格式文件处理
- ⚡ 实时索引更新
- 🎯 多种搜索策略
- 📊 完整的 API 接口

这为构建更智能的知识库系统提供了坚实的基础。 