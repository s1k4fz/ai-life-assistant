<template>
  <div class="ai-settings-container">
    <h3 class="settings-title">AI服务设置</h3>
    
    <div class="settings-section">
      <div class="form-group">
        <label for="apiKey">API密钥</label>
        <div class="api-key-input">
          <input 
            :type="showApiKey ? 'text' : 'password'" 
            id="apiKey" 
            v-model="apiKey"
            placeholder="请输入DeepSeek API密钥"
          />
          <button class="toggle-visibility" @click="showApiKey = !showApiKey">
            <i class="material-icons-round">{{ showApiKey ? 'visibility_off' : 'visibility' }}</i>
          </button>
        </div>
        <small>请在 <a href="https://platform.deepseek.com/api_keys" target="_blank">DeepSeek平台</a> 申请API密钥</small>
      </div>
      
      <div class="form-group">
        <label for="model">默认模型</label>
        <select id="model" v-model="defaultModel">
          <option value="deepseek-chat">DeepSeek-V3 (通用对话)</option>
          <option value="deepseek-reasoner">DeepSeek-R1 (逻辑推理)</option>
        </select>
      </div>
      
      <div class="form-group">
        <label for="temperature">创造性程度 ({{ temperature }})</label>
        <input 
          type="range" 
          id="temperature" 
          v-model="temperature" 
          min="0" 
          max="1.5" 
          step="0.1"
        />
        <div class="range-labels">
          <span>精确</span>
          <span>平衡</span>
          <span>创造</span>
        </div>
      </div>
      
      <div class="form-group checkbox">
        <input type="checkbox" id="enableStream" v-model="streamEnabled" />
        <label for="enableStream">启用流式输出 (打字机效果)</label>
      </div>
      
      <div class="form-group checkbox">
        <input type="checkbox" id="enableCache" v-model="cacheEnabled" />
        <label for="enableCache">启用响应缓存 (节省API调用)</label>
      </div>
    </div>
    
    <div class="settings-actions">
      <button class="save-btn" @click="saveSettings">保存设置</button>
      <button class="test-btn" @click="testConnection" :disabled="isLoading">
        <span v-if="isLoading">测试中...</span>
        <span v-else>测试连接</span>
      </button>
    </div>
    
    <div v-if="testResult" :class="['test-result', testResult.success ? 'success' : 'error']">
      <i class="material-icons-round">{{ testResult.success ? 'check_circle' : 'error' }}</i>
      <span>{{ testResult.message }}</span>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';
import { useStore } from 'vuex';
import { processAiRequest, getAiServiceStatus, clearAiCache } from '@/services/aiService';
import { AI_CONFIG } from '@/services/config/aiConfig';

export default {
  name: 'AiSettings',
  
  setup() {
    const store = useStore();
    
    // 表单数据
    const apiKey = ref('');
    const defaultModel = ref(AI_CONFIG.defaultModel);
    const temperature = ref(AI_CONFIG.defaultTemperature);
    const streamEnabled = ref(AI_CONFIG.streamEnabled);
    const cacheEnabled = ref(AI_CONFIG.cacheEnabled);
    const showApiKey = ref(false);
    
    // 状态
    const isLoading = ref(false);
    const testResult = ref(null);
    
    // 加载设置
    onMounted(() => {
      // 从本地存储加载设置
      const savedSettings = localStorage.getItem('aiSettings');
      if (savedSettings) {
        try {
          const settings = JSON.parse(savedSettings);
          apiKey.value = settings.apiKey || '';
          defaultModel.value = settings.model || AI_CONFIG.defaultModel;
          temperature.value = settings.temperature || AI_CONFIG.defaultTemperature;
          streamEnabled.value = settings.streamEnabled !== undefined ? settings.streamEnabled : AI_CONFIG.streamEnabled;
          cacheEnabled.value = settings.cacheEnabled !== undefined ? settings.cacheEnabled : AI_CONFIG.cacheEnabled;
          
          // 应用设置
          applySettings();
        } catch (error) {
          console.error('加载AI设置失败:', error);
        }
      }
    });
    
    // 保存设置
    const saveSettings = () => {
      const settings = {
        apiKey: apiKey.value,
        model: defaultModel.value,
        temperature: parseFloat(temperature.value),
        streamEnabled: streamEnabled.value,
        cacheEnabled: cacheEnabled.value
      };
      
      // 保存到本地存储
      localStorage.setItem('aiSettings', JSON.stringify(settings));
      
      // 应用设置
      applySettings();
      
      // 显示成功消息
      testResult.value = {
        success: true,
        message: '设置已保存'
      };
      
      // 3秒后清除消息
      setTimeout(() => {
        testResult.value = null;
      }, 3000);
    };
    
    // 应用设置到运行时配置
    const applySettings = () => {
      // 更新内存中的配置
      AI_CONFIG.apiKey = apiKey.value;
      AI_CONFIG.defaultModel = defaultModel.value;
      AI_CONFIG.defaultTemperature = parseFloat(temperature.value);
      AI_CONFIG.streamEnabled = streamEnabled.value;
      AI_CONFIG.cacheEnabled = cacheEnabled.value;
      
      // 如果缓存设置发生变化，清理缓存
      if (!cacheEnabled.value) {
        clearAiCache();
      }
    };
    
    // 测试连接
    const testConnection = async () => {
      isLoading.value = true;
      testResult.value = null;
      
      try {
        // 临时应用设置
        AI_CONFIG.apiKey = apiKey.value;
        
        // 发送测试请求
        const response = await processAiRequest({
          scene: 'chat',
          action: 'default',
          data: { content: '你好，这是一个测试。请回复"连接测试成功"。' },
          aiOptions: {
            skipCache: true
          }
        });
        
        // 检查响应
        testResult.value = {
          success: true,
          message: '连接测试成功！AI服务正常运行。'
        };
      } catch (error) {
        // 处理错误
        testResult.value = {
          success: false,
          message: `连接测试失败: ${error.message}`
        };
      } finally {
        isLoading.value = false;
      }
    };
    
    return {
      apiKey,
      defaultModel,
      temperature,
      streamEnabled,
      cacheEnabled,
      showApiKey,
      isLoading,
      testResult,
      saveSettings,
      testConnection
    };
  }
};
</script>

<style scoped>
.ai-settings-container {
  padding: 20px;
  background-color: var(--card-bg-color);
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.settings-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  color: var(--text-primary);
}

.settings-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-group small {
  font-size: 12px;
  color: var(--text-secondary);
}

.form-group small a {
  color: var(--primary-color);
  text-decoration: none;
}

.form-group input[type="text"],
.form-group input[type="password"],
.form-group select {
  padding: 10px 12px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 8px;
  font-size: 14px;
  background-color: var(--input-bg-color);
  color: var(--text-primary);
  transition: all 0.2s ease;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.api-key-input {
  display: flex;
  align-items: center;
}

.api-key-input input {
  flex: 1;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.toggle-visibility {
  padding: 10px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-left: none;
  border-top-right-radius: 8px;
  border-bottom-right-radius: 8px;
  background-color: var(--input-bg-color);
  color: var(--text-secondary);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-visibility:hover {
  background-color: rgba(0, 0, 0, 0.03);
}

.form-group.checkbox {
  flex-direction: row;
  align-items: center;
  gap: 10px;
}

.form-group input[type="range"] {
  width: 100%;
  height: 6px;
  -webkit-appearance: none;
  background: linear-gradient(to right, #4ecdc4, #584ce4, #ff6b6b);
  border-radius: 3px;
  outline: none;
}

.form-group input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--primary-color);
  cursor: pointer;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.range-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 4px;
}

.settings-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.save-btn,
.test-btn {
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  border: none;
}

.save-btn {
  background-color: var(--primary-color);
  color: white;
}

.save-btn:hover {
  background-color: #473db3;
  transform: translateY(-2px);
}

.test-btn {
  background-color: transparent;
  border: 1px solid var(--primary-color);
  color: var(--primary-color);
}

.test-btn:hover {
  background-color: rgba(88, 76, 228, 0.1);
}

.test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.test-result {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 16px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
}

.test-result.success {
  background-color: rgba(78, 205, 196, 0.1);
  color: #2a9d8f;
}

.test-result.error {
  background-color: rgba(255, 107, 107, 0.1);
  color: #e63946;
}

.test-result i {
  font-size: 18px;
}
</style> 