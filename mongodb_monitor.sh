#!/bin/bash

# MongoDB 监控和自动重启脚本

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin:$PATH"

echo "🔍 MongoDB 监控器启动..."

while true; do
    # 检查 MongoDB 是否在运行
    if ! pgrep mongod > /dev/null; then
        echo "⚠️  $(date): MongoDB 进程不存在，正在重启..."
        
        # 清理可能存在的锁文件
        rm -f ~/mongodb/data/mongod.lock
        rm -f ~/mongodb/mongod.pid
        
        # 重启 MongoDB
        ./mongodb_persistent_start.sh
        
        if pgrep mongod > /dev/null; then
            echo "✅ $(date): MongoDB 重启成功"
        else
            echo "❌ $(date): MongoDB 重启失败"
        fi
    else
        # 检查端口是否响应
        if ! nc -z localhost 27017 2>/dev/null; then
            echo "⚠️  $(date): MongoDB 端口无响应，正在重启..."
            
            # 强制停止
            pkill -f mongod
            sleep 2
            
            # 重启
            ./mongodb_persistent_start.sh
        fi
    fi
    
    # 每30秒检查一次
    sleep 30
done









