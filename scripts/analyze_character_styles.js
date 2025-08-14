require('dotenv').config();
const fs = require('fs-extra');
const path = require('path');
const CharacterStyleAnalyzer = require('../services/CharacterStyleAnalyzer');

async function main() {
  console.log('🚀 开始自动分析知识库人物风格特征...');
  // 直接用全局API Key
  const result = await CharacterStyleAnalyzer.analyzeAllCharacters();
  const outPath = path.join(process.cwd(), 'character_style_profiles.json');
  await fs.writeJson(outPath, result, { spaces: 2 });
  console.log(`✅ 所有人物风格特征已保存到: ${outPath}`);
}

main(); 