require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// MongoDB 自动管理器
const MongoDBManager = require('./services/MongoDBManager');
const mongoManager = new MongoDBManager();

// 应用启动函数
async function startApplication() {
  console.log('🚀 启动圆桌聊天应用...');
  
  // 1. 确保 MongoDB 运行
  const mongoStarted = await mongoManager.ensureRunning();
  
  // 2. 连接数据库
  const { connectDB, isMemoryMode } = require('./config/database');
  const connected = await connectDB();
  
  if (connected) {
    console.log('✅ 数据库连接成功');
  } else {
    console.log('📝 使用内存存储模式');
  }
  
  return { mongoStarted, dbConnected: connected };
}

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 路由
const knowledgeBaseRoutes = require('./routes/knowledgeBase');
const dialogueRoutes = require('./routes/dialogue');
const knowledgeRagRoutes = require('./routes/knowledge-rag');
const enhancedKnowledgeRagRoutes = require('./routes/enhancedKnowledgeRag');
const configRoutes = require('./routes/config');

app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/dialogue', dialogueRoutes);
app.use('/api/knowledge-rag', knowledgeRagRoutes);
app.use('/api/enhanced-knowledge-rag', enhancedKnowledgeRagRoutes);
app.use('/api/config', configRoutes);

// 初始化数据路由
app.post('/api/init-data', async (req, res) => {
  try {
    const { initializeData } = require('./data/initialData');
    await initializeData();
    res.json({
      success: true,
      message: '知识库数据初始化成功'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// 基础路由
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

// Socket.io 连接处理
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
  
  socket.on('chat message', (msg) => {
    io.emit('chat message', msg);
  });
  
  // 加入圆桌
  socket.on('join roundtable', (data) => {
    socket.join(data.roundtableId);
    console.log(`用户 ${socket.id} 加入圆桌: ${data.roundtableId}`);
  });
  
  // 离开圆桌
  socket.on('leave roundtable', (data) => {
    socket.leave(data.roundtableId);
    console.log(`用户 ${socket.id} 离开圆桌: ${data.roundtableId}`);
  });
});

// 启动服务器函数
async function startServer() {
  try {
    // 先完成应用初始化
    const { mongoStarted, dbConnected } = await startApplication();
    
    const port = process.env.PORT || 3000;
    
    http.listen(port, () => {
      console.log('');
      console.log('🎉 应用启动完成！');
      console.log(`📊 MongoDB: ${mongoStarted ? '✅ 运行中' : '❌ 未运行'}`);
      console.log(`💾 数据库: ${dbConnected ? '✅ 已连接' : '📝 内存模式'}`);
      console.log(`🌐 服务器: ✅ 运行在端口 ${port}`);
      console.log('');
      console.log('🔗 访问地址:');
      console.log(`   主页: http://localhost:${port}`);
      console.log(`   对话演示: http://localhost:${port}/dialogue-demo.html`);
      console.log(`   调试页面: http://localhost:${port}/debug-dialogue.html`);
      console.log(`   配置管理: http://localhost:${port}/config-management.html`);
      console.log('');
      console.log('📡 API 端点:');
      console.log(`   知识库API: http://localhost:${port}/api/knowledge-base`);
      console.log(`   本地知识库RAG: http://localhost:${port}/api/knowledge-rag`);
      console.log(`   增强版知识库RAG: http://localhost:${port}/api/enhanced-knowledge-rag`);
      console.log(`   配置管理API: http://localhost:${port}/api/config`);
      console.log(`   初始化数据: POST http://localhost:${port}/api/init-data`);
    });
    
  } catch (error) {
    console.error('❌ 应用启动失败:', error.message);
    process.exit(1);
  }
}

// 优雅关闭处理
process.on('SIGINT', async () => {
  console.log('\n🛑 正在关闭应用...');
  await mongoManager.stop();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 正在关闭应用...');
  await mongoManager.stop();
  process.exit(0);
});

// 启动应用
startServer();