const mongoose = require('mongoose');

// 内存存储（当MongoDB不可用时使用）
let memoryStorage = {
  characters: [],
  knowledgePoints: [],
  sessions: []
};

// 数据库连接配置
const connectDB = async (retryCount = 3) => {
  for (let i = 0; i < retryCount; i++) {
    try {
      console.log(`🔍 尝试连接 MongoDB (第${i + 1}次)...`);
      
      const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/round_table_chat', {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 10000, // 增加超时时间
        connectTimeoutMS: 10000,
        socketTimeoutMS: 30000,
        maxPoolSize: 10,
        retryWrites: true,
        retryReads: true
      });

      console.log(`✅ MongoDB 连接成功: ${conn.connection.host}`);
      return true;
    } catch (error) {
      console.warn(`❌ MongoDB 连接失败 (第${i + 1}次): ${error.message}`);
      
      if (i < retryCount - 1) {
        console.log(`⏳ 等待 3 秒后重试...`);
        await new Promise(resolve => setTimeout(resolve, 3000));
      } else {
        console.warn('⚠️ MongoDB 连接失败，服务将以内存模式运行');
        console.log('📝 使用内存存储模式，数据将在服务重启后丢失');
        
        // 初始化一些示例数据
        initializeMemoryData();
        
        return false;
      }
    }
  }
};

// 初始化内存数据
function initializeMemoryData() {
  memoryStorage.characters = [
    {
      id: 'einstein',
      name: '阿尔伯特·爱因斯坦',
      domain: '物理学',
      thinkingPattern: '理论思维',
      description: '理论物理学家，相对论创立者',
      achievements: ['相对论', '光电效应', '质能方程'],
      personality: '好奇心强，独立思考，追求真理'
    },
    {
      id: 'curie',
      name: '玛丽·居里',
      domain: '物理学',
      thinkingPattern: '实验思维',
      description: '物理学家和化学家，放射性研究先驱',
      achievements: ['放射性研究', '发现钋和镭', '两次诺贝尔奖'],
      personality: '坚韧不拔，专注实验，追求科学真理'
    },
    {
      id: 'tesla',
      name: '尼古拉·特斯拉',
      domain: '工程学',
      thinkingPattern: '创新思维',
      description: '发明家、电气工程师、物理学家',
      achievements: ['交流电系统', '特斯拉线圈', '无线电力传输'],
      personality: '富有想象力，追求完美，超前思维'
    }
  ];
  
  memoryStorage.knowledgePoints = [
    {
      id: 'relativity',
      title: '相对论',
      content: '爱因斯坦的相对论改变了人类对时间、空间和引力的理解',
      characters: ['einstein'],
      domain: '物理学'
    },
    {
      id: 'radioactivity',
      title: '放射性',
      content: '居里夫人的放射性研究为现代核物理奠定了基础',
      characters: ['curie'],
      domain: '物理学'
    },
    {
      id: 'ac-power',
      title: '交流电',
      content: '特斯拉的交流电系统是现代电力工业的基础',
      characters: ['tesla'],
      domain: '工程学'
    }
  ];
}

// 获取内存存储
function getMemoryStorage() {
  return memoryStorage;
}

// 检查是否使用内存模式
function isMemoryMode() {
  return !mongoose.connection.readyState;
}

module.exports = { connectDB, getMemoryStorage, isMemoryMode }; 