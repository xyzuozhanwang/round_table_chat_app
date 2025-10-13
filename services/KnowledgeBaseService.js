const Character = require('../models/Character');
const KnowledgePoint = require('../models/KnowledgePoint');
const { getMemoryStorage, isMemoryMode } = require('../config/database');

class KnowledgeBaseService {
  
  // 获取所有活跃的历史人物
  async getAllCharacters() {
    try {
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.characters;
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.characters.filter(char => char.domain === domain);
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.characters.find(char => char.id === characterId);
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.characters.filter(char => 
          char.thinkingPattern.toLowerCase().includes(pattern.toLowerCase())
        );
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.knowledgePoints.find(point => point.id === pointId);
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.knowledgePoints.filter(point => point.domain === category);
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        return memoryStorage.knowledgePoints.filter(point => 
          point.title.toLowerCase().includes(query.toLowerCase()) ||
          point.content.toLowerCase().includes(query.toLowerCase())
        );
      }
      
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
      if (isMemoryMode()) {
        // 内存模式下简化实现
        const memoryStorage = getMemoryStorage();
        const point = memoryStorage.knowledgePoints.find(p => p.id === pointId);
        if (!point) return [];
        
        // 返回简单的关联网络
        return memoryStorage.knowledgePoints
          .filter(p => p.id !== pointId)
          .slice(0, 5)
          .map(p => p.id);
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const newCharacter = {
          id: characterData.id || `char_${Date.now()}`,
          ...characterData,
          createdAt: new Date()
        };
        memoryStorage.characters.push(newCharacter);
        return newCharacter;
      }
      
      const character = new Character(characterData);
      return await character.save();
    } catch (error) {
      throw new Error(`创建历史人物失败: ${error.message}`);
    }
  }

  // 创建知识点
  async createKnowledgePoint(pointData) {
    try {
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const newPoint = {
          id: pointData.id || `point_${Date.now()}`,
          ...pointData,
          createdAt: new Date()
        };
        memoryStorage.knowledgePoints.push(newPoint);
        return newPoint;
      }
      
      const point = new KnowledgePoint(pointData);
      return await point.save();
    } catch (error) {
      throw new Error(`创建知识点失败: ${error.message}`);
    }
  }

  // 更新历史人物
  async updateCharacter(characterId, updateData) {
    try {
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const index = memoryStorage.characters.findIndex(char => char.id === characterId);
        if (index === -1) return null;
        
        memoryStorage.characters[index] = {
          ...memoryStorage.characters[index],
          ...updateData,
          updatedAt: new Date()
        };
        return memoryStorage.characters[index];
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const index = memoryStorage.knowledgePoints.findIndex(point => point.id === pointId);
        if (index === -1) return null;
        
        memoryStorage.knowledgePoints[index] = {
          ...memoryStorage.knowledgePoints[index],
          ...updateData,
          updatedAt: new Date()
        };
        return memoryStorage.knowledgePoints[index];
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const index = memoryStorage.characters.findIndex(char => char.id === characterId);
        if (index === -1) return null;
        
        memoryStorage.characters[index].isActive = false;
        memoryStorage.characters[index].deletedAt = new Date();
        return memoryStorage.characters[index];
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const index = memoryStorage.knowledgePoints.findIndex(point => point.id === pointId);
        if (index === -1) return null;
        
        memoryStorage.knowledgePoints[index].isActive = false;
        memoryStorage.knowledgePoints[index].deletedAt = new Date();
        return memoryStorage.knowledgePoints[index];
      }
      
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
      if (isMemoryMode()) {
        const memoryStorage = getMemoryStorage();
        const characterCount = memoryStorage.characters.filter(char => char.isActive !== false).length;
        const knowledgePointCount = memoryStorage.knowledgePoints.filter(point => point.isActive !== false).length;
        const categories = [...new Set(memoryStorage.knowledgePoints.map(point => point.domain))];
        
        return {
          characterCount,
          knowledgePointCount,
          categories,
          totalConnections: knowledgePointCount * 2, // 简化的连接数
          lastUpdated: new Date()
        };
      }
      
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
      if (isMemoryMode()) {
        // 内存模式下简化实现
        const memoryStorage = getMemoryStorage();
        return memoryStorage.knowledgePoints.length * 2;
      }
      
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