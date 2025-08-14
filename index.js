require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const http = require('http').Server(app);
const io = require('socket.io')(http);

// 数据库连接
const connectDB = require('./config/database');
connectDB();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 路由
const knowledgeBaseRoutes = require('./routes/knowledgeBase');
const dialogueRoutes = require('./routes/dialogue');
const knowledgeRagRoutes = require('./routes/knowledge-rag');
const enhancedKnowledgeRagRoutes = require('./routes/enhancedKnowledgeRag');

app.use('/api/knowledge-base', knowledgeBaseRoutes);
app.use('/api/dialogue', dialogueRoutes);
app.use('/api/knowledge-rag', knowledgeRagRoutes);
app.use('/api/enhanced-knowledge-rag', enhancedKnowledgeRagRoutes);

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

const port = process.env.PORT || 3000;
http.listen(port, () => {
  console.log(`服务器运行在端口 ${port}`);
  console.log(`知识库API: http://localhost:${port}/api/knowledge-base`);
  console.log(`本地知识库RAG API: http://localhost:${port}/api/knowledge-rag`);
  console.log(`增强版知识库RAG API: http://localhost:${port}/api/enhanced-knowledge-rag`);
  console.log(`初始化数据: POST http://localhost:${port}/api/init-data`);
});