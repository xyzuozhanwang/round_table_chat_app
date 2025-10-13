#!/bin/bash

# 圆桌聊天应用启动脚本

echo "🚀 启动圆桌聊天应用..."

# 检查端口3001是否被占用
if lsof -ti:3001 > /dev/null 2>&1; then
    echo "⚠️  端口3001已被占用，正在停止现有服务..."
    lsof -ti:3001 | xargs kill -9
    sleep 2
fi

# 设置环境变量
export PORT=3001

# 启动服务器
echo "📡 启动服务器在端口 $PORT..."
npm start &

# 等待服务器启动
sleep 5

# 检查服务器状态
if lsof -ti:$PORT > /dev/null 2>&1; then
    echo "✅ 服务器启动成功！"
    echo "🌐 访问地址: http://localhost:$PORT"
    echo "📚 知识库API: http://localhost:$PORT/api/knowledge-base"
    echo "💬 对话引擎: http://localhost:$PORT/dialogue-demo.html"
    echo "🔍 知识库演示: http://localhost:$PORT/knowledge-base-demo.html"
    echo ""
    echo "按 Ctrl+C 停止服务器"
    
    # 等待用户中断
    wait
else
    echo "❌ 服务器启动失败"
    exit 1
fi

