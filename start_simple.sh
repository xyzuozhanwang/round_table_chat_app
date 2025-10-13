#!/bin/bash

echo "🚀 快速启动圆桌聊天应用..."

# 设置项目目录中的 MongoDB 到 PATH
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin:$PATH"

echo "📍 项目目录: $PROJECT_DIR"
echo "📍 MongoDB路径: $PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin"

# 检查 MongoDB 是否可用
if [ -f "$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin/mongod" ]; then
    echo "✅ 找到MongoDB: $(which mongod)"
else
    echo "❌ MongoDB未找到，将使用内存模式运行"
fi

# 检查端口占用
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "⚠️  端口3000被占用，正在释放..."
    lsof -ti:3000 | xargs kill -9
    sleep 2
fi

# 启动应用服务器
echo "🌐 启动应用服务器..."
echo "📍 端口: 3000"
echo "📍 访问地址: http://localhost:3000"

npm start









