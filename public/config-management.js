// 配置管理页面JavaScript

let currentConfig = {};
let currentEditingCard = null;

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    loadStats();
    loadConfig();
});

// 切换标签页
function switchTab(tabName) {
    // 隐藏所有标签页内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // 移除所有标签按钮的激活状态
    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // 显示选中的标签页
    document.getElementById(`${tabName}-tab`).classList.add('active');
    event.target.classList.add('active');
    
    // 根据标签页加载相应内容
    switch(tabName) {
        case 'cards':
            loadDialogueCards();
            break;
        case 'settings':
            loadSettings();
            break;
    }
}

// 显示消息
function showMessage(message, type = 'success') {
    // 移除现有的消息
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    // 创建新消息
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // 插入到容器顶部
    const container = document.querySelector('.container');
    container.insertBefore(alert, container.firstChild);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 3000);
}

// 显示Toast提示
function showToast(message, type = 'success') {
    // 创建toast元素
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // 设置图标
    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : 'ℹ️';
    
    toast.innerHTML = `
        <div class="toast-content">
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // 添加到页面
    document.body.appendChild(toast);
    
    // 显示动画
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    // 自动隐藏
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }, 3000);
}

// 加载统计信息
async function loadStats() {
    try {
        const response = await fetch('/api/config/stats');
        const result = await response.json();
        
        if (result.success) {
            const stats = result.data;
            document.getElementById('totalApis').textContent = stats.totalApis;
            document.getElementById('enabledApis').textContent = stats.enabledApis;
            document.getElementById('totalCards').textContent = stats.totalCards;
            document.getElementById('enabledCards').textContent = stats.enabledCards;
        }
    } catch (error) {
        console.error('加载统计信息失败:', error);
    }
}

// 加载完整配置
async function loadConfig() {
    try {
        const response = await fetch('/api/config');
        const result = await response.json();
        
        if (result.success) {
            currentConfig = result.data;
            populateApiForms();
            populatePromptForms();
        } else {
            showMessage('加载配置失败: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('加载配置失败: ' + error.message, 'error');
    }
}

// 填充API表单
function populateApiForms() {
    // 通义千问API
    const qwenApi = currentConfig.apis?.qwen || {};
    document.getElementById('qwenEnabled').checked = qwenApi.enabled || false;
    document.getElementById('qwenApiKey').value = qwenApi.apiKey || '';
    document.getElementById('qwenBaseUrl').value = qwenApi.baseUrl || '';
    document.getElementById('qwenModel').value = qwenApi.model || 'qwen-max';
    document.getElementById('qwenTimeout').value = qwenApi.timeout || 30000;
    
    // 网络搜索API
    const searchApi = currentConfig.apis?.webSearch || {};
    document.getElementById('searchEnabled').checked = searchApi.enabled || false;
    document.getElementById('searchApiKey').value = searchApi.apiKey || '';
    document.getElementById('searchBaseUrl').value = searchApi.baseUrl || '';
    document.getElementById('searchProvider').value = searchApi.provider || 'bocha';
    document.getElementById('searchTimeout').value = searchApi.timeout || 10000;
    document.getElementById('searchMaxResults').value = searchApi.maxResults || 10;
    document.getElementById('searchLanguage').value = searchApi.language || 'zh-CN';
    
    // OpenAI API
    const openaiApi = currentConfig.apis?.openai || {};
    document.getElementById('openaiEnabled').checked = openaiApi.enabled || false;
    document.getElementById('openaiApiKey').value = openaiApi.apiKey || '';
    document.getElementById('openaiBaseUrl').value = openaiApi.baseUrl || '';
    document.getElementById('openaiModel').value = openaiApi.model || 'gpt-4';
    document.getElementById('openaiTimeout').value = openaiApi.timeout || 30000;
    document.getElementById('openaiMaxTokens').value = openaiApi.maxTokens || 2000;
    document.getElementById('openaiTemperature').value = openaiApi.temperature || 0.7;
    
    // Anthropic Claude API
    const anthropicApi = currentConfig.apis?.anthropic || {};
    document.getElementById('anthropicEnabled').checked = anthropicApi.enabled || false;
    document.getElementById('anthropicApiKey').value = anthropicApi.apiKey || '';
    document.getElementById('anthropicBaseUrl').value = anthropicApi.baseUrl || '';
    document.getElementById('anthropicModel').value = anthropicApi.model || 'claude-3-sonnet';
    document.getElementById('anthropicTimeout').value = anthropicApi.timeout || 30000;
    document.getElementById('anthropicMaxTokens').value = anthropicApi.maxTokens || 2000;
    document.getElementById('anthropicTemperature').value = anthropicApi.temperature || 0.7;
    
    // Google Gemini API
    const geminiApi = currentConfig.apis?.gemini || {};
    document.getElementById('geminiEnabled').checked = geminiApi.enabled || false;
    document.getElementById('geminiApiKey').value = geminiApi.apiKey || '';
    document.getElementById('geminiBaseUrl').value = geminiApi.baseUrl || '';
    document.getElementById('geminiModel').value = geminiApi.model || 'gemini-pro';
    document.getElementById('geminiTimeout').value = geminiApi.timeout || 30000;
    document.getElementById('geminiMaxTokens').value = geminiApi.maxTokens || 2000;
    document.getElementById('geminiTemperature').value = geminiApi.temperature || 0.7;
    
    // Embedding API
    const embeddingApi = currentConfig.apis?.embedding || {};
    document.getElementById('embeddingEnabled').checked = embeddingApi.enabled || false;
    document.getElementById('embeddingProvider').value = embeddingApi.provider || 'local';
    document.getElementById('embeddingModel').value = embeddingApi.model || '';
    document.getElementById('embeddingDimensions').value = embeddingApi.dimensions || 768;
    document.getElementById('embeddingMaxTokens').value = embeddingApi.maxTokens || 512;
}

// 填充提示词表单
function populatePromptForms() {
    const prompts = currentConfig.prompts || {};
    
    // 系统提示词
    const systemPrompts = prompts.systemPrompt || {};
    document.getElementById('dialogueSystemPrompt').value = systemPrompts.dialogue || '';
    document.getElementById('analysisSystemPrompt').value = systemPrompts.analysis || '';
    
    // 用户提示词
    const userPrompts = prompts.userPrompt || {};
    document.getElementById('dialoguePrefix').value = userPrompts.dialoguePrefix || '';
    document.getElementById('requirements').value = userPrompts.requirements || '';
    document.getElementById('constraints').value = userPrompts.constraints || '';
}

// 保存API配置
async function saveApiConfig(apiType) {
    try {
        let formData;
        
        if (apiType === 'qwen') {
            formData = {
                enabled: document.getElementById('qwenEnabled').checked,
                apiKey: document.getElementById('qwenApiKey').value,
                baseUrl: document.getElementById('qwenBaseUrl').value,
                model: document.getElementById('qwenModel').value,
                timeout: parseInt(document.getElementById('qwenTimeout').value),
                maxTokens: parseInt(document.getElementById('qwenMaxTokens')?.value || 2000),
                temperature: parseFloat(document.getElementById('qwenTemperature')?.value || 0.7)
            };
        } else if (apiType === 'webSearch') {
            formData = {
                enabled: document.getElementById('searchEnabled').checked,
                apiKey: document.getElementById('searchApiKey').value,
                baseUrl: document.getElementById('searchBaseUrl').value,
                provider: document.getElementById('searchProvider').value,
                timeout: parseInt(document.getElementById('searchTimeout').value),
                maxResults: parseInt(document.getElementById('searchMaxResults').value),
                language: document.getElementById('searchLanguage').value
            };
        } else if (apiType === 'openai') {
            formData = {
                enabled: document.getElementById('openaiEnabled').checked,
                apiKey: document.getElementById('openaiApiKey').value,
                baseUrl: document.getElementById('openaiBaseUrl').value,
                model: document.getElementById('openaiModel').value,
                timeout: parseInt(document.getElementById('openaiTimeout').value),
                maxTokens: parseInt(document.getElementById('openaiMaxTokens').value),
                temperature: parseFloat(document.getElementById('openaiTemperature').value)
            };
        } else if (apiType === 'anthropic') {
            formData = {
                enabled: document.getElementById('anthropicEnabled').checked,
                apiKey: document.getElementById('anthropicApiKey').value,
                baseUrl: document.getElementById('anthropicBaseUrl').value,
                model: document.getElementById('anthropicModel').value,
                timeout: parseInt(document.getElementById('anthropicTimeout').value),
                maxTokens: parseInt(document.getElementById('anthropicMaxTokens').value),
                temperature: parseFloat(document.getElementById('anthropicTemperature').value)
            };
        } else if (apiType === 'gemini') {
            formData = {
                enabled: document.getElementById('geminiEnabled').checked,
                apiKey: document.getElementById('geminiApiKey').value,
                baseUrl: document.getElementById('geminiBaseUrl').value,
                model: document.getElementById('geminiModel').value,
                timeout: parseInt(document.getElementById('geminiTimeout').value),
                maxTokens: parseInt(document.getElementById('geminiMaxTokens').value),
                temperature: parseFloat(document.getElementById('geminiTemperature').value)
            };
        } else if (apiType === 'embedding') {
            formData = {
                enabled: document.getElementById('embeddingEnabled').checked,
                provider: document.getElementById('embeddingProvider').value,
                model: document.getElementById('embeddingModel').value,
                dimensions: parseInt(document.getElementById('embeddingDimensions').value),
                maxTokens: parseInt(document.getElementById('embeddingMaxTokens').value)
            };
        }
        
        // 更新本地配置
        if (!currentConfig.apis) currentConfig.apis = {};
        currentConfig.apis[apiType] = formData;
        
        // 保存到服务器
        const response = await fetch('/api/config/apis', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(currentConfig.apis)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(`${apiType} API配置保存成功！`, 'success');
            loadStats(); // 刷新统计信息
        } else {
            showToast('保存失败: ' + result.error, 'error');
        }
    } catch (error) {
        showToast('保存失败: ' + error.message, 'error');
    }
}

// 测试API配置
async function testApiConfig(apiType) {
    try {
        let testData;
        
        if (apiType === 'qwen') {
            testData = {
                enabled: document.getElementById('qwenEnabled').checked,
                apiKey: document.getElementById('qwenApiKey').value,
                baseUrl: document.getElementById('qwenApiKey').value,
                model: document.getElementById('qwenModel').value,
                timeout: parseInt(document.getElementById('qwenTimeout').value),
                maxTokens: parseInt(document.getElementById('qwenMaxTokens')?.value || 2000),
                temperature: parseFloat(document.getElementById('qwenTemperature')?.value || 0.7)
            };
        } else if (apiType === 'webSearch') {
            testData = {
                enabled: document.getElementById('searchEnabled').checked,
                apiKey: document.getElementById('searchApiKey').value,
                baseUrl: document.getElementById('searchBaseUrl').value,
                provider: document.getElementById('searchProvider').value,
                timeout: parseInt(document.getElementById('searchTimeout').value),
                maxResults: parseInt(document.getElementById('searchMaxResults').value),
                language: document.getElementById('searchLanguage').value
            };
        } else if (apiType === 'openai') {
            testData = {
                enabled: document.getElementById('openaiEnabled').checked,
                apiKey: document.getElementById('openaiApiKey').value,
                baseUrl: document.getElementById('openaiBaseUrl').value,
                model: document.getElementById('openaiModel').value,
                timeout: parseInt(document.getElementById('openaiTimeout').value),
                maxTokens: parseInt(document.getElementById('openaiMaxTokens').value),
                temperature: parseFloat(document.getElementById('openaiTemperature').value)
            };
        } else if (apiType === 'anthropic') {
            testData = {
                enabled: document.getElementById('anthropicEnabled').checked,
                apiKey: document.getElementById('anthropicApiKey').value,
                baseUrl: document.getElementById('anthropicBaseUrl').value,
                model: document.getElementById('anthropicModel').value,
                timeout: parseInt(document.getElementById('anthropicTimeout').value),
                maxTokens: parseInt(document.getElementById('anthropicMaxTokens').value),
                temperature: parseFloat(document.getElementById('anthropicTemperature').value)
            };
        } else if (apiType === 'gemini') {
            testData = {
                enabled: document.getElementById('geminiEnabled').checked,
                apiKey: document.getElementById('geminiApiKey').value,
                baseUrl: document.getElementById('geminiBaseUrl').value,
                model: document.getElementById('geminiModel').value,
                timeout: parseInt(document.getElementById('geminiTimeout').value),
                maxTokens: parseInt(document.getElementById('geminiMaxTokens').value),
                temperature: parseFloat(document.getElementById('geminiTemperature').value)
            };
        } else if (apiType === 'embedding') {
            testData = {
                enabled: document.getElementById('embeddingEnabled').checked,
                provider: document.getElementById('embeddingProvider').value,
                model: document.getElementById('embeddingModel').value,
                dimensions: parseInt(document.getElementById('embeddingDimensions').value),
                maxTokens: parseInt(document.getElementById('embeddingMaxTokens').value)
            };
        }
        
        // 显示测试中状态
        showToast(`正在测试 ${apiType} API连接...`, 'info');
        
        const response = await fetch(`/api/config/validate/${apiType}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(testData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(`${apiType} API连接测试成功！${result.message ? ': ' + result.message : ''}`, 'success');
        } else {
            showToast(`${apiType} API连接测试失败: ${result.message || result.error}`, 'error');
        }
    } catch (error) {
        showToast(`${apiType} API连接测试失败: ${error.message}`, 'error');
    }
}

// 保存提示词
async function savePrompts() {
    try {
        const promptData = {
            systemPrompt: {
                dialogue: document.getElementById('dialogueSystemPrompt').value,
                analysis: document.getElementById('analysisSystemPrompt').value
            },
            userPrompt: {
                dialoguePrefix: document.getElementById('dialoguePrefix').value,
                requirements: document.getElementById('requirements').value,
                constraints: document.getElementById('constraints').value
            }
        };
        
        const response = await fetch('/api/config/prompts', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(promptData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('提示词保存成功！', 'success');
            currentConfig.prompts = promptData;
        } else {
            showToast('保存失败: ' + result.error, 'error');
            }
    } catch (error) {
        showToast('保存失败: ' + error.message, 'error');
    }
}

// 重置提示词
async function resetPrompts() {
    if (confirm('确定要重置提示词为默认值吗？')) {
        try {
            // 重新加载默认配置
            await loadConfig();
            populatePromptForms();
            showMessage('提示词已重置为默认值');
        } catch (error) {
            showMessage('重置失败: ' + error.message, 'error');
        }
    }
}

// 加载对话卡片
async function loadDialogueCards() {
    try {
        const response = await fetch('/api/config/cards/list');
        const result = await response.json();
        
        if (result.success) {
            displayDialogueCards(result.data);
        } else {
            showMessage('加载对话卡片失败: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('加载对话卡片失败: ' + error.message, 'error');
    }
}

// 显示对话卡片
function displayDialogueCards(cards) {
    const container = document.getElementById('dialogueCardsList');
    
    if (cards.length === 0) {
        container.innerHTML = '<div class="loading">暂无对话卡片</div>';
        return;
    }
    
    container.innerHTML = cards.map(card => `
        <div class="card-item">
            <div class="card-header">
                <div class="card-title">
                    <span class="status-indicator ${card.enabled ? 'status-active' : 'status-inactive'}"></span>
                    ${card.name}
                </div>
                <div class="card-actions">
                    <button class="button button-secondary" onclick="editDialogueCard('${card.id}')">编辑</button>
                    <button class="button button-danger" onclick="deleteDialogueCard('${card.id}')">删除</button>
                </div>
            </div>
            <p><strong>描述:</strong> ${card.description}</p>
            <p><strong>参与者:</strong> ${card.characters.join('、')}</p>
            <p><strong>主题:</strong> ${card.topic}</p>
            <p><strong>模式:</strong> ${card.mode}</p>
        </div>
    `).join('');
}

// 显示添加卡片模态框
function showAddCardModal() {
    currentEditingCard = null;
    document.getElementById('cardModalTitle').textContent = '添加对话卡片';
    document.getElementById('cardForm').reset();
    document.getElementById('cardId').value = '';
    document.getElementById('cardEnabled').checked = true;
    document.getElementById('cardModal').style.display = 'block';
}

// 隐藏卡片模态框
function hideCardModal() {
    document.getElementById('cardModal').style.display = 'none';
    currentEditingCard = null;
}

// 编辑对话卡片
async function editDialogueCard(cardId) {
    try {
        const response = await fetch('/api/config/cards/list');
        const result = await response.json();
        
        if (result.success) {
            const card = result.data.find(c => c.id === cardId);
            if (card) {
                currentEditingCard = card;
                document.getElementById('cardModalTitle').textContent = '编辑对话卡片';
                document.getElementById('cardId').value = card.id;
                document.getElementById('cardName').value = card.name;
                document.getElementById('cardDescription').value = card.description;
                document.getElementById('cardCharacters').value = card.characters.join(', ');
                document.getElementById('cardTopic').value = card.topic;
                document.getElementById('cardMode').value = card.mode;
                document.getElementById('cardEnabled').checked = card.enabled;
                document.getElementById('cardModal').style.display = 'block';
            }
        }
    } catch (error) {
        showMessage('加载卡片信息失败: ' + error.message, 'error');
    }
}

// 保存对话卡片
async function saveDialogueCard() {
    try {
        const formData = new FormData(document.getElementById('cardForm'));
        const cardData = {
            name: formData.get('name'),
            description: formData.get('description'),
            characters: formData.get('characters').split(',').map(s => s.trim()),
            topic: formData.get('topic'),
            mode: formData.get('mode'),
            enabled: document.getElementById('cardEnabled').checked
        };
        
        const cardId = formData.get('id');
        let url, method;
        
        if (cardId) {
            // 编辑现有卡片
            url = `/api/config/cards/${cardId}`;
            method = 'PUT';
        } else {
            // 添加新卡片
            url = '/api/config/cards';
            method = 'POST';
        }
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cardData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(cardId ? '卡片更新成功' : '卡片添加成功');
            hideCardModal();
            loadDialogueCards();
            loadStats(); // 刷新统计信息
        } else {
            showMessage('保存失败: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('保存失败: ' + error.message, 'error');
    }
}

// 删除对话卡片
async function deleteDialogueCard(cardId) {
    if (confirm('确定要删除这个对话卡片吗？')) {
        try {
            const response = await fetch(`/api/config/cards/${cardId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('卡片删除成功');
                loadDialogueCards();
                loadStats(); // 刷新统计信息
            } else {
                showMessage('删除失败: ' + result.error, 'error');
            }
        } catch (error) {
            showMessage('删除失败: ' + error.message, 'error');
        }
    }
}

// 加载系统设置
function loadSettings() {
    const settings = currentConfig.settings || {};
    document.getElementById('maxDialogueLength').value = settings.maxDialogueLength || 100;
    document.getElementById('sessionTimeout').value = settings.sessionTimeout || 3600000;
    document.getElementById('enableWebSearch').checked = settings.enableWebSearch || false;
    document.getElementById('enableLocalKnowledge').checked = settings.enableLocalKnowledge || false;
    document.getElementById('debugMode').checked = settings.debugMode || false;
}

// 保存系统设置
async function saveSettings() {
    try {
        const settingsData = {
            maxDialogueLength: parseInt(document.getElementById('maxDialogueLength').value),
            sessionTimeout: parseInt(document.getElementById('sessionTimeout').value),
            enableWebSearch: document.getElementById('enableWebSearch').checked,
            enableLocalKnowledge: document.getElementById('enableLocalKnowledge').checked,
            debugMode: document.getElementById('debugMode').checked
        };
        
        const response = await fetch('/api/config/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settingsData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage('系统设置保存成功');
            currentConfig.settings = settingsData;
        } else {
            showMessage('保存失败: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('保存失败: ' + error.message, 'error');
    }
}

// 重置所有配置
async function resetAllConfig() {
    if (confirm('确定要重置所有配置为默认值吗？这个操作不可撤销！')) {
        try {
            const response = await fetch('/api/config/reset', {
                method: 'POST'
            });
            
            const result = await response.json();
            
            if (result.success) {
                showMessage('所有配置已重置为默认值');
                await loadConfig();
                loadStats();
            } else {
                showMessage('重置失败: ' + result.error, 'error');
            }
        } catch (error) {
            showMessage('重置失败: ' + error.message, 'error');
        }
    }
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('cardModal');
    if (event.target === modal) {
        hideCardModal();
    }
    
    const addApiModal = document.getElementById('addApiModal');
    if (event.target === addApiModal) {
        closeAddApiModal();
    }
}

// ===== 添加新API相关函数 =====

// 显示添加API模态框
function showAddApiModal() {
    document.getElementById('addApiModal').style.display = 'block';
    document.getElementById('newApiName').focus();
    // 初始化动态字段为当前选择的类型
    try { updateApiFields(); } catch (e) { /* no-op */ }
}

// 关闭添加API模态框
function closeAddApiModal() {
    document.getElementById('addApiModal').style.display = 'none';
    document.getElementById('addApiForm').reset();
}

// 根据API类型更新字段
function updateApiFields() {
    const apiType = document.getElementById('newApiType').value;
    const dynamicFields = document.getElementById('dynamicFields');
    
    // 清空现有字段
    dynamicFields.innerHTML = '';
    
    // 基础字段
    const baseFields = `
        <div class="form-group">
            <label for="newApiKey">API Key</label>
            <input type="text" id="newApiKey" name="apiKey" placeholder="输入API Key">
        </div>
        <div class="form-group">
            <label for="newApiBaseUrl">Base URL</label>
            <input type="url" id="newApiBaseUrl" name="baseUrl" placeholder="API基础地址">
        </div>
        <div class="form-group">
            <label for="newApiTimeout">超时时间(ms)</label>
            <input type="number" id="newApiTimeout" name="timeout" placeholder="30000" value="30000">
        </div>
    `;
    
    // 根据类型添加特定字段
    let additionalFields = '';
    switch(apiType) {
        case 'llm':
            additionalFields = `
                <div class="form-row">
                    <div class="form-group">
                        <label for="newApiModel">模型</label>
                        <input type="text" id="newApiModel" name="model" placeholder="例如：gpt-4">
                    </div>
                    <div class="form-group">
                        <label for="newApiMaxTokens">最大Token数</label>
                        <input type="number" id="newApiMaxTokens" name="maxTokens" placeholder="2000" value="2000">
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label for="newApiTemperature">温度</label>
                        <input type="number" id="newApiTemperature" name="temperature" step="0.1" min="0" max="2" placeholder="0.7" value="0.7">
                    </div>
                </div>
            `;
            break;
        case 'search':
            additionalFields = `
                <div class="form-row">
                    <div class="form-group">
                        <label for="newApiProvider">提供商</label>
                        <input type="text" id="newApiProvider" name="provider" placeholder="例如：custom">
                    </div>
                    <div class="form-group">
                        <label for="newApiMaxResults">最大结果数</label>
                        <input type="number" id="newApiMaxResults" name="maxResults" placeholder="10" value="10">
                    </div>
                </div>
                <div class="form-group">
                    <label for="newApiLanguage">语言</label>
                    <select id="newApiLanguage" name="language">
                        <option value="zh-CN">中文</option>
                        <option value="en-US">英文</option>
                        <option value="auto">自动检测</option>
                    </select>
                </div>
            `;
            break;
        case 'embedding':
            additionalFields = `
                <div class="form-row">
                    <div class="form-group">
                        <label for="newApiModel">模型</label>
                        <input type="text" id="newApiModel" name="model" placeholder="例如：text-embedding-ada-002">
                    </div>
                    <div class="form-group">
                        <label for="newApiDimensions">向量维度</label>
                        <input type="number" id="newApiDimensions" name="dimensions" placeholder="768" value="768">
                    </div>
                </div>
                <div class="form-group">
                    <label for="newApiMaxTokens">最大Token数</label>
                    <input type="number" id="newApiMaxTokens" name="maxTokens" placeholder="512" value="512">
                </div>
            `;
            break;
    }
    
    dynamicFields.innerHTML = baseFields + additionalFields;
}

// 处理添加API表单提交
async function handleAddApi(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const apiData = {
            name: formData.get('name'),
            type: formData.get('type'),
            description: formData.get('description')
        };
        
        // 收集动态字段
        const dynamicFields = document.getElementById('dynamicFields');
        const inputs = dynamicFields.querySelectorAll('input, select');
        inputs.forEach(input => {
            if (input.value) {
                apiData[input.name] = input.value;
            }
        });
        
        // 发送请求
        const response = await fetch('/api/config/apis', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(apiData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showMessage(`API "${apiData.name}" 添加成功！`);
            closeAddApiModal();
            await loadConfig();
            await loadStats();
            
            // 刷新API列表显示
            await refreshApiList();
        } else {
            showMessage('添加失败: ' + result.error, 'error');
        }
    } catch (error) {
        showMessage('添加失败: ' + error.message, 'error');
    }
}

// 刷新API列表显示
async function refreshApiList() {
    try {
        const response = await fetch('/api/config/apis');
        const result = await response.json();
        if (result.success) {
            displayApiList(result.data);
        } else {
            console.error('刷新API列表失败:', result.error);
        }
    } catch (error) {
        console.error('刷新API列表失败:', error);
    }
}

// 显示API列表
function displayApiList(apis) {
    const container = document.getElementById('apiList');
    if (!container) return;
    const entries = Object.entries(apis || {});
    if (entries.length === 0) {
        container.innerHTML = '<div class="loading">暂无API配置</div>';
        return;
    }
    container.innerHTML = entries.map(([id, cfg]) => `
        <div class="card-item">
            <div class="card-header">
                <div class="card-title">
                    <span class="status-indicator ${cfg.enabled ? 'status-active' : 'status-inactive'}"></span>
                    ${cfg.name || id}
                </div>
                <div class="card-actions">
                    <button class="button button-secondary" onclick="toggleApiEnabled('${id}', ${!cfg.enabled})">${cfg.enabled ? '禁用' : '启用'}</button>
                    <button class="button button-danger" onclick="deleteApi('${id}')">删除</button>
                </div>
            </div>
            <p><strong>类型:</strong> ${cfg.type || cfg.provider || 'custom'}</p>
            <p><strong>Base URL:</strong> ${cfg.baseUrl || '-'}</p>
        </div>
    `).join('');
}

async function toggleApiEnabled(id, enabled) {
    try {
        const resp = await fetch('/api/config/apis');
        const res = await resp.json();
        if (!res.success) return showToast('读取API失败', 'error');
        const all = res.data;
        if (!all[id]) return showToast('未找到API: ' + id, 'error');
        all[id].enabled = enabled;
        const save = await fetch('/api/config/apis', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(all)
        });
        const saveRes = await save.json();
        if (saveRes.success) {
            showToast(enabled ? '已启用' : '已禁用');
            loadStats();
            refreshApiList();
        } else {
            showToast('保存失败: ' + saveRes.error, 'error');
        }
    } catch (e) {
        showToast('保存失败: ' + e.message, 'error');
    }
}

async function deleteApi(id) {
    if (!confirm('确定删除该API配置吗？')) return;
    try {
        const resp = await fetch(`/api/config/apis/${id}`, { method: 'DELETE' });
        const res = await resp.json();
        if (res.success) {
            showToast('已删除');
            loadStats();
            refreshApiList();
        } else {
            showToast('删除失败: ' + res.error, 'error');
        }
    } catch (e) {
        showToast('删除失败: ' + e.message, 'error');
    }
}

// 页面加载后渲染API列表
document.addEventListener('DOMContentLoaded', () => {
    refreshApiList();
});

// ===== 测试函数 =====

// 测试配置系统
async function testConfigSystem() {
    const testResults = document.getElementById('testResults');
    testResults.innerHTML = '<div style="color: #17a2b8;">🔄 正在测试配置系统...</div>';
    
    try {
        // 测试1: 加载配置
        const configResponse = await fetch('/api/config');
        const configResult = await configResponse.json();
        
        // 测试2: 获取统计信息
        const statsResponse = await fetch('/api/config/stats');
        const statsResult = await statsResponse.json();
        
        // 测试3: 获取对话卡片
        const cardsResponse = await fetch('/api/config/cards/list');
        const cardsResult = await cardsResponse.json();
        
        let results = '<div style="color: #28a745;">✅ 配置系统测试完成</div>';
        results += `<div>📊 配置加载: ${configResult.success ? '成功' : '失败'}</div>`;
        results += `<div>📈 统计信息: ${statsResult.success ? '成功' : '失败'}</div>`;
        results += `<div>💬 对话卡片: ${cardsResult.success ? '成功' : '失败'}</div>`;
        
        if (configResult.success) {
            results += `<div>🔧 API配置数量: ${Object.keys(configResult.data.apis || {}).length}</div>`;
        }
        if (statsResult.success) {
            results += `<div>📊 总API: ${statsResult.data.totalApis}, 总卡片: ${statsResult.data.totalCards}</div>`;
        }
        
        testResults.innerHTML = results;
    } catch (error) {
        testResults.innerHTML = `<div style="color: #dc3545;">❌ 测试失败: ${error.message}</div>`;
    }
}

// 显示当前配置
function showCurrentConfig() {
    const testResults = document.getElementById('testResults');
    
    if (Object.keys(currentConfig).length === 0) {
        testResults.innerHTML = '<div style="color: #ffc107;">⚠️ 配置未加载</div>';
        return;
    }
    
    let results = '<div style="color: #28a745;">📊 当前配置状态</div>';
    results += `<div>🔧 API配置: ${Object.keys(currentConfig.apis || {}).join(', ') || '无'}</div>`;
    results += `<div>💬 对话卡片: ${(currentConfig.dialogueCards?.defaultCombinations || []).length} 个</div>`;
    results += `<div>⚙️ 系统设置: ${Object.keys(currentConfig.settings || {}).length} 项</div>`;
    
    testResults.innerHTML = results;
}

// 测试API端点
async function testApiEndpoints() {
    const testResults = document.getElementById('testResults');
    testResults.innerHTML = '<div style="color: #17a2b8;">🔄 正在测试API端点...</div>';
    
    try {
        const endpoints = [
            { name: '配置统计', url: '/api/config/stats' },
            { name: '对话卡片', url: '/api/config/cards/list' },
            { name: 'API配置', url: '/api/config/apis' }
        ];
        
        let results = '<div style="color: #28a745;">✅ API端点测试完成</div>';
        
        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint.url);
                const result = await response.json();
                results += `<div>${endpoint.name}: ${response.status} ${result.success ? '✅' : '❌'}</div>`;
            } catch (error) {
                results += `<div>${endpoint.name}: ❌ ${error.message}</div>`;
            }
        }
        
        testResults.innerHTML = results;
    } catch (error) {
        testResults.innerHTML = `<div style="color: #dc3545;">❌ 测试失败: ${error.message}</div>`;
    }
}
