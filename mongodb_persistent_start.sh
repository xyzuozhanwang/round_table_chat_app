#!/bin/bash

# MongoDB 持久化启动脚本 - 彻底解决连接问题

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin:$PATH"

echo "🔧 MongoDB 持久化启动脚本"
echo "📍 项目目录: $PROJECT_DIR"

# 创建必要的目录
mkdir -p ~/mongodb/data
mkdir -p ~/mongodb/log
mkdir -p ~/mongodb/conf

# 检查 MongoDB 是否已在运行
if pgrep mongod > /dev/null; then
    echo "✅ MongoDB 已在运行"
    MONGOD_PID=$(pgrep mongod)
    echo "📍 进程ID: $MONGOD_PID"
    lsof -i:27017
    exit 0
fi

echo "🚀 启动 MongoDB..."

# 使用完整路径启动 MongoDB
$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin/mongod \
    --dbpath ~/mongodb/data \
    --logpath ~/mongodb/log/mongod.log \
    --port 27017 \
    --bind_ip 127.0.0.1 \
    --fork \
    --logappend

# 等待启动
sleep 5

# 验证启动并等待端口可用
echo "⏳ 等待 MongoDB 端口准备就绪..."
for i in {1..30}; do
    if nc -z localhost 27017 2>/dev/null; then
        echo "✅ MongoDB 端口 27017 已准备就绪"
        break
    fi
    echo "⏳ 等待中... ($i/30)"
    sleep 1
done

# 验证启动
if pgrep mongod > /dev/null && nc -z localhost 27017 2>/dev/null; then
    echo "✅ MongoDB 启动成功!"
    MONGOD_PID=$(pgrep mongod)
    echo "📍 进程ID: $MONGOD_PID"
    echo "📍 数据目录: ~/mongodb/data"
    echo "📍 日志文件: ~/mongodb/log/mongod.log"
    echo "📍 PID文件: ~/mongodb/mongod.pid"
    echo "📍 连接地址: mongodb://localhost:27017"
    
    # 测试连接
    echo "🔍 测试连接..."
    if node $PROJECT_DIR/test_mongodb_connection.js > /dev/null 2>&1; then
        echo "✅ MongoDB 连接测试成功"
    else
        echo "❌ MongoDB 连接测试失败"
    fi
else
    echo "❌ MongoDB 启动失败"
    echo "📋 日志内容:"
    tail -10 ~/mongodb/log/mongod.log
    exit 1
fi
