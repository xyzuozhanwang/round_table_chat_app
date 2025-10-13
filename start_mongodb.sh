#!/bin/bash

# MongoDB启动脚本

# 添加MongoDB到PATH
export PATH="$HOME/mongodb/bin:$PATH"

# 检查MongoDB是否已在运行
if pgrep mongod > /dev/null; then
    echo "✅ MongoDB 已在运行"
    exit 0
fi

# 检查mongod是否可用
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB未安装或不在PATH中"
    echo "请确保MongoDB已正确安装到 ~/mongodb/bin/"
    exit 1
fi

# 创建必要的目录
mkdir -p ~/mongodb/data
mkdir -p ~/mongodb/log

echo "🚀 启动MongoDB服务..."

# 启动MongoDB
mongod --config ~/mongodb/conf/mongod.conf &

# 等待服务启动
sleep 3

# 检查服务是否启动成功
if pgrep mongod > /dev/null; then
    echo "✅ MongoDB 启动成功!"
    echo "📍 数据目录: ~/mongodb/data"
    echo "📍 日志文件: ~/mongodb/log/mongod.log"
    echo "📍 连接地址: mongodb://localhost:27017"
else
    echo "❌ MongoDB 启动失败"
    echo "请检查日志文件: ~/mongodb/log/mongod.log"
    exit 1
fi

