# 圆桌大佬聊天小程序

基于AI技术的历史人物虚拟对话平台，让用户与历史大佬进行跨时空对话。

## 🚀 项目特色

- **历史准确性**: 基于权威史料构建人物画像，确保对话符合历史真实
- **知识关联**: 建立知识点网络，支持跨领域知识交叉验证
- **沉浸体验**: 3D虚拟圆桌场景，提供身临其境的对话体验
- **智能交互**: 支持用户插话、话题引导、多轮对话
- **语义搜索**: 集成 Embedding 模型，支持智能语义搜索
- **多格式支持**: 支持 TXT、MD、PDF、DOCX 等多种文档格式

## 📋 功能模块

### 1. 知识库构建系统 ✅
- 历史人物数据模型
- 知识点图谱构建
- 思维模式匹配
- 知识关联网络
- **增强版 RAG 系统** ✅
  - Embedding 语义搜索
  - 多格式文档处理
  - 实时文件监控
  - 混合搜索策略

### 2. 圆桌选择机制 🚧
- 领域分类筛选
- 互动模式选择
- 自定义大佬组合

### 3. 大佬对话引擎 ✅
- **增强版对话引擎** ✅
  - 多知识源融合（本地知识库、网络搜索、AI推理）
  - 语境感知能力（对话历史、用户意图、话题追踪）
  - 人物特色保持（思维模式、语言风格、专业领域）
  - 智能点名检测（大模型判断、备用规则）
- 动态话题迁移
- 情绪风格模拟

### 4. 用户交互界面 🚧
- 科技感UI设计
- 实时插话功能
- 智能推荐算法

## 🛠 技术栈

- **后端**: Node.js + Express + Socket.io
- **数据库**: MongoDB + Mongoose
- **前端**: HTML5 + CSS3 + JavaScript
- **实时通信**: WebSocket

## 📦 安装运行

### 1. 安装依赖
```bash
npm install
```

### 2. 配置数据库
确保MongoDB已安装并运行，或设置环境变量：
```bash
export MONGODB_URI=mongodb://localhost:27017/round_table_chat
```

### 3. 初始化数据
```bash
curl -X POST http://localhost:3000/api/init-data
```

### 4. 启动服务
```bash
npm start
# 或开发模式
npm run dev
```

### 5. 测试增强版功能
```bash
# 测试增强版知识库功能
node test_enhanced_embedding.js

# 测试增强版对话功能
node test_enhanced_dialogue.js

# 访问演示页面
http://localhost:3000/enhanced-knowledge-demo.html
```

## 📚 API文档

### 增强版对话 API

#### 对话管理
```
POST   /api/dialogue/initialize              # 初始化对话会话
POST   /api/dialogue/generate-response       # 生成对话回复
GET    /api/dialogue/history/:sessionId      # 获取对话历史
DELETE /api/dialogue/session/:sessionId      # 结束对话会话
GET    /api/dialogue/active-sessions         # 获取活跃会话列表
```

#### 角色管理
```
GET    /api/dialogue/available-characters    # 获取可用角色列表
GET    /api/dialogue/characters-by-domain/:domain # 根据领域获取角色
GET    /api/dialogue/recommended-combinations # 获取推荐组合
GET    /api/dialogue/topic-suggestions       # 获取话题建议
```

### 增强版知识库 RAG API

#### 搜索知识库
```
POST /api/enhanced-knowledge-rag/search
Content-Type: application/json

{
  "query": "搜索内容",
  "method": "hybrid",  // "embedding", "nlp", "hybrid"
  "maxResults": 5
}
```

#### 文件管理
```
POST   /api/enhanced-knowledge-rag/upload          # 上传文件
GET    /api/enhanced-knowledge-rag/files           # 获取文件列表
DELETE /api/enhanced-knowledge-rag/file/:fileName  # 删除文件
```

#### 系统管理
```
GET    /api/enhanced-knowledge-rag/statistics      # 获取统计信息
POST   /api/enhanced-knowledge-rag/reload          # 重新加载知识库
POST   /api/enhanced-knowledge-rag/search-method   # 设置搜索方法
GET    /api/enhanced-knowledge-rag/search-method   # 获取当前搜索方法
POST   /api/enhanced-knowledge-rag/test-embedding  # 测试 Embedding 功能
```

### 知识库API

#### 获取统计信息
```
GET /api/knowledge-base/statistics
```

#### 历史人物管理
```
GET    /api/knowledge-base/characters          # 获取所有历史人物
GET    /api/knowledge-base/characters/:id      # 获取单个历史人物
POST   /api/knowledge-base/characters          # 创建历史人物
PUT    /api/knowledge-base/characters/:id      # 更新历史人物
DELETE /api/knowledge-base/characters/:id      # 删除历史人物
```

#### 知识点管理
```
GET    /api/knowledge-base/knowledge-points           # 获取知识点
GET    /api/knowledge-base/knowledge-points/:id       # 获取单个知识点
GET    /api/knowledge-base/knowledge-points/:id/network # 获取知识点网络
POST   /api/knowledge-base/knowledge-points           # 创建知识点
PUT    /api/knowledge-base/knowledge-points/:id       # 更新知识点
DELETE /api/knowledge-base/knowledge-points/:id       # 删除知识点
```

## 🗂 项目结构

```
round_table_chat_app/
├── models/                 # 数据模型
│   ├── Character.js       # 历史人物模型
│   └── KnowledgePoint.js  # 知识点模型
├── services/              # 业务逻辑
│   ├── KnowledgeBaseService.js      # 知识库服务
│   ├── SimpleEmbeddingService.js    # 简化版 Embedding 服务
│   ├── EnhancedKnowledgeRAGService.js # 增强版知识库服务
│   ├── DialogueEngine.js            # 增强版对话引擎
│   ├── WebSearchService.js          # 网络搜索服务
│   └── LocalKnowledgeRAGService.js  # 本地知识库 RAG 服务
├── routes/                # API路由
│   ├── knowledgeBase.js           # 知识库路由
│   ├── knowledge-rag.js           # 本地知识库 RAG 路由
│   ├── enhancedKnowledgeRag.js    # 增强版知识库 RAG 路由
│   └── dialogue.js                # 增强版对话路由
├── data/                  # 初始数据
│   └── initialData.js     # 初始化数据
├── config/                # 配置文件
│   └── database.js        # 数据库配置
├── public/                # 静态文件
│   ├── index.html                    # 前端页面
│   ├── knowledge-base-demo.html      # 知识库演示页面
│   └── enhanced-knowledge-demo.html  # 增强版知识库演示页面
├── knowledge_base/        # 知识库文件目录
├── index.js               # 主服务器文件
├── package.json           # 项目配置
├── test_enhanced_embedding.js # 增强版知识库测试脚本
├── test_enhanced_dialogue.js  # 增强版对话测试脚本
├── EMBEDDING_INTEGRATION.md   # Embedding 集成文档
├── ENHANCED_DIALOGUE_FEATURES.md # 增强版对话功能文档
└── README.md              # 项目说明
```

## 🎯 开发进度

- [x] 知识库数据模型设计
- [x] 历史人物基础数据
- [x] 知识点关联网络
- [x] RESTful API接口
- [x] 数据库连接配置
- [x] **增强版 RAG 系统** ✅
  - [x] Embedding 语义搜索
  - [x] 多格式文档处理
  - [x] 实时文件监控
  - [x] 混合搜索策略
  - [x] 完整的 API 接口
  - [x] 演示页面和测试脚本
- [x] **增强版对话引擎** ✅
  - [x] 多知识源融合（本地知识库、网络搜索、AI推理）
  - [x] 语境感知能力（对话历史、用户意图、话题追踪）
  - [x] 人物特色保持（思维模式、语言风格、专业领域）
  - [x] 智能点名检测（大模型判断、备用规则）
  - [x] 完整的对话 API 接口
  - [x] 自动化测试脚本
- [ ] 圆桌选择界面
- [ ] 用户交互功能
- [ ] 前端界面优化

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 ISC 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 项目Issues: [GitHub Issues](https://github.com/your-repo/issues)
- 邮箱: your-email@example.com 