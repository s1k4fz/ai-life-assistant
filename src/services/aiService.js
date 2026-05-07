/**
 * DeepSeek AI服务
 * 提供与DeepSeek API的连接和交互功能
 */

import { AI_CONFIG } from './config/aiConfig';
import { processAgentRequest, streamAgentRequest } from './ai/processors/aiAgentProcessor';

// 创建一个与DeepSeek API兼容的客户端对象
export const openai = {
  chat: {
    completions: {
      // 创建聊天补全请求
      create: async (requestConfig) => {
        const { model, messages, temperature, tools, stream, ...otherParams } = requestConfig;
        
        // 构建请求体
        const requestBody = {
          model,
          messages,
          temperature,
          stream: stream || false,
          ...otherParams
        };
        
        // 如果有工具参数，添加到请求体
        if (tools && tools.length > 0) {
          requestBody.tools = tools;
          // 确保添加了tool_choice参数，使其能够自动选择合适的工具
          if (!requestBody.tool_choice) {
            requestBody.tool_choice = "auto";
          }
        }
        
        // 获取API密钥：先从请求配置中获取，然后尝试从localStorage中获取，最后使用全局配置
        let apiKey = requestConfig.apiKey;
        
        // 如果请求中未提供，尝试从localStorage获取
        if (!apiKey) {
          try {
            const savedSettings = localStorage.getItem('aiSettings');
            if (savedSettings) {
              const settings = JSON.parse(savedSettings);
              apiKey = settings.apiKey;
            }
          } catch (error) {
            console.error('从localStorage获取API密钥失败:', error);
          }
        }
        
        // 如果还没有，使用配置中的密钥
        if (!apiKey) {
          apiKey = AI_CONFIG.apiKey;
        }
        
        if (!apiKey) {
          throw new Error('API密钥未设置');
        }
        
        // 发起API请求
        const response = await fetch(`${AI_CONFIG.baseUrl}/v1/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify(requestBody)
        });
        
        // 检查响应状态
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API请求失败: ${response.status} ${response.statusText} ${JSON.stringify(errorData)}`);
        }
        
        // 处理流式响应
        if (stream) {
          if (!response.body) {
            throw new Error('您的浏览器不支持流式响应');
          }
          return response.body;
        }
        
        // 处理普通响应
        return await response.json();
      }
    }
  }
};

// 简单的内存缓存
const responseCache = new Map();

/**
 * 执行常规聊天请求
 * @param {Object} options - 请求参数
 * @param {string} options.apiKey - API密钥
 * @param {string} options.model - 模型名称
 * @param {Array} options.messages - 消息数组
 * @param {number} options.temperature - 温度参数
 * @param {boolean} options.cacheEnabled - 是否启用缓存
 * @returns {Promise<Object>} 处理后的响应
 */
export async function processAiRequest(options) {
  try {
    const {
      apiKey: providedApiKey,
      model = AI_CONFIG.defaultModel,
      messages = [],
      temperature = AI_CONFIG.defaultTemperature,
      cacheEnabled = AI_CONFIG.cacheEnabled
    } = options;
    
    // 获取API密钥：先从参数中获取，然后尝试从localStorage中获取，最后使用全局配置
    let apiKey = providedApiKey;
    
    // 如果未提供，尝试从localStorage获取
    if (!apiKey) {
      try {
        const savedSettings = localStorage.getItem('aiSettings');
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          apiKey = settings.apiKey;
        }
      } catch (error) {
        console.error('从localStorage获取API密钥失败:', error);
      }
    }
    
    // 如果还没有，使用配置中的密钥
    if (!apiKey) {
      apiKey = AI_CONFIG.apiKey;
    }
    
    // 检查必要参数
    if (!apiKey) {
      throw new Error('API密钥未设置');
    }
    
    if (!messages || messages.length === 0) {
      throw new Error('消息不能为空');
    }
    
    // 检查推理模型的最后一条消息
    if (model === 'deepseek-reasoner') {
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.role !== 'user') {
        throw new Error('DeepSeek推理模型要求最后一条消息必须是用户消息，请确保在发送前添加用户消息。');
      }
    }
    
    // 检查缓存
    if (cacheEnabled) {
      const cacheKey = getCacheKey(model, messages, temperature);
      const cachedResponse = responseCache.get(cacheKey);
      
      if (cachedResponse && Date.now() - cachedResponse.timestamp < AI_CONFIG.cacheTTL) {
        console.log('使用缓存的响应');
        return cachedResponse.data;
      }
    }
    
    // 构建请求体
    const requestBody = {
      model,
      messages,
      temperature,
      stream: false
    };
    
    // 发起API请求
    const response = await fetch(`${AI_CONFIG.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody)
    });
    
    // 检查响应状态
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API请求失败: ${response.status} ${response.statusText} ${JSON.stringify(errorData)}`);
    }
    
    // 解析响应
    const data = await response.json();
    
    // 处理结果
    let result;
    
    // 处理推理模型的特殊响应
    if (model === 'deepseek-reasoner' && 
        data.choices && 
        data.choices[0] && 
        data.choices[0].message) {
      
      result = {
        message: data.choices[0].message.content,
        thinking: data.choices[0].message.reasoning_content
      };
    } else if (data.choices && data.choices[0] && data.choices[0].message) {
      // 常规模型响应
      result = {
        message: data.choices[0].message.content
      };
    } else {
      throw new Error('无效的API响应格式');
    }
    
    // 更新缓存
    if (cacheEnabled) {
      const cacheKey = getCacheKey(model, messages, temperature);
      responseCache.set(cacheKey, {
        timestamp: Date.now(),
        data: result
      });
    }
    
    return result;
  } catch (error) {
    console.error('AI请求失败:', error);
    throw error;
  }
}

/**
 * 执行流式聊天请求
 * @param {Object} options - 请求参数
 * @param {Function} onMessage - 收到消息片段的回调
 * @param {Function} onThinking - 收到思维链的回调 (仅推理模型)
 * @param {Function} onComplete - 完成时的回调
 * @param {Function} onError - 错误时的回调
 */
export async function streamAiResponse(options) {
  const {
    apiKey: providedApiKey,
    model = AI_CONFIG.defaultModel,
    messages = [],
    temperature = AI_CONFIG.defaultTemperature,
    onMessage,
    onThinking,
    onComplete,
    onError
  } = options;
  
  try {
    // 获取API密钥：先从参数中获取，然后尝试从localStorage中获取，最后使用全局配置
    let apiKey = providedApiKey;
    
    // 如果未提供，尝试从localStorage获取
    if (!apiKey) {
      try {
        const savedSettings = localStorage.getItem('aiSettings');
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          apiKey = settings.apiKey;
        }
      } catch (error) {
        console.error('从localStorage获取API密钥失败:', error);
      }
    }
    
    // 如果还没有，使用配置中的密钥
    if (!apiKey) {
      apiKey = AI_CONFIG.apiKey;
    }
    
    // 检查必要参数
    if (!apiKey) {
      throw new Error('API密钥未设置');
    }
    
    if (!messages || messages.length === 0) {
      throw new Error('消息不能为空');
    }
    
    if (typeof onMessage !== 'function') {
      throw new Error('必须提供onMessage回调函数');
    }
    
    // 检查推理模型的最后一条消息
    if (model === 'deepseek-reasoner') {
      const lastMessage = messages[messages.length - 1];
      if (!lastMessage || lastMessage.role !== 'user') {
        throw new Error('DeepSeek推理模型要求最后一条消息必须是用户消息，请确保在发送前添加用户消息。');
      }
    }
    
    // 构建请求体
    const requestBody = {
      model,
      messages,
      temperature,
      stream: true
    };
    
    // 发起API请求
    const response = await fetch(`${AI_CONFIG.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody)
    });
    
    // 检查响应状态
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`API请求失败: ${response.status} ${response.statusText} ${JSON.stringify(errorData)}`);
    }
    
    // 确保浏览器支持流式响应
    if (!response.body) {
      throw new Error('您的浏览器不支持流式响应');
    }
    
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    
    let fullContent = '';
    let fullReasoningContent = '';
    const isReasonerModel = model === 'deepseek-reasoner';
    
    try {
      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          break;
        }
        
        // 解码数据块
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.substring(6);
            
            // 检查结束标记
            if (data === '[DONE]') continue;
            
            try {
              const json = JSON.parse(data);
              
              // 处理推理模型的特殊响应
              if (isReasonerModel) {
                const reasoningContent = json.choices[0]?.delta?.reasoning_content;
                const content = json.choices[0]?.delta?.content;
                
                // 处理思维链
                if (reasoningContent && typeof onThinking === 'function') {
                  fullReasoningContent += reasoningContent;
                  onThinking(fullReasoningContent);
                }
                
                // 处理内容
                if (content) {
                  fullContent += content;
                  onMessage(fullContent);
                }
              } else {
                // 处理常规模型响应
                const content = json.choices[0]?.delta?.content;
                
                if (content) {
                  fullContent += content;
                  onMessage(fullContent);
                }
              }
            } catch (e) {
              console.error('解析流式数据失败:', e);
            }
          }
        }
      }
      
      // 响应完成
      if (typeof onComplete === 'function') {
        const result = isReasonerModel 
          ? { message: fullContent, thinking: fullReasoningContent }
          : { message: fullContent };
        
        onComplete(result);
      }
      
    } catch (streamError) {
      console.error('处理流式响应时出错:', streamError);
      if (typeof onError === 'function') {
        onError(streamError);
      }
    }
    
  } catch (error) {
    console.error('流式AI请求失败:', error);
    if (typeof onError === 'function') {
      onError(error);
    }
  }
}

/**
 * 测试API连接
 * @param {string} apiKey - API密钥
 * @param {string} model - 模型名称
 * @returns {Promise<boolean>} 连接是否成功
 */
export async function testApiConnection(providedApiKey, model = 'deepseek-chat') {
  try {
    // 获取API密钥：先从参数中获取，然后尝试从localStorage中获取，最后使用全局配置
    let apiKey = providedApiKey;
    
    // 如果未提供，尝试从localStorage获取
    if (!apiKey) {
      try {
        const savedSettings = localStorage.getItem('aiSettings');
        if (savedSettings) {
          const settings = JSON.parse(savedSettings);
          apiKey = settings.apiKey;
        }
      } catch (error) {
        console.error('从localStorage获取API密钥失败:', error);
      }
    }
    
    // 如果还没有，使用配置中的密钥
    if (!apiKey) {
      apiKey = AI_CONFIG.apiKey;
    }
    
    if (!apiKey) {
      return false;
    }
    
    const response = await fetch(`${AI_CONFIG.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: '请回复"连接测试成功"' },
          { role: 'user', content: '测试连接' }
        ],
        temperature: 0,
        max_tokens: 10
      })
    });
    
    if (!response.ok) {
      return false;
    }
    
    const data = await response.json();
    return data.choices && data.choices.length > 0;
    
  } catch (error) {
    console.error('API连接测试失败:', error);
    return false;
  }
}

/**
 * 生成缓存键
 * @param {string} model - 模型名称
 * @param {Array} messages - 消息数组
 * @param {number} temperature - 温度参数
 * @returns {string} 缓存键
 */
function getCacheKey(model, messages, temperature) {
  // 简化消息内容以创建键
  const messagesKey = messages.map(m => 
    `${m.role}:${m.content.substring(0, 100)}`
  ).join('|');
  
  return `${model}:${temperature}:${messagesKey}`;
}

/**
 * 清除缓存
 */
export function clearCache() {
  responseCache.clear();
  console.log('AI响应缓存已清除');
}

export {
  processAgentRequest,
  streamAgentRequest
}; 