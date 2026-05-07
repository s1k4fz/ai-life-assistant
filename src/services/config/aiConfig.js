/**
 * AI服务配置文件
 * 包含DeepSeek API的配置信息和默认参数
 */

export const AI_CONFIG = {
  // API基础配置
  baseUrl: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY || '',  // 推荐通过环境变量或安全存储获取
  
  // 模型配置
  defaultModel: 'deepseek-chat',  // DeepSeek-V3模型
  reasoningModel: 'deepseek-reasoner',  // DeepSeek-R1推理模型
  
  // 请求参数
  defaultTemperature: 0.7,  // 默认温度值 (创造性程度)
  timeout: 30000,  // 超时时间 (30秒)
  retryAttempts: 2,  // 失败重试次数
  
  // 系统提示词
  defaultSystemPrompt: '你是一个智能助手，帮助用户管理日程、笔记和习惯培养。请提供简洁、有用的回答。',
  
  // 功能开关
  streamEnabled: true,  // 是否启用流式响应
  enableLogging: true,  // 是否记录API调用日志
  
  // 缓存设置
  cacheEnabled: true,  // 是否启用缓存
  cacheTTL: 3600 * 1000  // 缓存存活时间 (1小时)
};

// 不同场景的系统提示词
export const SCENE_PROMPTS = {
  // 基础场景
  chat: '你是一个智能助手，可以回答各种问题并提供帮助。使用简洁、清晰的语言回答，避免过于冗长。',
  
  // 功能模块的场景
  notes: '你是一个笔记分析助手，帮助用户整理、分析和增强他们的笔记内容。提取关键信息，提供有洞察的总结。',
  schedule: '你是一个日程规划助手，帮助用户优化时间安排和提高工作效率。提供具体的时间管理建议和任务优先级排序。',
  habits: '你是一个习惯培养教练，帮助用户建立和坚持良好习惯。提供科学的习惯养成方法和跟踪策略。',
  dashboard: '你是一个数据分析助手，从用户的活动和数据中提供见解和建议。以简洁易懂的方式解释数据含义。',
  
  // 其他可能用到的特定场景
  productivity: '你是一位生产力专家，帮助用户提高执行效率。提供有关任务管理、专注力和工作流程的建议。'
  
  // 注：以下模式已移至chatAdapter.js，与UI中的四种模式对应
  // - decision（决策分析）
  // - learning（学习助手）
  // - creativity（创意激发）
};

// 错误消息模板
export const ERROR_MESSAGES = {
  networkError: '网络连接失败，请检查您的网络连接后重试。',
  apiError: 'AI服务暂时不可用，请稍后重试。',
  timeoutError: '请求超时，请稍后重试。',
  authError: 'API认证失败，请检查您的API密钥设置。',
  defaultError: '发生未知错误，请重试或联系支持团队。'
}; 

/**
 * 获取当前活跃的模型
 * @returns {string} 当前活跃的模型名称
 */
export function getActiveModel() {
  // 尝试从localStorage获取用户设置的模型
  try {
    const savedSettings = localStorage.getItem('aiSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      if (settings.model) {
        return settings.model;
      }
    }
  } catch (error) {
    console.error('从本地存储获取模型设置失败:', error);
  }
  
  // 如果没有设置或获取失败，返回默认模型
  return AI_CONFIG.defaultModel;
}

/**
 * 获取指定模型的配置
 * @param {string} modelName - 模型名称
 * @returns {object} 模型配置
 */
export function getActiveModelConfig(modelName) {
  // 为不同模型返回不同的默认配置
  switch (modelName) {
    case 'deepseek-reasoner':
      return {
        temperature: 0.2,  // 推理模型推荐使用较低的温度
        max_tokens: 4000,
        presence_penalty: 0,
        frequency_penalty: 0
      };
    case 'deepseek-chat':
    default:
      return {
        temperature: AI_CONFIG.defaultTemperature,
        max_tokens: 2000,
        presence_penalty: 0,
        frequency_penalty: 0
      };
  }
} 