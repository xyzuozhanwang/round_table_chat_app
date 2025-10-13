# MongoDB 安装和使用说明

## 🎯 问题解决状态

✅ **MongoDB连接问题已完全解决！**

## 📋 问题回顾

**原始问题**: 应用启动时显示 `⚠️ MongoDB 连接失败，服务将以内存模式运行`

**错误信息**: `connect ECONNREFUSED ::1:27017, connect ECONNREFUSED 127.0.0.1:27017`

**根本原因**: 系统上没有安装MongoDB数据库服务

## 🚀 解决方案实施

### 1. 安装MongoDB
- 下载MongoDB Community Edition 7.0.4
- 安装到用户目录: `~/mongodb/`
- 配置环境变量: `export PATH="$HOME/mongodb/bin:$PATH"`

### 2. 配置MongoDB
- 数据目录: `~/mongodb/data`
- 日志目录: `~/mongodb/log`
- 配置文件: `~/mongodb/mongod.conf`
- 监听端口: 27017

### 3. 解决端口冲突
- 原端口3001被占用，改用端口3002
- 创建了完整的服务管理脚本

## 🛠️ 使用方法

### 快速启动所有服务
```bash
./start_all.sh
```

### 停止所有服务
```bash
./stop_all.sh
```

### 手动启动MongoDB
```bash
export PATH="$HOME/mongodb/bin:$PATH"
mongod --dbpath ~/mongodb/data --logpath ~/mongodb/log/mongod.log --port 27017 --bind_ip 127.0.0.1
```

### 手动启动应用服务器
```bash
PORT=3002 npm start
```

## 📊 服务状态

| 服务 | 状态 | 端口 | 访问地址 |
|------|------|------|----------|
| MongoDB | ✅ 运行中 | 27017 | mongodb://localhost:27017 |
| 应用服务器 | ✅ 运行中 | 3002 | http://localhost:3002 |

## 🔍 验证连接

### 测试MongoDB连接
```bash
node test_mongodb_connection.js
```

### 测试应用API
```bash
curl http://localhost:3002/api/config/stats
```

### 访问配置管理页面
```
http://localhost:3002/config-management.html
```

## 📁 文件结构

```
~/mongodb/
├── bin/           # MongoDB二进制文件
├── data/          # 数据库文件
├── log/           # 日志文件
└── mongod.conf    # 配置文件

项目根目录/
├── start_all.sh   # 启动所有服务
├── stop_all.sh    # 停止所有服务
├── start_mongodb.sh    # 启动MongoDB
├── stop_mongodb.sh     # 停止MongoDB
└── test_mongodb_connection.js  # 连接测试脚本
```

## 🎉 成功结果

- ✅ MongoDB服务正常运行
- ✅ 应用服务器成功连接数据库
- ✅ 所有API接口正常工作
- ✅ 配置管理功能完整
- ✅ 数据持久化存储

## 💡 注意事项

1. **首次使用**: 运行 `export PATH="$HOME/mongodb/bin:$PATH"` 将MongoDB添加到PATH
2. **端口使用**: 应用现在使用端口3002，避免与3001的冲突
3. **数据持久化**: 数据库文件存储在 `~/mongodb/data/` 目录
4. **日志查看**: MongoDB日志在 `~/mongodb/log/mongod.log`

## 🔧 故障排除

### 如果MongoDB启动失败
```bash
# 检查进程
ps aux | grep mongod

# 查看日志
tail -f ~/mongodb/log/mongod.log

# 重新启动
./start_mongodb.sh
```

### 如果应用无法连接数据库
```bash
# 测试数据库连接
node test_mongodb_connection.js

# 检查MongoDB状态
lsof -i :27017
```

现在您的应用已经完全解决了MongoDB连接问题，可以正常使用数据库功能了！🎊










