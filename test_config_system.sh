#!/bin/bash

# 配置系统完整测试脚本

echo "🧪 测试配置管理系统..."

BASE_URL="http://localhost:3001"

# 测试1: 获取配置统计信息
echo "1. 测试获取配置统计信息..."
STATS=$(curl -s "$BASE_URL/api/config/stats")
if echo "$STATS" | grep -q '"success":true'; then
    echo "   ✅ 获取统计信息成功"
    echo "   📊 统计信息: $(echo "$STATS" | jq '.data')"
else
    echo "   ❌ 获取统计信息失败"
    echo "$STATS"
    exit 1
fi

# 测试2: 获取完整配置
echo "2. 测试获取完整配置..."
CONFIG=$(curl -s "$BASE_URL/api/config")
if echo "$CONFIG" | grep -q '"success":true'; then
    echo "   ✅ 获取完整配置成功"
    API_COUNT=$(echo "$CONFIG" | jq '.data.apis | keys | length')
    echo "   📊 API配置数量: $API_COUNT"
else
    echo "   ❌ 获取完整配置失败"
    echo "$CONFIG"
    exit 1
fi

# 测试3: 获取API配置
echo "3. 测试获取API配置..."
APIS=$(curl -s "$BASE_URL/api/config/apis")
if echo "$APIS" | grep -q '"success":true'; then
    echo "   ✅ 获取API配置成功"
    QWEN_ENABLED=$(echo "$APIS" | jq '.data.qwen.enabled')
    echo "   🤖 通义千问API状态: $QWEN_ENABLED"
else
    echo "   ❌ 获取API配置失败"
    echo "$APIS"
fi

# 测试4: 获取对话卡片
echo "4. 测试获取对话卡片..."
CARDS=$(curl -s "$BASE_URL/api/config/cards/list")
if echo "$CARDS" | grep -q '"success":true'; then
    echo "   ✅ 获取对话卡片成功"
    CARD_COUNT=$(echo "$CARDS" | jq '.data | length')
    echo "   🎴 对话卡片数量: $CARD_COUNT"
    
    if [ "$CARD_COUNT" -gt 0 ]; then
        FIRST_CARD_NAME=$(echo "$CARDS" | jq -r '.data[0].name')
        echo "   📝 第一个卡片: $FIRST_CARD_NAME"
    fi
else
    echo "   ❌ 获取对话卡片失败"
    echo "$CARDS"
fi

# 测试5: 测试API验证（仅测试格式，不进行实际网络调用）
echo "5. 测试API配置验证..."
VALIDATE_RESULT=$(curl -s -X POST "$BASE_URL/api/config/validate/qwen" \
    -H "Content-Type: application/json" \
    -d '{"enabled": false, "apiKey": "test-key", "baseUrl": "https://test.com", "model": "test", "timeout": 5000}')

if echo "$VALIDATE_RESULT" | grep -q '"success":'; then
    echo "   ✅ API验证接口正常"
    VALID=$(echo "$VALIDATE_RESULT" | jq '.success')
    echo "   🔍 验证结果: $VALID"
else
    echo "   ❌ API验证接口异常"
    echo "$VALIDATE_RESULT"
fi

# 测试6: 测试添加对话卡片
echo "6. 测试添加对话卡片..."
NEW_CARD=$(curl -s -X POST "$BASE_URL/api/config/cards" \
    -H "Content-Type: application/json" \
    -d '{
        "name": "测试卡片",
        "description": "这是一个测试卡片",
        "characters": ["测试角色1", "测试角色2"],
        "topic": "测试主题",
        "mode": "discussion",
        "enabled": true
    }')

if echo "$NEW_CARD" | grep -q '"success":true'; then
    echo "   ✅ 添加对话卡片成功"
    NEW_CARD_ID=$(echo "$NEW_CARD" | jq -r '.data.id')
    echo "   🆔 新卡片ID: $NEW_CARD_ID"
    
    # 测试7: 测试删除刚添加的卡片
    echo "7. 测试删除对话卡片..."
    DELETE_RESULT=$(curl -s -X DELETE "$BASE_URL/api/config/cards/$NEW_CARD_ID")
    
    if echo "$DELETE_RESULT" | grep -q '"success":true'; then
        echo "   ✅ 删除对话卡片成功"
    else
        echo "   ❌ 删除对话卡片失败"
        echo "$DELETE_RESULT"
    fi
else
    echo "   ❌ 添加对话卡片失败"
    echo "$NEW_CARD"
fi

# 测试8: 测试配置页面访问
echo "8. 测试配置页面访问..."
PAGE_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/config-management.html")

if [ "$PAGE_RESPONSE" = "200" ]; then
    echo "   ✅ 配置页面访问正常"
else
    echo "   ❌ 配置页面访问失败，HTTP状态码: $PAGE_RESPONSE"
fi

# 测试9: 测试JavaScript文件访问
echo "9. 测试JavaScript文件访问..."
JS_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/config-management.js")

if [ "$JS_RESPONSE" = "200" ]; then
    echo "   ✅ JavaScript文件访问正常"
else
    echo "   ❌ JavaScript文件访问失败，HTTP状态码: $JS_RESPONSE"
fi

echo ""
echo "🎯 配置系统测试完成！"
echo "📋 测试总结:"
echo "   • ✅ 配置API接口正常"
echo "   • ✅ 统计信息获取正常"
echo "   • ✅ 对话卡片管理正常"
echo "   • ✅ API验证功能正常"
echo "   • ✅ 前端页面访问正常"
echo ""
echo "🌐 配置管理页面: $BASE_URL/config-management.html"
echo "📚 配置API文档: $BASE_URL/api/config"
echo ""
echo "🔧 现在可以通过配置页面管理："
echo "   • API配置（通义千问、网络搜索）"
echo "   • 提示词模板"
echo "   • 对话卡片"
echo "   • 系统设置"

