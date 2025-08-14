const axios = require('axios');

class WebSearchService {
  constructor() {
    // 博查搜索API配置
    this.bochaApiUrl = 'https://api.bochaai.com/v1/web-search';
    this.bochaApiKey = 'sk-ee04b31dd7354bb2b968039e0306a4c2';
    
    // 备用搜索API
    this.backupSearchUrl = 'https://serpapi.com/search';
    this.serpApiKey = process.env.SERP_API_KEY || '';
  }

  // 执行网络搜索
  async search(query, maxResults = 5) {
    try {
      console.log('【DEBUG】开始网络搜索:', query);
      
      // 优先使用博查搜索API
      const results = await this.searchWithBocha(query, maxResults);
      if (results && results.length > 0) {
        console.log('【DEBUG】博查搜索成功，获得', results.length, '个结果');
        return results;
      }

      // 如果博查搜索失败，尝试使用SerpAPI
      if (this.serpApiKey) {
        const serpResults = await this.searchWithSerpAPI(query, maxResults);
        if (serpResults && serpResults.length > 0) {
          console.log('【DEBUG】SerpAPI搜索成功，获得', serpResults.length, '个结果');
          return serpResults;
        }
      }

      // 如果所有API都失败，返回空结果
      console.log('【DEBUG】所有搜索API都失败，返回空结果');
      return [];
    } catch (error) {
      console.error('【DEBUG】网络搜索失败:', error.message);
      return [];
    }
  }

  // 使用博查搜索API
  async searchWithBocha(query, maxResults) {
    try {
      console.log('【DEBUG】使用博查搜索API搜索:', query);
      
      const response = await axios.post(this.bochaApiUrl, {
        query: query,
        summary: true,
        freshness: 'noLimit',
        count: maxResults
      }, {
        headers: {
          'Authorization': `Bearer ${this.bochaApiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 20000 // 20秒超时
      });

      console.log('【DEBUG】博查搜索API响应:', JSON.stringify(response.data, null, 2));

      const data = response.data;
      const results = [];
      
      // 添加博查返回信息的详细日志
      if (data.data && data.data.webPages && data.data.webPages.value) {
        const webPages = data.data.webPages;
        console.log('【DEBUG】博查返回的搜索结果详情:');
        console.log(`【DEBUG】总匹配数: ${webPages.totalEstimatedMatches || '未知'}`);
        console.log(`【DEBUG】返回结果数: ${webPages.value.length}`);
        console.log(`【DEBUG】是否有更多结果被移除: ${webPages.someResultsRemoved || false}`);
        
        webPages.value.forEach((result, index) => {
          console.log(`【DEBUG】结果${index + 1}:`);
          console.log(`  - 标题: ${result.name || '无标题'}`);
          console.log(`  - URL: ${result.url || '无链接'}`);
          console.log(`  - 摘要: ${result.snippet ? result.snippet.substring(0, 100) + '...' : '无摘要'}`);
          console.log(`  - 详细摘要: ${result.summary ? result.summary.substring(0, 150) + '...' : '无详细摘要'}`);
          console.log(`  - 来源: ${result.siteName || '未知来源'}`);
          console.log(`  - 发布时间: ${result.datePublished || '未知时间'}`);
        });
      }

      // 解析博查搜索返回的结果
      if (data.results && Array.isArray(data.results)) {
        for (let i = 0; i < Math.min(maxResults, data.results.length); i++) {
          const result = data.results[i];
          results.push({
            title: result.title || result.snippet?.substring(0, 100) + '...' || '搜索结果',
            snippet: result.snippet || result.content || result.description || '',
            url: result.url || result.link || '',
            source: '博查搜索'
          });
        }
      }

      // 如果没有results字段，尝试其他可能的字段名
      if (results.length === 0 && data.data && Array.isArray(data.data)) {
        for (let i = 0; i < Math.min(maxResults, data.data.length); i++) {
          const result = data.data[i];
          results.push({
            title: result.title || result.snippet?.substring(0, 100) + '...' || '搜索结果',
            snippet: result.snippet || result.content || result.description || '',
            url: result.url || result.link || '',
            source: '博查搜索'
          });
        }
      }

      // 解析新的博查API返回格式 (data.data.webPages.value)
      if (results.length === 0 && data.data && data.data.webPages && data.data.webPages.value) {
        const webPages = data.data.webPages.value;
        for (let i = 0; i < Math.min(maxResults, webPages.length); i++) {
          const result = webPages[i];
          results.push({
            title: result.name || result.title || '搜索结果',
            snippet: result.snippet || result.summary || result.description || '',
            url: result.url || result.link || '',
            source: '博查搜索'
          });
        }
      }

      return results;
    } catch (error) {
      console.log('【DEBUG】博查搜索失败:', error.message);
      if (error.response) {
        console.log('【DEBUG】博查搜索错误响应:', error.response.status, error.response.data);
      }
      return [];
    }
  }

  // 使用SerpAPI搜索（备用）
  async searchWithSerpAPI(query, maxResults) {
    try {
      const response = await axios.get(this.backupSearchUrl, {
        params: {
          q: query,
          api_key: this.serpApiKey,
          engine: 'google',
          num: maxResults
        },
        timeout: 15000
      });

      const data = response.data;
      const results = [];

      if (data.organic_results && data.organic_results.length > 0) {
        for (let i = 0; i < Math.min(maxResults, data.organic_results.length); i++) {
          const result = data.organic_results[i];
          results.push({
            title: result.title,
            snippet: result.snippet,
            url: result.link,
            source: 'Google (via SerpAPI)'
          });
        }
      }

      return results;
    } catch (error) {
      console.log('【DEBUG】SerpAPI搜索失败:', error.message);
      return [];
    }
  }

  // 判断是否需要网络搜索 - 现在所有问题都进行搜索
  shouldSearch(userInput) {
    // 移除关键词限制，所有问题都进行联网搜索
    return true;
  }

  // 格式化搜索结果
  formatSearchResults(results) {
    if (!results || results.length === 0) {
      return '抱歉，我无法获取到相关的网络信息。';
    }

    let formatted = '【网络搜索最新信息】\n\n';
    
    results.forEach((result, index) => {
      formatted += `📰 搜索结果 ${index + 1}:\n`;
      formatted += `📋 标题: ${result.title}\n`;
      formatted += `📝 内容: ${result.snippet}\n`;
      if (result.url) {
        formatted += `🔗 来源链接: ${result.url}\n`;
      }
      formatted += `\n`;
    });

    formatted += `⚠️ 重要提醒：请在回复中明确引用上述网络搜索信息，确保回答的准确性和时效性。\n\n`;

    return formatted;
  }
}

module.exports = WebSearchService; 