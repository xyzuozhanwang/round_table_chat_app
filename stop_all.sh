#!/bin/bash

echo "🛑 停止圆桌聊天应用环境..."

# 停止应用服务器
echo "🌐 停止应用服务器..."
pkill -f "node index.js"
pkill -f "npm start"
echo "✅ 应用服务器已停止"

# 停止MongoDB
echo "📊 停止MongoDB服务..."
MONGOD_PID=$(pgrep mongod)

if [ -z "$MONGOD_PID" ]; then
    echo "ℹ️ MongoDB未运行"
else
    echo "发送SIGTERM信号到MongoDB进程 $MONGOD_PID"
    kill -TERM $MONGOD_PID
    
    # 等待进程结束
    for i in {1..10}; do
        if ! pgrep mongod > /dev/null; then
            echo "✅ MongoDB已成功停止"
            break
        fi
        echo "等待MongoDB停止... ($i/10)"
        sleep 1
    done
    
    # 如果还没停止，强制终止
    if pgrep mongod > /dev/null; then
        echo "⚠️ 强制终止MongoDB进程"
        kill -KILL $MONGOD_PID
        sleep 1
        
        if ! pgrep mongod > /dev/null; then
            echo "✅ MongoDB已强制停止"
        else
            echo "❌ 无法停止MongoDB"
        fi
    fi
fi

echo ""
echo "🎉 所有服务已停止!"
echo "🚀 重新启动: ./start_all.sh"










