#!/bin/bash

echo "🚀 启动圆桌聊天应用完整环境..."

# 设置项目目录中的 MongoDB 到 PATH
PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin:$PATH"

# 检查MongoDB是否可用
if ! command -v mongod &> /dev/null; then
    echo "❌ MongoDB未安装或不在PATH中"
    echo "当前PATH: $PATH"
    echo "尝试查找MongoDB..."
    
    # 尝试直接使用项目目录中的 MongoDB
    if [ -f "$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin/mongod" ]; then
        echo "✅ 找到项目目录中的MongoDB"
        export PATH="$PROJECT_DIR/mongodb-macos-x86_64-7.0.4/bin:$PATH"
    else
        echo "❌ 项目目录中也没有找到MongoDB"
        echo "请检查MongoDB安装位置"
        exit 1
    fi
fi

echo "✅ MongoDB路径已设置: $(which mongod)"

# 启动MongoDB
echo "📊 启动MongoDB服务..."
if pgrep mongod > /dev/null; then
    echo "✅ MongoDB已在运行"
else
    # 创建必要的目录
    mkdir -p ~/mongodb/data
    mkdir -p ~/mongodb/log
    
    # 使用持久化启动脚本启动MongoDB
./mongodb_persistent_start.sh
    
    # 等待MongoDB启动
    sleep 3
    
    if pgrep mongod > /dev/null; then
        echo "✅ MongoDB启动成功"
    else
        echo "❌ MongoDB启动失败"
        exit 1
    fi
fi

# 等待MongoDB完全启动
echo "⏳ 等待MongoDB完全启动..."
sleep 2

# 测试MongoDB连接
echo "🔍 测试MongoDB连接..."
if node test_mongodb_connection.js > /dev/null 2>&1; then
    echo "✅ MongoDB连接测试成功"
else
    echo "❌ MongoDB连接测试失败"
    exit 1
fi

# 启动应用服务器
echo "🌐 启动应用服务器..."
echo "📍 使用端口: 3000"
echo "📍 配置管理页面: http://localhost:3000/config-management.html"
echo "📍 API文档: http://localhost:3000/api/config/stats"

# 启动服务器
npm start &

echo ""
echo "🎉 所有服务启动完成!"
echo "📱 访问地址: http://localhost:3000"
echo "🛑 停止服务: ./stop_all.sh"
echo ""
echo "📊 服务状态:"
echo "   MongoDB: ✅ 运行中 (端口: 27017)"
echo "   应用服务器: ✅ 运行中 (端口: 3000)"

