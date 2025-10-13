#!/bin/bash

echo "🔧 修复 MongoDB PATH 问题..."

# 获取当前项目目录
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
echo "📍 项目目录: $PROJECT_DIR"

# 检查 MongoDB 是否存在
MONGODB_DIR="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin"
if [ -f "$MONGODB_DIR/mongod" ]; then
    echo "✅ 找到MongoDB: $MONGODB_DIR/mongod"
    
    # 设置 PATH
    export PATH="$MONGODB_DIR:$PATH"
    echo "✅ PATH已设置: $MONGODB_DIR"
    
    # 验证 MongoDB 是否可用
    if command -v mongod &> /dev/null; then
        echo "✅ MongoDB 现在可用: $(which mongod)"
        echo "✅ 版本信息:"
        mongod --version | head -1
        
        echo ""
        echo "🎉 MongoDB PATH 问题已修复！"
        echo "现在可以运行: ./start_all.sh 或 ./start_simple.sh"
        
    else
        echo "❌ MongoDB 仍然不可用"
    fi
    
else
    echo "❌ MongoDB 未找到在: $MONGODB_DIR"
    echo "请检查 MongoDB 安装位置"
fi

echo ""
echo "💡 提示："
echo "1. 运行: ./start_simple.sh (推荐)"
echo "2. 或运行: ./start_all.sh"
echo "3. 或手动运行: npm start"









