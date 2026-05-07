/**
 * 聊天场景适配器
 * 处理通用聊天对话功能
 */

import { BaseAdapter } from './baseAdapter';
import { SCENE_PROMPTS } from '../../config/aiConfig';

export class ChatAdapter extends BaseAdapter {
  /**
   * 构造函数
   */
  constructor() {
    super('chat');
    
    // 定义AI聊天界面中使用的四种专门模式的系统提示词
    // 这些定义直接与UI中的"日程管理"、"决策分析"、"学习助手"、"创意激发"四种模式对应
    this.modePrompts = {
      default: "", // 默认模式：没有任何初始系统提示词
      schedule: "您是一位日程管理专家，精通时间管理和任务规划。请帮助用户优化他们的日程安排，提高工作效率，并在回答中提供具体、可执行的建议。",
      decision: "您是一位决策分析专家，擅长帮助用户权衡利弊，分析各种选择的优缺点。请提供客观、系统的分析，并帮助用户找到最适合的解决方案。",
      learning: "您是一位学习辅导专家，擅长制定学习计划和提高学习效率。请根据用户的学习需求提供建议，分享有效的学习方法和资源。",
      creative: "您是一位创意激发专家，擅长帮助用户拓展思路和产生新想法。请提供创新的视角和灵感，鼓励用户跳出思维定式。"
      // custom模式将在prepareRequest中动态处理
    };
  }

  /**
   * 准备聊天请求
   * @param {string} action - 动作类型 ('default', 'schedule', 'decision', 等)
   * @param {Object} data - 输入数据
   * @param {Object} options - 其他选项
   * @returns {Object} 包含prompt和context的对象
   */
  prepareRequest(action, data, options = {}) {
    // 获取用户输入内容
    const userInput = data.content || '';
    
    // 获取历史消息上下文
    const history = data.history || [];
    
    // 根据动作类型选择系统提示词
    if (action === 'custom' && options.customPrompt) {
      // 自由模式：使用用户自定义的系统提示词
      this.systemPrompt = options.customPrompt;
    } else {
      // 其他模式：使用预定义的提示词
      this.systemPrompt = this.modePrompts[action] || this.modePrompts.default;
    }
    
    // 对特定模式的用户输入进行增强
    let prompt = userInput;
    
    if (action === 'schedule' && !userInput.includes('日程') && !userInput.includes('时间')) {
      prompt = `请从日程管理和时间规划的角度回答：${userInput}`;
    } else if (action === 'decision' && !userInput.includes('决策') && !userInput.includes('选择')) {
      prompt = `请帮我做以下决策分析：${userInput}`;
    } else if (action === 'learning' && !userInput.includes('学习') && !userInput.includes('知识')) {
      prompt = `请从学习效率和知识管理角度回答：${userInput}`;
    } else if (action === 'creative' && !userInput.includes('创意') && !userInput.includes('想法')) {
      prompt = `请提供有创意的想法：${userInput}`;
    }
    
    return {
      prompt,
      context: history
    };
  }

  /**
   * 处理聊天响应
   * @param {string|Object} response - AI原始响应文本或对象
   * @param {string} action - 动作类型
   * @param {Object} data - 原始输入数据
   * @returns {Object|string} 处理后的响应
   */
  processResponse(response, action, data) {
    // 处理Reasoner模型的特殊响应结构
    if (response && response.isReasoner && 
        response.content && 
        response.reasoning_content) {
      
      return {
        content: response.content,
        reasoning_content: response.reasoning_content,
        isReasoner: true
      };
    }
    
    // 对于聊天，主要返回文本，但也可能有特殊处理
    
    // 检查是否需要提取特定信息
    if (action === 'extract_info') {
      // 尝试解析JSON
      const parsed = this.tryParseJSON(response);
      if (parsed) {
        return {
          type: 'structured',
          content: parsed
        };
      }
    }
    
    // 对于简单聊天，直接返回响应文本
    if (typeof response === 'string') {
      return response;
    }
    
    // 如果响应已经是一个对象且有content字段
    if (response && response.content) {
      return response.content;
    }
    
    // 对于其他情况，包装为对象返回
    return {
      type: 'text',
      content: typeof response === 'object' ? JSON.stringify(response) : response
    };
  }

  // 构建消息数组
  // 重写BaseAdapter中的方法
  buildMessages(prompt, context = []) {
    // 首先添加系统提示
    let messages = [
      { role: 'system', content: this.systemPrompt }
    ];
    
    // 处理历史消息，确保用户和助手消息交替出现
    if (Array.isArray(context) && context.length > 0) {
      // 过滤出非系统消息
      const nonSystemMessages = context.filter(msg => msg.role !== 'system');
      
      // 如果没有任何历史消息，直接添加当前用户消息
      if (nonSystemMessages.length === 0) {
        messages.push({ role: 'user', content: prompt });
        return messages;
      }
      
      // 创建一个新的交替消息数组
      const alternatingMessages = [];
      let lastRole = null;
      
      // 遍历非系统消息，确保交替
      for (let i = 0; i < nonSystemMessages.length; i++) {
        const msg = nonSystemMessages[i];
        
        // 如果当前消息与上一条消息角色相同，需要跳过或合并
        if (lastRole === msg.role) {
          // 对于DeepSeek Reasoner，我们不能有连续相同角色的消息
          // 这里选择合并内容到上一条消息
          if (alternatingMessages.length > 0) {
            const lastMsg = alternatingMessages[alternatingMessages.length - 1];
            lastMsg.content += "\n\n" + msg.content;
          }
          // 跳过添加这条消息
          continue;
        }
        
        // 记录角色并添加消息
        lastRole = msg.role;
        alternatingMessages.push(msg);
      }
      
      // 确保最后一条消息是assistant角色，这样当前用户消息才能正常添加
      if (alternatingMessages.length > 0 && alternatingMessages[alternatingMessages.length - 1].role === 'user') {
        // 如果最后一条是用户消息，我们需要跳过它或者与当前用户消息合并
        // 这里选择合并，丢弃这条历史消息
        const lastUserMsg = alternatingMessages.pop();
        prompt = lastUserMsg.content + "\n\n" + prompt;
      }
      
      // 添加交替后的消息到最终消息数组
      messages = messages.concat(alternatingMessages);
    }
    
    // 添加当前用户消息
    messages.push({ role: 'user', content: prompt });
    
    return messages;
  }
} 