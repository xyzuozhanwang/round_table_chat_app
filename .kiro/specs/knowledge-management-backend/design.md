# 知识库管理后台设计文档

## 概述

知识库管理后台是基于现有圆桌大佬聊天小程序的管理系统，旨在为管理员提供一个统一的界面来管理语料接入、内容管理和系统维护。该系统将采用现有的技术栈（Node.js + Express + MongoDB），并扩展现有的服务架构。

## 系统架构

### 整体架构

```mermaid
graph TB
    subgraph "前端层"
        A[管理后台界面] --> B[文档管理]
        A --> C[角色管理]
        A --> D[知识图谱]
        A --> E[系统配置]
        A --> F[统计监控]
        A --> G[用户权限]
        A --> H[数据备份]
    end
    
    subgraph "API层"
        I[Express Router] --> J[认证中间件]
        I --> K[权限中间件]
        I --> L[文件上传中间件]
        I --> M[日志中间件]
    end
    
    subgraph "业务逻辑层"
        N[KnowledgeManagementService] --> O[DocumentService]
        N --> P[CharacterService]
        N --> Q[KnowledgeGraphService]
        N --> R[ConfigService]
        N --> S[StatisticsService]
        N --> T[UserService]
        N --> U[BackupService]
    end
    
    subgraph "数据层"
        V[MongoDB] --> W[Documents Collection]
        V --> X[Characters Collection]
        V --> Y[KnowledgePoints Collection]
        V --> Z[Users Collection]
        V --> AA[Logs Collection]
        V --> BB[Configs Collection]
    end
    
    subgraph "外部服务"
        CC[EnhancedKnowledgeRAGService]
        DD[EmbeddingService]
        EE[文件系统]
    end
    
    A --> I
    I --> N
    N --> V
    N --> CC
    N --> DD
    N --> EE
```

### 技术栈

- **后端框架**: Node.js + Express.js
- **数据库**: MongoDB + Mongoose
- **文件处理**: multer, pdf-parse, mammoth, docx
- **认证**: JWT + bcrypt
- **前端**: HTML5 + CSS3 + JavaScript (原生)
- **文档解析**: 复用现有的 EnhancedKnowledgeRAGService
- **向量化**: 复用现有的 EmbeddingService

## 核心组件设计

### 1. 文档资源管理模块

#### DocumentService 设计

```javascript
class DocumentService {
  // 文档上传和处理
  async uploadDocument(file, metadata)
  async processDocument(documentId)
  async deleteDocument(documentId)
  
  // 文档管理
  async getDocumentList(filters)
  async getDocumentById(documentId)
  async updateDocumentMetadata(documentId, metadata)
  
  // 批量操作
  async batchUpload(files)
  async batchDelete(documentIds)
  async batchProcess(documentIds)
  
  // 文档状态管理
  async updateProcessingStatus(documentId, status)
  async getProcessingQueue()
}
```

#### 数据模型

```javascript
// Document Schema
{
  _id: ObjectId,
  fileName: String,
  originalName: String,
  filePath: String,
  fileSize: Number,
  mimeType: String,
  uploadedBy: ObjectId, // 用户ID
  uploadedAt: Date,
  processedAt: Date,
  status: String, // 'pending', 'processing', 'completed', 'failed'
  processingError: String,
  metadata: {
    title: String,
    description: String,
    tags: [String],
    category: String,
    language: String
  },
  extractedContent: {
    text: String,
    chunks: [String],
    keywords: [String],
    summary: String
  },
  embeddingStatus: String, // 'pending', 'completed', 'failed'
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. 历史人物角色管理模块

#### CharacterManagementService 设计

```javascript
class CharacterManagementService {
  // 角色CRUD操作
  async createCharacter(characterData)
  async updateCharacter(characterId, updateData)
  async deleteCharacter(characterId)
  async getCharacterById(characterId)
  async getCharacterList(filters, pagination)
  
  // 角色关联管理
  async linkKnowledgePoints(characterId, knowledgePointIds)
  async unlinkKnowledgePoints(characterId, knowledgePointIds)
  async getCharacterKnowledge(characterId)
  
  // 角色状态管理
  async activateCharacter(characterId)
  async deactivateCharacter(characterId)
  async getCharacterStats(characterId)
  
  // 批量操作
  async batchUpdateStatus(characterIds, status)
  async exportCharacters(characterIds)
  async importCharacters(charactersData)
}
```

#### 扩展的角色数据模型

```javascript
// Extended Character Schema
{
  _id: ObjectId,
  name: String,
  chineseName: String,
  englishName: String,
  biography: String,
  birthYear: Number,
  deathYear: Number,
  nationality: String,
  expertise: [String],
  thinkingPatterns: [{
    name: String,
    description: String,
    weight: Number
  }],
  languageStyle: {
    formality: String, // 'formal', 'casual', 'academic'
    tone: String, // 'serious', 'humorous', 'passionate'
    vocabulary: String, // 'simple', 'complex', 'technical'
    characteristics: [String]
  },
  knowledgePoints: [ObjectId],
  dialogueHistory: [{
    sessionId: String,
    messageCount: Number,
    lastDialogue: Date,
    userSatisfaction: Number
  }],
  popularity: Number,
  isActive: Boolean,
  createdBy: ObjectId,
  lastModifiedBy: ObjectId,
  version: Number,
  changeLog: [{
    version: Number,
    changes: String,
    modifiedBy: ObjectId,
    modifiedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### 3. 知识点图谱管理模块

#### KnowledgeGraphService 设计

```javascript
class KnowledgeGraphService {
  // 知识点管理
  async createKnowledgePoint(pointData)
  async updateKnowledgePoint(pointId, updateData)
  async deleteKnowledgePoint(pointId)
  async getKnowledgePoint(pointId)
  async searchKnowledgePoints(query, filters)
  
  // 关联关系管理
  async createRelationship(sourceId, targetId, relationshipType, weight)
  async updateRelationship(relationshipId, updateData)
  async deleteRelationship(relationshipId)
  async getRelationships(pointId, depth)
  
  // 图谱分析
  async analyzeKnowledgeGraph()
  async findShortestPath(sourceId, targetId)
  async getClusters()
  async getInfluentialNodes()
  
  // 可视化数据
  async getGraphVisualizationData(filters)
  async getSubGraph(centerNodeId, radius)
}
```

#### 知识点关系模型

```javascript
// KnowledgeRelationship Schema
{
  _id: ObjectId,
  sourcePoint: ObjectId,
  targetPoint: ObjectId,
  relationshipType: String, // 'prerequisite', 'related', 'derived', 'contradicts'
  weight: Number, // 0-1, 关系强度
  confidence: Number, // 0-1, 关系可信度
  description: String,
  createdBy: ObjectId,
  verifiedBy: ObjectId,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 4. 系统配置管理模块

#### ConfigManagementService 设计

```javascript
class ConfigManagementService {
  // 配置管理
  async getSystemConfig()
  async updateSystemConfig(configData)
  async resetToDefaults()
  async validateConfig(configData)
  
  // API配置管理
  async getApiConfigs()
  async updateApiConfig(apiType, config)
  async testApiConnection(apiType, config)
  async getApiUsageStats(apiType)
  
  // 搜索策略配置
  async getSearchConfig()
  async updateSearchWeights(weights)
  async testSearchPerformance()
  
  // 缓存配置
  async getCacheConfig()
  async updateCacheConfig(config)
  async clearCache(cacheType)
  async getCacheStats()
}
```

#### 配置数据模型

```javascript
// SystemConfig Schema
{
  _id: ObjectId,
  configType: String, // 'api', 'search', 'cache', 'system'
  configName: String,
  configData: Object,
  version: Number,
  isActive: Boolean,
  validatedAt: Date,
  validationResult: {
    isValid: Boolean,
    errors: [String],
    warnings: [String]
  },
  lastModifiedBy: ObjectId,
  changeHistory: [{
    version: Number,
    changes: Object,
    modifiedBy: ObjectId,
    modifiedAt: Date,
    reason: String
  }],
  createdAt: Date,
  updatedAt: Date
}
```

### 5. 数据统计与监控模块

#### StatisticsService 设计

```javascript
class StatisticsService {
  // 基础统计
  async getKnowledgeBaseStats()
  async getUserActivityStats(timeRange)
  async getDialogueQualityStats(timeRange)
  async getSystemPerformanceStats(timeRange)
  
  // 趋势分析
  async getUsageTrends(metric, timeRange)
  async getPopularityTrends(entityType, timeRange)
  async getErrorTrends(timeRange)
  
  // 实时监控
  async getCurrentSystemStatus()
  async getActiveConnections()
  async getResourceUsage()
  async getAlerts()
  
  // 报告生成
  async generateDailyReport(date)
  async generateWeeklyReport(startDate)
  async generateMonthlyReport(month, year)
  async exportReport(reportType, format, timeRange)
}
```

### 6. 用户权限管理模块

#### UserManagementService 设计

```javascript
class UserManagementService {
  // 用户管理
  async createUser(userData)
  async updateUser(userId, updateData)
  async deleteUser(userId)
  async getUserById(userId)
  async getUserList(filters, pagination)
  
  // 认证授权
  async authenticateUser(credentials)
  async generateToken(userId)
  async validateToken(token)
  async refreshToken(refreshToken)
  
  // 权限管理
  async assignRole(userId, roleId)
  async removeRole(userId, roleId)
  async updatePermissions(userId, permissions)
  async checkPermission(userId, resource, action)
  
  // 操作日志
  async logUserAction(userId, action, resource, details)
  async getUserActionHistory(userId, timeRange)
  async getSystemActionLogs(filters, pagination)
}
```

#### 用户和权限模型

```javascript
// User Schema
{
  _id: ObjectId,
  username: String,
  email: String,
  passwordHash: String,
  fullName: String,
  avatar: String,
  roles: [ObjectId],
  permissions: [{
    resource: String, // 'documents', 'characters', 'knowledge', 'config', 'users'
    actions: [String] // 'create', 'read', 'update', 'delete', 'manage'
  }],
  isActive: Boolean,
  lastLoginAt: Date,
  loginCount: Number,
  createdBy: ObjectId,
  createdAt: Date,
  updatedAt: Date
}

// Role Schema
{
  _id: ObjectId,
  name: String,
  description: String,
  permissions: [{
    resource: String,
    actions: [String]
  }],
  isSystem: Boolean, // 系统预定义角色
  createdAt: Date,
  updatedAt: Date
}

// ActionLog Schema
{
  _id: ObjectId,
  userId: ObjectId,
  action: String,
  resource: String,
  resourceId: String,
  details: Object,
  ipAddress: String,
  userAgent: String,
  timestamp: Date
}
```

### 7. 数据备份与恢复模块

#### BackupService 设计

```javascript
class BackupService {
  // 备份操作
  async createFullBackup()
  async createIncrementalBackup()
  async createSelectiveBackup(collections)
  async scheduleBackup(schedule, type)
  
  // 恢复操作
  async restoreFromBackup(backupId, options)
  async validateBackup(backupId)
  async previewRestore(backupId)
  
  // 备份管理
  async getBackupList(filters)
  async getBackupDetails(backupId)
  async deleteBackup(backupId)
  async cleanupOldBackups(retentionPolicy)
  
  // 备份策略
  async getBackupPolicy()
  async updateBackupPolicy(policy)
  async testBackupIntegrity(backupId)
}
```

## 数据接口设计

### RESTful API 设计

#### 文档管理 API

```
POST   /api/admin/documents/upload          # 上传文档
GET    /api/admin/documents                 # 获取文档列表
GET    /api/admin/documents/:id             # 获取文档详情
PUT    /api/admin/documents/:id             # 更新文档信息
DELETE /api/admin/documents/:id             # 删除文档
POST   /api/admin/documents/batch-upload    # 批量上传
POST   /api/admin/documents/batch-delete    # 批量删除
GET    /api/admin/documents/processing-queue # 获取处理队列
POST   /api/admin/documents/:id/reprocess   # 重新处理文档
```

#### 角色管理 API

```
GET    /api/admin/characters                # 获取角色列表
POST   /api/admin/characters                # 创建角色
GET    /api/admin/characters/:id            # 获取角色详情
PUT    /api/admin/characters/:id            # 更新角色
DELETE /api/admin/characters/:id            # 删除角色
POST   /api/admin/characters/:id/knowledge  # 关联知识点
DELETE /api/admin/characters/:id/knowledge/:knowledgeId # 取消关联
GET    /api/admin/characters/:id/stats      # 获取角色统计
POST   /api/admin/characters/batch-status   # 批量更新状态
```

#### 知识图谱 API

```
GET    /api/admin/knowledge-graph           # 获取图谱数据
POST   /api/admin/knowledge-points          # 创建知识点
PUT    /api/admin/knowledge-points/:id      # 更新知识点
DELETE /api/admin/knowledge-points/:id      # 删除知识点
POST   /api/admin/knowledge-relationships   # 创建关系
PUT    /api/admin/knowledge-relationships/:id # 更新关系
DELETE /api/admin/knowledge-relationships/:id # 删除关系
GET    /api/admin/knowledge-graph/analysis  # 图谱分析
GET    /api/admin/knowledge-graph/visualization # 可视化数据
```

#### 系统配置 API

```
GET    /api/admin/config                    # 获取系统配置
PUT    /api/admin/config                    # 更新系统配置
POST   /api/admin/config/validate           # 验证配置
POST   /api/admin/config/reset              # 重置配置
GET    /api/admin/config/api/:type          # 获取API配置
PUT    /api/admin/config/api/:type          # 更新API配置
POST   /api/admin/config/api/:type/test     # 测试API连接
```

#### 统计监控 API

```
GET    /api/admin/statistics/overview       # 概览统计
GET    /api/admin/statistics/trends         # 趋势数据
GET    /api/admin/statistics/performance    # 性能监控
GET    /api/admin/statistics/alerts        # 告警信息
POST   /api/admin/reports/generate          # 生成报告
GET    /api/admin/reports/:id               # 获取报告
```

#### 用户权限 API

```
GET    /api/admin/users                     # 获取用户列表
POST   /api/admin/users                     # 创建用户
PUT    /api/admin/users/:id                 # 更新用户
DELETE /api/admin/users/:id                 # 删除用户
POST   /api/admin/users/:id/roles           # 分配角色
DELETE /api/admin/users/:id/roles/:roleId   # 移除角色
GET    /api/admin/users/:id/logs            # 获取操作日志
GET    /api/admin/roles                     # 获取角色列表
POST   /api/admin/roles                     # 创建角色
```

#### 备份恢复 API

```
POST   /api/admin/backups                   # 创建备份
GET    /api/admin/backups                   # 获取备份列表
GET    /api/admin/backups/:id               # 获取备份详情
DELETE /api/admin/backups/:id               # 删除备份
POST   /api/admin/backups/:id/restore       # 恢复备份
POST   /api/admin/backups/:id/validate      # 验证备份
GET    /api/admin/backups/policy            # 获取备份策略
PUT    /api/admin/backups/policy            # 更新备份策略
```

## 错误处理策略

### 错误分类

1. **业务逻辑错误** (400-499)
   - 参数验证失败
   - 权限不足
   - 资源不存在
   - 业务规则冲突

2. **系统错误** (500-599)
   - 数据库连接失败
   - 文件系统错误
   - 外部服务不可用
   - 内存不足

3. **认证授权错误** (401, 403)
   - 未登录
   - 令牌过期
   - 权限不足

### 错误响应格式

```javascript
{
  success: false,
  error: {
    code: "ERROR_CODE",
    message: "用户友好的错误信息",
    details: "详细的技术信息",
    timestamp: "2024-01-01T00:00:00Z",
    requestId: "uuid"
  }
}
```

## 测试策略

### 单元测试

- 服务层方法测试
- 数据模型验证测试
- 工具函数测试
- 权限检查测试

### 集成测试

- API 端点测试
- 数据库操作测试
- 文件上传处理测试
- 外部服务集成测试

### 端到端测试

- 完整业务流程测试
- 用户权限流程测试
- 备份恢复流程测试
- 性能压力测试

## 安全考虑

### 认证安全

- JWT 令牌机制
- 令牌刷新策略
- 密码强度要求
- 登录失败限制

### 授权安全

- 基于角色的访问控制 (RBAC)
- 资源级权限控制
- 操作审计日志
- 敏感操作二次确认

### 数据安全

- 敏感数据加密存储
- 文件上传安全检查
- SQL 注入防护
- XSS 攻击防护

### 系统安全

- API 访问频率限制
- 文件大小限制
- 内存使用监控
- 异常访问检测

## 性能优化

### 数据库优化

- 索引策略优化
- 查询语句优化
- 连接池配置
- 分页查询优化

### 缓存策略

- Redis 缓存热点数据
- 文档内容缓存
- 用户会话缓存
- API 响应缓存

### 文件处理优化

- 异步文档处理
- 文件分块上传
- 并行处理队列
- 临时文件清理

### 前端优化

- 资源压缩合并
- 图片懒加载
- 分页加载
- 本地存储缓存