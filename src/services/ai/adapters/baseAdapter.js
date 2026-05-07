/**
 * 基础适配器
 * 作为所有具体场景适配器的基类，提供通用方法
 */

import { SCENE_PROMPTS } from '../../config/aiConfig';

export class BaseAdapter {
  /**
   * 构造函数
   * @param {string} sceneName - 场景名称，用于获取相应的系统提示词
   */
  constructor(sceneName) {
    this.sceneName = sceneName;
    this.systemPrompt = SCENE_PROMPTS[sceneName] || SCENE_PROMPTS.chat;
  }

  /**
   * 准备AI请求
   * @param {string} action - 动作类型
   * @param {Object} data - 输入数据
   * @param {Object} options - 其他选项
   * @returns {Object} 包含prompt和context的对象
   */
  prepareRequest(action, data, options = {}) {
    // 这是一个基础实现，应该被子类重写
    return {
      prompt: data.content || '请提供帮助',
      context: []
    };
  }

  /**
   * 处理AI响应
   * @param {string} response - AI原始响应文本
   * @param {string} action - 动作类型
   * @param {Object} data - 原始输入数据
   * @returns {any} 处理后的响应数据
   */
  processResponse(response, action, data) {
    // 这是一个基础实现，应该被子类重写
    return response;
  }

  /**
   * 构建消息数组
   * @param {string} prompt - 主提示词
   * @param {Array} context - 上下文消息
   * @returns {Array} 消息数组
   */
  buildMessages(prompt, context = []) {
    const messages = [
      { role: 'system', content: this.systemPrompt }
    ];

    // 添加上下文历史消息
    if (Array.isArray(context)) {
      messages.push(...context);
    }

    // 添加当前提示
    messages.push({ role: 'user', content: prompt });

    return messages;
  }

  /**
   * 尝试解析JSON响应
   * @param {string} text - 可能包含JSON的文本
   * @returns {Object|null} 解析后的对象或null
   */
  tryParseJSON(text) {
    try {
      // 尝试直接解析
      return JSON.parse(text);
    } catch (e) {
      // 尝试查找文本中的JSON部分
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/) || 
                      text.match(/{[\s\S]*}/);
      
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[1] || jsonMatch[0]);
        } catch (e2) {
          return null;
        }
      }
      return null;
    }
  }
} 