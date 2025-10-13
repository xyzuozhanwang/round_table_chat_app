#!/bin/bash

# 带 MongoDB 检查的应用启动脚本

echo "🚀 启动圆桌聊天应用 (带 MongoDB 检查)"

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

# 1. 停止现有服务
echo "🛑 停止现有服务..."
./stop_all.sh > /dev/null 2>&1

# 2. 启动 MongoDB
echo "📊 启动 MongoDB..."
./mongodb_persistent_start.sh

if [ $? -ne 0 ]; then
    echo "❌ MongoDB 启动失败，应用将使用内存模式"
fi

# 3. 等待 MongoDB 完全启动
echo "⏳ 等待 MongoDB 完全启动..."
sleep 8

# 额外验证 MongoDB 是否真的可用
echo "🔍 验证 MongoDB 连接..."
for i in {1..10}; do
    if nc -z localhost 27017 2>/dev/null; then
        echo "✅ MongoDB 端口验证成功"
        break
    fi
    echo "⏳ 等待 MongoDB 端口... ($i/10)"
    sleep 2
done

# 4. 启动应用服务器
echo "🌐 启动应用服务器..."
export PORT=3001

# 检查端口是否被占用
if lsof -ti:3001 > /dev/null 2>&1; then
    echo "⚠️  端口3001已被占用，正在停止现有服务..."
    lsof -ti:3001 | xargs kill -9
    sleep 2
fi

# 启动应用
echo "📡 启动服务器在端口 $PORT..."
npm start &

# 等待服务器启动
echo "⏳ 等待服务器启动..."
sleep 5

# 检查服务器状态
if lsof -ti:$PORT > /dev/null 2>&1; then
    echo ""
    echo "🎉 启动完成！"
    echo "📊 MongoDB: $(pgrep mongod > /dev/null && echo '✅ 运行中' || echo '❌ 未运行 (使用内存模式)')"
    echo "🌐 应用服务器: ✅ 运行中"
    echo ""
    echo "🔗 访问地址:"
    echo "   主页: http://localhost:$PORT"
    echo "   对话演示: http://localhost:$PORT/dialogue-demo.html"
    echo "   调试页面: http://localhost:$PORT/debug-dialogue.html"
    echo "   配置管理: http://localhost:$PORT/config-management.html"
    echo ""
    echo "📋 服务状态检查:"
    echo "   MongoDB 进程: $(pgrep mongod || echo '无')"
    echo "   应用进程: $(lsof -ti:$PORT)"
    echo ""
    echo "按 Ctrl+C 停止服务"
    
    # 等待用户中断
    wait
else
    echo "❌ 应用服务器启动失败"
    echo "📋 检查日志:"
    echo "   MongoDB日志: tail -f ~/mongodb/log/mongod.log"
    echo "   应用日志: 查看终端输出"
    exit 1
fi
