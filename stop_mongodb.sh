#!/bin/bash

# MongoDB停止脚本

echo "🛑 停止MongoDB服务..."

# 查找MongoDB进程
MONGOD_PID=$(pgrep mongod)

if [ -z "$MONGOD_PID" ]; then
    echo "ℹ️ MongoDB未运行"
    exit 0
fi

# 优雅停止MongoDB
echo "发送SIGTERM信号到进程 $MONGOD_PID"
kill -TERM $MONGOD_PID

# 等待进程结束
for i in {1..10}; do
    if ! pgrep mongod > /dev/null; then
        echo "✅ MongoDB 已成功停止"
        exit 0
    fi
    echo "等待MongoDB停止... ($i/10)"
    sleep 1
done

# 如果还没停止，强制终止
echo "⚠️ 强制终止MongoDB进程"
kill -KILL $MONGOD_PID
sleep 1

if ! pgrep mongod > /dev/null; then
    echo "✅ MongoDB 已强制停止"
else
    echo "❌ 无法停止MongoDB"
    exit 1
fi










