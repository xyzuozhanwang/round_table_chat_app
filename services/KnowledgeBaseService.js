const Character = require('../models/Character');
const KnowledgePoint = require('../models/KnowledgePoint');

class KnowledgeBaseService {
  
  // 获取所有活跃的历史人物
  async getAllCharacters() {
    try {
      return await Character.find({ isActive: true })
        .populate('knowledgePoints')
        .sort({ popularity: -1 });
    } catch (error) {
      throw new Error(`获取历史人物失败: ${error.message}`);
    }
  }

  // 根据领域获取历史人物
  async getCharactersByDomain(domain) {
    try {
      return await Character.find({ 
        isActive: true,
        expertise: { $in: [domain] }
      }).populate('knowledgePoints');
    } catch (error) {
      throw new Error(`根据领域获取历史人物失败: ${error.message}`);
    }
  }

  // 获取单个历史人物详情
  async getCharacterById(characterId) {
    try {
      return await Character.findById(characterId)
        .populate('knowledgePoints')
        .populate('knowledgePoints.prerequisites')
        .populate('knowledgePoints.relatedPoints');
    } catch (error) {
      throw new Error(`获取历史人物详情失败: ${error.message}`);
    }
  }

  // 根据思维模式匹配历史人物
  async getCharactersByThinkingPattern(pattern) {
    try {
      return await Character.find({
        isActive: true,
        'thinkingPatterns.name': { $regex: pattern, $options: 'i' }
      }).populate('knowledgePoints');
    } catch (error) {
      throw new Error(`根据思维模式匹配失败: ${error.message}`);
    }
  }

  // 获取知识点
  async getKnowledgePointById(pointId) {
    try {
      return await KnowledgePoint.findById(pointId)
        .populate('prerequisites')
        .populate('relatedPoints')
        .populate('derivedPoints');
    } catch (error) {
      throw new Error(`获取知识点失败: ${error.message}`);
    }
  }

  // 根据分类获取知识点
  async getKnowledgePointsByCategory(category) {
    try {
      return await KnowledgePoint.find({ 
        category: category,
        isActive: true 
      }).populate('relatedPoints');
    } catch (error) {
      throw new Error(`根据分类获取知识点失败: ${error.message}`);
    }
  }

  // 搜索知识点
  async searchKnowledgePoints(query) {
    try {
      return await KnowledgePoint.find({
        $or: [
          { title: { $regex: query, $options: 'i' } },
          { content: { $regex: query, $options: 'i' } },
          { tags: { $in: [new RegExp(query, 'i')] } }
        ],
        isActive: true
      }).populate('relatedPoints');
    } catch (error) {
      throw new Error(`搜索知识点失败: ${error.message}`);
    }
  }

  // 获取知识点关联网络
  async getKnowledgeNetwork(pointId, depth = 2) {
    try {
      const network = new Set();
      const queue = [{ id: pointId, level: 0 }];
      
      while (queue.length > 0) {
        const current = queue.shift();
        if (current.level > depth) continue;
        
        const point = await KnowledgePoint.findById(current.id)
          .populate('relatedPoints')
          .populate('prerequisites')
          .populate('derivedPoints');
        
        if (!point) continue;
        
        network.add(point._id.toString());
        
        // 添加关联节点到队列
        const relatedIds = [
          ...point.relatedPoints.map(p => p._id),
          ...point.prerequisites.map(p => p._id),
          ...point.derivedPoints.map(p => p._id)
        ];
        
        for (const id of relatedIds) {
          if (!network.has(id.toString())) {
            queue.push({ id, level: current.level + 1 });
          }
        }
      }
      
      return Array.from(network);
    } catch (error) {
      throw new Error(`获取知识点网络失败: ${error.message}`);
    }
  }

  // 创建历史人物
  async createCharacter(characterData) {
    try {
      const character = new Character(characterData);
      return await character.save();
    } catch (error) {
      throw new Error(`创建历史人物失败: ${error.message}`);
    }
  }

  // 创建知识点
  async createKnowledgePoint(pointData) {
    try {
      const point = new KnowledgePoint(pointData);
      return await point.save();
    } catch (error) {
      throw new Error(`创建知识点失败: ${error.message}`);
    }
  }

  // 更新历史人物
  async updateCharacter(characterId, updateData) {
    try {
      return await Character.findByIdAndUpdate(
        characterId,
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`更新历史人物失败: ${error.message}`);
    }
  }

  // 更新知识点
  async updateKnowledgePoint(pointId, updateData) {
    try {
      return await KnowledgePoint.findByIdAndUpdate(
        pointId,
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      throw new Error(`更新知识点失败: ${error.message}`);
    }
  }

  // 删除历史人物（软删除）
  async deleteCharacter(characterId) {
    try {
      return await Character.findByIdAndUpdate(
        characterId,
        { isActive: false },
        { new: true }
      );
    } catch (error) {
      throw new Error(`删除历史人物失败: ${error.message}`);
    }
  }

  // 删除知识点（软删除）
  async deleteKnowledgePoint(pointId) {
    try {
      return await KnowledgePoint.findByIdAndUpdate(
        pointId,
        { isActive: false },
        { new: true }
      );
    } catch (error) {
      throw new Error(`删除知识点失败: ${error.message}`);
    }
  }

  // 获取知识库统计信息
  async getStatistics() {
    try {
      const characterCount = await Character.countDocuments({ isActive: true });
      const knowledgePointCount = await KnowledgePoint.countDocuments({ isActive: true });
      const categories = await KnowledgePoint.distinct('category');
      
      return {
        characterCount,
        knowledgePointCount,
        categories,
        totalConnections: await this.getTotalConnections()
      };
    } catch (error) {
      throw new Error(`获取统计信息失败: ${error.message}`);
    }
  }

  // 获取总连接数
  async getTotalConnections() {
    try {
      const points = await KnowledgePoint.find({ isActive: true });
      let totalConnections = 0;
      
      for (const point of points) {
        totalConnections += point.relatedPoints.length;
        totalConnections += point.prerequisites.length;
        totalConnections += point.derivedPoints.length;
      }
      
      return totalConnections / 2; // 避免重复计算
    } catch (error) {
      throw new Error(`计算连接数失败: ${error.message}`);
    }
  }
}

module.exports = new KnowledgeBaseService(); 