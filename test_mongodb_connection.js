const mongoose = require('mongoose');

async function testMongoDBConnection() {
    try {
        console.log('🔍 测试MongoDB连接...');
        
        // 连接到MongoDB
        const conn = await mongoose.connect('mongodb://localhost:27017/round_table_chat', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 5000,
        });
        
        console.log('✅ MongoDB连接成功!');
        console.log(`📍 主机: ${conn.connection.host}`);
        console.log(`📍 数据库: ${conn.connection.name}`);
        console.log(`📍 端口: ${conn.connection.port}`);
        
        // 测试数据库操作
        const collections = await conn.connection.db.listCollections().toArray();
        console.log(`📚 数据库中的集合: ${collections.length} 个`);
        
        // 关闭连接
        await mongoose.connection.close();
        console.log('🔒 连接已关闭');
        
        process.exit(0);
    } catch (error) {
        console.error('❌ MongoDB连接失败:', error.message);
        process.exit(1);
    }
}

testMongoDBConnection();










