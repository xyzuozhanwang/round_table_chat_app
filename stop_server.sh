#!/bin/bash

# 圆桌聊天应用停止脚本

echo "🛑 停止圆桌聊天应用..."

# 检查端口3001是否被占用
if lsof -ti:3001 > /dev/null 2>&1; then
    echo "📡 正在停止端口3001上的服务..."
    lsof -ti:3001 | xargs kill -9
    echo "✅ 服务已停止"
else
    echo "ℹ️  端口3001上没有运行的服务"
fi

# 检查端口3000是否被占用（以防万一）
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "📡 正在停止端口3000上的服务..."
    lsof -ti:3000 | xargs kill -9
    echo "✅ 端口3000上的服务已停止"
fi

echo "🎯 所有相关服务已停止"

