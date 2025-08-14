const fs = require('fs-extra');
const path = require('path');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const axios = require('axios');

class CharacterStyleAnalyzer {
  constructor() {
    this.knowledgeBasePath = path.join(process.cwd(), 'knowledge_base');
    this.supportedExtensions = ['.txt', '.md', '.pdf', '.docx'];
  }

  // 自动收集所有知识库文本，按人物归类
  async collectCharacterTexts() {
    const files = await fs.readdir(this.knowledgeBasePath);
    const characterTexts = {};
    for (const fileName of files) {
      const ext = path.extname(fileName).toLowerCase();
      if (!this.supportedExtensions.includes(ext)) continue;
      const filePath = path.join(this.knowledgeBasePath, fileName);
      let content = '';
      try {
        if (ext === '.txt' || ext === '.md') {
          content = await fs.readFile(filePath, 'utf-8');
        } else if (ext === '.pdf') {
          const dataBuffer = await fs.readFile(filePath);
          const data = await pdf(dataBuffer);
          content = data.text;
        } else if (ext === '.docx') {
          const result = await mammoth.extractRawText({ path: filePath });
          content = result.value;
        }
      } catch (e) {
        console.error('解析文件失败:', fileName, e.message);
        continue;
      }
      // 归类到人物（默认用文件名第一个_前的部分为人物名）
      let character = fileName.split('_')[0].split(' ')[0].replace(/（.*?）|\(.*?\)/g, '').trim();
      if (!character) character = '未知人物';
      if (!characterTexts[character]) characterTexts[character] = [];
      characterTexts[character].push({ fileName, content });
    }
    return characterTexts;
  }

  // 按最大长度分段（如5000字一段）
  splitTextToChunks(text, maxLen = 5000) {
    const chunks = [];
    let start = 0;
    while (start < text.length) {
      chunks.push(text.slice(start, start + maxLen));
      start += maxLen;
    }
    return chunks;
  }

  // 用大模型总结单段文本风格
  async summarizeStyleWithLLM(character, text, apiKey) {
    const prompt = `你是一名AI助手，请阅读以下文本，自动总结该人物的知识领域、表达风格、常用语气、典型句式、思维方式、代表性知识点等，输出结构化风格描述（JSON格式）。\n\n【人物】${character}\n【文本】\n${text}\n\n请严格输出JSON格式。`;
    try {
      console.log(`[DEBUG] 文风分析API调用: 人物=${character}, 文本长度=${text.length}, apiKey=${apiKey ? '专属' : '全局/默认'}`);
      const response = await axios.post(
        'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
        {
          model: 'qwen-turbo',
          input: {
            messages: [
              { role: 'user', content: prompt }
            ]
          },
          parameters: { max_tokens: 800, temperature: 0.3 }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey || process.env.QWEN_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );
      console.log('[DEBUG] 文风API原始返回:', JSON.stringify(response.data));
      if (!response.data.output || !response.data.output.text) {
        throw new Error('大模型API返回结构异常: ' + JSON.stringify(response.data));
      }
      const llmText = response.data.output.text;
      console.log(`[DEBUG] 文风分析API返回: 人物=${character}, 返回内容片段=${llmText.slice(0, 80)}...`);
      const jsonStart = llmText.indexOf('{');
      const jsonEnd = llmText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonStr = llmText.slice(jsonStart, jsonEnd + 1);
        return JSON.parse(jsonStr);
      }
      return { raw: llmText };
    } catch (e) {
      console.error('大模型风格总结失败:', e, e.stack);
      return null;
    }
  }

  // 融合多段风格描述，再次用大模型总结
  async mergeStyleProfiles(character, profiles, apiKey) {
    const prompt = `你是一名AI助手，请根据以下多段风格描述，融合总结该人物的最终风格特征，输出结构化JSON：\n\n${profiles.map((p, i) => `【第${i+1}段】\n${JSON.stringify(p, null, 2)}`).join('\n\n')}\n\n请输出合并后的最终风格描述（JSON格式）。`;
    try {
      console.log(`[DEBUG] 文风融合API调用: 人物=${character}, 段数=${profiles.length}, apiKey=${apiKey ? '专属' : '全局/默认'}`);
      const response = await axios.post(
        'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation',
        {
          model: 'qwen-turbo',
          input: {
            messages: [
              { role: 'user', content: prompt }
            ]
          },
          parameters: { max_tokens: 800, temperature: 0.3 }
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey || process.env.QWEN_API_KEY}`,
            'Content-Type': 'application/json'
          },
          timeout: 60000
        }
      );
      console.log('[DEBUG] 文风融合API原始返回:', JSON.stringify(response.data));
      if (!response.data.output || !response.data.output.text) {
        throw new Error('大模型API返回结构异常: ' + JSON.stringify(response.data));
      }
      const llmText = response.data.output.text;
      console.log(`[DEBUG] 文风融合API返回: 人物=${character}, 返回内容片段=${llmText.slice(0, 80)}...`);
      const jsonStart = llmText.indexOf('{');
      const jsonEnd = llmText.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1) {
        const jsonStr = llmText.slice(jsonStart, jsonEnd + 1);
        return JSON.parse(jsonStr);
      }
      return { raw: llmText };
    } catch (e) {
      console.error('大模型风格融合失败:', e, e.stack);
      return null;
    }
  }

  // 主流程：为所有人物生成风格特征
  async analyzeAllCharacters(getCharacterApiKey) {
    const characterTexts = await this.collectCharacterTexts();
    const result = {};
    for (const character of Object.keys(characterTexts)) {
      const allTexts = characterTexts[character].map(t => t.content).join('\n');
      const chunks = this.splitTextToChunks(allTexts, 5000);
      const profiles = [];
      // 获取该人物专属apiKey（如有）
      const apiKey = getCharacterApiKey ? await getCharacterApiKey(character) : undefined;
      for (const chunk of chunks) {
        const profile = await this.summarizeStyleWithLLM(character, chunk, apiKey);
        if (profile) profiles.push(profile);
      }
      let finalProfile = profiles[0];
      if (profiles.length > 1) {
        finalProfile = await this.mergeStyleProfiles(character, profiles, apiKey);
      }
      result[character] = finalProfile;
      console.log(`✅ ${character} 风格特征分析完成`);
    }
    return result;
  }
}

module.exports = new CharacterStyleAnalyzer(); 