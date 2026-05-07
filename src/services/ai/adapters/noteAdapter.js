/**
 * 备忘录场景适配器
 * 处理笔记分析、标签推荐等相关功能
 */

import { BaseAdapter } from './baseAdapter';

export class NoteAdapter extends BaseAdapter {
  /**
   * 构造函数
   */
  constructor() {
    super('notes');
  }

  /**
   * 准备备忘录请求
   * @param {string} action - 动作类型 ('analyze', 'suggest', 'categorize', 等)
   * @param {Object} data - 输入数据
   * @param {Object} options - 其他选项
   * @returns {Object} 包含prompt和context的对象
   */
  prepareRequest(action, data, options = {}) {
    // 预设的提示模板
    const templates = {
      analyze: '请分析以下笔记内容，提取关键主题和重要信息:\n{content}',
      suggest: '基于以下笔记内容，建议用户可能想要记录的相关主题:\n{content}',
      summarize: '请将以下笔记内容总结为3-5个要点:\n{content}',
      categorize: '分析这条笔记内容，推荐合适的标签和分类。以JSON格式返回，包含tags数组和category字段:\n{content}'
    };
    
    // 获取笔记内容
    const noteContent = data.content || data.notes?.join('\n') || '';
    
    // 根据动作选择模板
    let promptTemplate = templates[action] || templates.analyze;
    
    // 填充模板
    const prompt = promptTemplate.replace('{content}', noteContent);
    
    // 对于较长内容，将部分放入上下文而非提示中
    let context = [];
    if (noteContent.length > 500 && action !== 'categorize') {
      // 将笔记内容放入上下文
      context = [{ role: 'user', content: `我的笔记内容如下:\n${noteContent}` }];
      // 简化主提示
      return {
        prompt: promptTemplate.replace('{content}', '参考我之前发送的笔记内容'),
        context
      };
    }
    
    return { prompt, context };
  }

  /**
   * 处理备忘录响应
   * @param {string} response - AI原始响应文本
   * @param {string} action - 动作类型
   * @param {Object} data - 原始输入数据
   * @returns {Object} 处理后的响应对象
   */
  processResponse(response, action, data) {
    switch (action) {
      case 'categorize': {
        // 尝试解析JSON响应
        const parsed = this.tryParseJSON(response);
        if (parsed && parsed.tags && parsed.category) {
          return {
            type: 'categorization',
            tags: parsed.tags,
            category: parsed.category
          };
        }
        
        // 如果JSON解析失败，尝试文本提取
        const tags = response.match(/标签[：:]\s*(.*?)(?=\n|$)/i)?.[1]?.split(/[,，、]/).map(t => t.trim()) || [];
        const category = response.match(/分类[：:]\s*(.*?)(?=\n|$)/i)?.[1]?.trim() || '未分类';
        
        return {
          type: 'categorization',
          tags,
          category
        };
      }
      
      case 'analyze': {
        // 尝试提取主题和关键点
        const topics = [];
        const keyPoints = [];
        
        // 提取主题
        const topicMatch = response.match(/主题[：:]([\s\S]*?)(?=\n\n|$)/i);
        if (topicMatch) {
          topicMatch[1].split(/\n/).forEach(line => {
            const topic = line.replace(/^[•\-\d][\.\)]\s*/, '').trim();
            if (topic) topics.push(topic);
          });
        }
        
        // 提取关键点
        const pointsMatch = response.match(/关键点[：:]([\s\S]*?)(?=\n\n|$)/i);
        if (pointsMatch) {
          pointsMatch[1].split(/\n/).forEach(line => {
            const point = line.replace(/^[•\-\d][\.\)]\s*/, '').trim();
            if (point) keyPoints.push(point);
          });
        }
        
        return {
          type: 'analysis',
          topics,
          keyPoints,
          fullText: response
        };
      }
      
      case 'suggest':
      case 'summarize':
      default:
        // 其他情况直接返回文本
        return {
          type: action,
          content: response
        };
    }
  }
} 