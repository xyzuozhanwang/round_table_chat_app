# 圆桌聊天应用使用说明

## 🚀 快速启动--model version1013

### 方法1：使用启动脚本（推荐）
```bash
./start_server.sh
```

### 方法2：手动启动
```bash
PORT=3001 npm start
```

## 🛑 停止服务

### 方法1：使用停止脚本
```bash
./stop_server.sh
```

### 方法2：手动停止
```bash
# 查找并停止端口3001上的进程
lsof -ti:3001 | xargs kill -9
```

## 🌐 访问地址

- **主页面**: http://localhost:3001/
- **对话引擎演示**: http://localhost:3001/dialogue-demo.html
- **知识库演示**: http://localhost:3001/knowledge-base-demo.html
- **增强版知识库演示**: http://localhost:3001/enhanced-knowledge-demo.html

## 📚 API接口

- **知识库API**: http://localhost:3001/api/knowledge-base
- **对话引擎API**: http://localhost:3001/api/dialogue
- **知识库RAG API**: http://localhost:3001/api/knowledge-rag
- **增强版知识库RAG API**: http://localhost:3001/api/enhanced-knowledge-rag

## 🔧 功能特性

### 内存模式运行
- 当MongoDB不可用时，应用会自动切换到内存模式
- 内存模式下包含预设的历史人物和知识点数据
- 数据在服务重启后会重置

### 预设数据
- **阿尔伯特·爱因斯坦**: 理论物理学家，相对论创立者
- **玛丽·居里**: 物理学家和化学家，放射性研究先驱
- **尼古拉·特斯拉**: 发明家、电气工程师、物理学家

## 📝 注意事项

1. **端口配置**: 默认使用端口3001，避免与常用端口冲突
2. **数据库**: 支持MongoDB和内存模式两种运行方式
3. **数据持久化**: 内存模式下数据不会保存到磁盘
4. **服务管理**: 使用提供的脚本可以方便地启动和停止服务

## 🐛 故障排除

### 端口被占用
```bash
# 检查端口占用
lsof -ti:3001

# 强制释放端口
lsof -ti:3001 | xargs kill -9
```

### 服务启动失败
1. 检查Node.js是否安装
2. 检查依赖是否安装完整：`npm install`
3. 检查端口是否被占用
4. 查看控制台错误信息

### API访问失败
1. 确认服务正在运行
2. 检查端口号是否正确
3. 确认API路径正确
4. 检查浏览器控制台错误信息

## 📞 技术支持

如遇到问题，请检查：
1. 服务是否正常启动
2. 端口是否被占用
3. 浏览器控制台错误信息
4. 服务器控制台日志

