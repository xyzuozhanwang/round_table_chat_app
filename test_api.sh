#!/bin/bash

# API测试脚本

echo "🧪 测试圆桌聊天应用API..."

BASE_URL="http://localhost:3001"

# 测试服务器是否运行
echo "1. 测试服务器连接..."
if curl -s "$BASE_URL/" > /dev/null; then
    echo "✅ 服务器连接正常"
else
    echo "❌ 服务器连接失败"
    exit 1
fi

# 测试知识库API
echo "2. 测试知识库API..."

echo "   - 获取统计信息..."
if curl -s "$BASE_URL/api/knowledge-base/statistics" | grep -q '"success":true'; then
    echo "   ✅ 统计信息API正常"
else
    echo "   ❌ 统计信息API失败"
fi

echo "   - 获取历史人物..."
if curl -s "$BASE_URL/api/knowledge-base/characters" | grep -q '"success":true'; then
    echo "   ✅ 历史人物API正常"
else
    echo "   ❌ 历史人物API失败"
fi

echo "   - 搜索知识点..."
if curl -s "$BASE_URL/api/knowledge-base/knowledge-points?search=相对论" | grep -q '"success":true'; then
    echo "   ✅ 搜索API正常"
else
    echo "   ❌ 搜索API失败"
fi

# 测试前端页面
echo "3. 测试前端页面..."

echo "   - 主页面..."
if curl -s "$BASE_URL/" | grep -q "圆桌聊天"; then
    echo "   ✅ 主页面正常"
else
    echo "   ❌ 主页面异常"
fi

echo "   - 对话演示页面..."
if curl -s "$BASE_URL/dialogue-demo.html" | grep -q "对话引擎演示"; then
    echo "   ✅ 对话演示页面正常"
else
    echo "   ❌ 对话演示页面异常"
fi

echo "   - 知识库演示页面..."
if curl -s "$BASE_URL/knowledge-base-demo.html" | grep -q "知识库系统演示"; then
    echo "   ✅ 知识库演示页面正常"
else
    echo "   ❌ 知识库演示页面异常"
fi

echo ""
echo "🎯 API测试完成！"
echo "🌐 访问地址: $BASE_URL"
echo "📚 知识库演示: $BASE_URL/knowledge-base-demo.html"
echo "💬 对话引擎演示: $BASE_URL/dialogue-demo.html"
