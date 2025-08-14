const Character = require('../models/Character');
const KnowledgePoint = require('../models/KnowledgePoint');

// 初始知识点数据
const initialKnowledgePoints = [
  {
    title: "相对论",
    content: "爱因斯坦的相对论包括狭义相对论和广义相对论，改变了人类对时间、空间和引力的理解。狭义相对论处理匀速运动，广义相对论处理引力。",
    summary: "爱因斯坦的革命性时空理论",
    category: "物理",
    subCategory: "理论物理",
    tags: ["相对论", "爱因斯坦", "时空", "引力"],
    source: "《论动体的电动力学》",
    sourceYear: 1905,
    sourceAuthor: "爱因斯坦",
    sourceType: "论文",
    level: "专业",
    difficulty: 9,
    applications: ["GPS导航", "核能", "宇宙学"],
    examples: ["时间膨胀", "长度收缩", "质能方程"],
    historicalContext: "20世纪初物理学革命的核心理论",
    significance: "彻底改变了人类对宇宙的认知",
    modernDevelopment: "在GPS、粒子加速器等领域有重要应用"
  },
  {
    title: "量子力学",
    content: "量子力学是描述微观世界的基本理论，包括波粒二象性、不确定性原理、量子纠缠等概念。",
    summary: "微观世界的物理理论",
    category: "物理",
    subCategory: "量子物理",
    tags: ["量子力学", "波粒二象性", "不确定性"],
    source: "《量子力学原理》",
    sourceYear: 1925,
    sourceAuthor: "海森堡",
    sourceType: "论文",
    level: "专业",
    difficulty: 8,
    applications: ["激光", "半导体", "量子计算"],
    examples: ["双缝实验", "薛定谔猫", "量子纠缠"],
    historicalContext: "20世纪物理学革命的另一支柱",
    significance: "开启了量子技术时代",
    modernDevelopment: "量子计算、量子通信等前沿技术"
  },
  {
    title: "文艺复兴艺术",
    content: "文艺复兴时期的艺术以人文主义为核心，强调透视法、解剖学和古典美学，代表人物包括达芬奇、米开朗基罗等。",
    summary: "欧洲艺术史上的重要时期",
    category: "艺术",
    subCategory: "绘画",
    tags: ["文艺复兴", "艺术", "人文主义", "透视法"],
    source: "《绘画论》",
    sourceYear: 1490,
    sourceAuthor: "达芬奇",
    sourceType: "著作",
    level: "进阶",
    difficulty: 6,
    applications: ["现代绘画", "建筑设计", "艺术教育"],
    examples: ["蒙娜丽莎", "最后的晚餐", "西斯廷教堂"],
    historicalContext: "欧洲从中世纪向现代过渡的重要时期",
    significance: "奠定了现代艺术的基础",
    modernDevelopment: "对现代艺术教育仍有重要影响"
  },
  {
    title: "量子不确定性原理",
    content: "海森堡不确定性原理指出，我们无法同时精确测量粒子的位置和动量。这不是测量技术的限制，而是自然的基本规律。",
    summary: "量子世界的基本不确定性",
    category: "物理",
    subCategory: "量子物理",
    tags: ["不确定性原理", "海森堡", "量子力学"],
    source: "《量子理论的物理原理》",
    sourceYear: 1927,
    sourceAuthor: "海森堡",
    sourceType: "论文",
    level: "专业",
    difficulty: 8,
    applications: ["量子计算", "量子通信", "精密测量"],
    examples: ["电子轨道", "光子测量", "量子隧道效应"],
    historicalContext: "量子力学发展的关键突破",
    significance: "揭示了微观世界的概率本质",
    modernDevelopment: "在量子技术中有重要应用"
  },
  {
    title: "电动汽车技术",
    content: "电动汽车通过电池驱动电机，实现零排放的清洁交通。核心技术包括电池技术、电机控制、充电基础设施等。",
    summary: "清洁能源交通技术",
    category: "技术",
    subCategory: "交通技术",
    tags: ["电动汽车", "电池技术", "清洁能源"],
    source: "特斯拉技术白皮书",
    sourceYear: 2008,
    sourceAuthor: "特斯拉公司",
    sourceType: "技术文档",
    level: "进阶",
    difficulty: 6,
    applications: ["个人交通", "公共交通", "物流运输"],
    examples: ["特斯拉Model系列", "比亚迪", "蔚来"],
    historicalContext: "应对气候变化和能源危机的重要技术",
    significance: "推动交通行业向清洁能源转型",
    modernDevelopment: "电池技术持续改进，充电网络快速扩张"
  },
  {
    title: "太空探索技术",
    content: "现代太空探索技术包括可重复使用火箭、载人飞船、卫星网络等，大幅降低了太空任务的成本。",
    summary: "现代太空技术发展",
    category: "技术",
    subCategory: "航天技术",
    tags: ["太空探索", "火箭技术", "卫星"],
    source: "SpaceX技术发展报告",
    sourceYear: 2012,
    sourceAuthor: "SpaceX公司",
    sourceType: "技术报告",
    level: "进阶",
    difficulty: 7,
    applications: ["卫星通信", "太空旅游", "火星探索"],
    examples: ["猎鹰9号火箭", "龙飞船", "星链卫星"],
    historicalContext: "太空商业化的重要里程碑",
    significance: "开启了太空探索的新时代",
    modernDevelopment: "可重复使用技术成熟，成本大幅降低"
  }
];

// 初始历史人物数据
const initialCharacters = [
  {
    name: "爱因斯坦",
    englishName: "Albert Einstein",
    avatar: "/avatars/einstein.jpg",
    era: "现代",
    nationality: "德国/美国",
    profession: "理论物理学家",
    birthYear: 1879,
    deathYear: 1955,
    biography: "阿尔伯特·爱因斯坦是20世纪最伟大的物理学家之一，创立了相对论，为现代物理学奠定了基础。",
    achievements: [
      "创立相对论",
      "发现光电效应",
      "提出质能方程E=mc²",
      "获得1921年诺贝尔物理学奖"
    ],
    famousWorks: [
      "《论动体的电动力学》",
      "《广义相对论基础》",
      "《相对论的意义》"
    ],
    thinkingPatterns: [
      {
        name: "直觉演绎法",
        description: "通过直觉洞察物理本质，然后通过数学演绎验证",
        characteristics: ["直觉思维", "数学严谨", "物理直觉"],
        examples: ["通过思想实验发现相对论", "直觉判断量子力学的完备性"]
      }
    ],
    personality: "独立思考、追求真理、富有想象力",
    communicationStyle: "深入浅出、善于比喻、逻辑严密",
    expertise: ["理论物理", "相对论", "量子力学", "宇宙学"],
    languageStyle: "清晰简洁，善用比喻和思想实验",
    typicalTopics: [
      "时空的本质",
      "宇宙的起源",
      "物理学的统一理论",
      "科学与哲学的关系"
    ],
    debateStyle: "理性分析，重视实验证据，反对教条主义",
    accuracy: 0.98,
    popularity: 0.95
  },
  {
    name: "玻尔",
    englishName: "Niels Bohr",
    avatar: "/avatars/bohr.jpg",
    era: "现代",
    nationality: "丹麦",
    profession: "理论物理学家",
    birthYear: 1885,
    deathYear: 1962,
    biography: "尼尔斯·玻尔是量子力学的奠基人之一，提出了原子结构的玻尔模型，对量子理论的发展做出了重要贡献。",
    achievements: [
      "提出原子结构的玻尔模型",
      "发展量子力学的哥本哈根诠释",
      "获得1922年诺贝尔物理学奖",
      "建立哥本哈根学派"
    ],
    famousWorks: [
      "《原子结构和光谱理论》",
      "《原子物理学和人类知识》",
      "《量子力学的哲学问题》"
    ],
    thinkingPatterns: [
      {
        name: "互补性思维",
        description: "认为对立的概念可以互补存在，如波粒二象性",
        characteristics: ["辩证思维", "哲学思辨", "包容性"],
        examples: ["波粒二象性的互补性诠释", "量子力学的哥本哈根诠释"]
      }
    ],
    personality: "深思熟虑、哲学思辨、包容开放",
    communicationStyle: "温和理性、善于倾听、重视对话",
    expertise: ["量子力学", "原子物理", "哲学", "核物理"],
    languageStyle: "哲学思辨，重视概念的对立统一",
    typicalTopics: [
      "量子力学的哲学问题",
      "波粒二象性",
      "互补性原理",
      "科学与哲学的关系"
    ],
    debateStyle: "温和理性，重视不同观点的互补性",
    accuracy: 0.96,
    popularity: 0.85
  },
  {
    name: "达芬奇",
    englishName: "Leonardo da Vinci",
    avatar: "/avatars/davinci.jpg",
    era: "文艺复兴",
    nationality: "意大利",
    profession: "艺术家、科学家、发明家",
    birthYear: 1452,
    deathYear: 1519,
    biography: "列奥纳多·达·芬奇是文艺复兴时期的全才，在艺术、科学、工程等多个领域都有杰出贡献。",
    achievements: [
      "创作《蒙娜丽莎》",
      "发明飞行器设计",
      "研究人体解剖学",
      "设计城市规划"
    ],
    famousWorks: [
      "《蒙娜丽莎》",
      "《最后的晚餐》",
      "《维特鲁威人》",
      "《绘画论》"
    ],
    thinkingPatterns: [
      {
        name: "观察实证法",
        description: "通过细致观察和实验验证来理解自然规律",
        characteristics: ["观察敏锐", "实验精神", "跨学科思维"],
        examples: ["通过解剖研究人体结构", "观察鸟类飞行设计飞行器"]
      }
    ],
    personality: "好奇心强、观察敏锐、追求完美",
    communicationStyle: "图文并茂、详细描述、注重细节",
    expertise: ["绘画", "解剖学", "工程学", "建筑学"],
    languageStyle: "详细描述，善用素描和图表",
    typicalTopics: [
      "艺术与科学的关系",
      "人体结构与功能",
      "自然界的规律",
      "创新与发明"
    ],
    debateStyle: "以事实为依据，重视观察和实验",
    accuracy: 0.96,
    popularity: 0.90
  },
  {
    name: "居里夫人",
    englishName: "Marie Curie",
    avatar: "/avatars/curie.jpg",
    era: "现代",
    nationality: "波兰/法国",
    profession: "物理学家、化学家",
    birthYear: 1867,
    deathYear: 1934,
    biography: "玛丽·居里是第一位获得诺贝尔奖的女性，发现了镭和钋元素，开创了放射性研究。",
    achievements: [
      "发现镭和钋元素",
      "开创放射性研究",
      "两次获得诺贝尔奖",
      "建立放射性测量方法"
    ],
    famousWorks: [
      "《放射性研究》",
      "《放射性元素的性质》"
    ],
    thinkingPatterns: [
      {
        name: "实证归纳法",
        description: "通过大量实验数据归纳总结科学规律",
        characteristics: ["实验严谨", "数据精确", "坚持不懈"],
        examples: ["通过数万次实验发现镭", "精确测量放射性强度"]
      }
    ],
    personality: "坚韧不拔、严谨认真、追求真理",
    communicationStyle: "数据准确、逻辑清晰、实事求是",
    expertise: ["放射性", "化学", "物理学", "医学应用"],
    languageStyle: "严谨准确，重视数据和实验",
    typicalTopics: [
      "放射性现象",
      "元素发现",
      "科学研究的艰辛",
      "女性在科学中的地位"
    ],
    debateStyle: "以实验数据说话，反对主观臆断",
    accuracy: 0.97,
    popularity: 0.88
  },
  {
    name: "埃隆马斯克",
    englishName: "Elon Musk",
    avatar: "/avatars/musk.jpg",
    era: "现代",
    nationality: "南非/美国",
    profession: "企业家、工程师、发明家",
    birthYear: 1971,
    deathYear: null,
    biography: "埃隆·马斯克是特斯拉、SpaceX、Neuralink等公司的创始人，致力于电动汽车、太空探索、人工智能等前沿技术。",
    achievements: [
      "创立特斯拉电动汽车公司",
      "创立SpaceX太空探索公司",
      "开发可重复使用火箭技术",
      "推动电动汽车普及",
      "投资人工智能和脑机接口技术"
    ],
    famousWorks: [
      "特斯拉Model S/X/3/Y",
      "猎鹰9号火箭",
      "龙飞船",
      "星链卫星网络"
    ],
    thinkingPatterns: [
      {
        name: "第一性原理思维",
        description: "从最基本的物理定律和逻辑出发，重新思考问题本质",
        characteristics: ["逆向思维", "系统分析", "创新突破"],
        examples: ["重新设计火箭降低成本", "从零开始设计电动汽车"]
      }
    ],
    personality: "雄心勃勃、创新激进、追求极致",
    communicationStyle: "直接坦率、数据驱动、愿景宏大",
    expertise: ["电动汽车", "太空技术", "人工智能", "可再生能源", "工程学"],
    languageStyle: "直接简洁，善用数据和愿景描述",
    typicalTopics: [
      "可持续能源的未来",
      "太空探索和火星殖民",
      "人工智能的发展",
      "技术创新与商业化",
      "人类文明的未来"
    ],
    debateStyle: "以数据和逻辑为基础，追求最优解决方案",
    accuracy: 0.95,
    popularity: 0.92
  }
];

// 初始化数据函数
async function initializeData() {
  try {
    console.log('开始初始化知识库数据...');
    
    // 清空现有数据
    await Character.deleteMany({});
    await KnowledgePoint.deleteMany({});
    
    // 创建知识点
    const createdPoints = [];
    for (const pointData of initialKnowledgePoints) {
      const point = new KnowledgePoint(pointData);
      const savedPoint = await point.save();
      createdPoints.push(savedPoint);
      console.log(`创建知识点: ${savedPoint.title}`);
    }
    
    // 建立知识点关联
    if (createdPoints.length >= 2) {
      // 相对论和量子力学相关
      await KnowledgePoint.findByIdAndUpdate(
        createdPoints[0]._id,
        { relatedPoints: [createdPoints[1]._id, createdPoints[3]._id] }
      );
      await KnowledgePoint.findByIdAndUpdate(
        createdPoints[1]._id,
        { relatedPoints: [createdPoints[0]._id, createdPoints[3]._id] }
      );
      await KnowledgePoint.findByIdAndUpdate(
        createdPoints[3]._id,
        { relatedPoints: [createdPoints[0]._id, createdPoints[1]._id] }
      );
    }
    
    // 创建历史人物并关联知识点
    for (const characterData of initialCharacters) {
      const character = new Character(characterData);
      
      // 根据专业领域关联知识点
      if (characterData.expertise.includes('物理')) {
        character.knowledgePoints = createdPoints.slice(0, 2).map(p => p._id);
        if (characterData.name === '玻尔') {
          character.knowledgePoints.push(createdPoints[3]._id); // 量子不确定性原理
        }
      } else if (characterData.expertise.includes('艺术')) {
        character.knowledgePoints = [createdPoints[2]._id];
      } else if (characterData.name === '埃隆马斯克') {
        // 马斯克关联电动汽车和太空探索技术
        character.knowledgePoints = [createdPoints[4]._id, createdPoints[5]._id]; // 电动汽车技术、太空探索技术
      }
      
      const savedCharacter = await character.save();
      console.log(`创建历史人物: ${savedCharacter.name}`);
    }
    
    console.log('知识库数据初始化完成！');
    return true;
  } catch (error) {
    console.error('初始化数据失败:', error);
    throw error;
  }
}

module.exports = { initializeData, initialCharacters, initialKnowledgePoints }; 