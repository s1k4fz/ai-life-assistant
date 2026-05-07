/**
 * 嵌入式AI服务
 * 提供场景化的AI内容生成，可嵌入到不同页面组件中
 */

import { AI_CONFIG } from './config/aiConfig';
import { executeFunction } from './ai/adapters/functionAdapter';
import { openai } from './aiService';
import timeService from './timeService'; // Import timeService

// 场景类型枚举
export const ScenarioType = {
  DASHBOARD_SUGGESTION: 'dashboard_suggestion', // 仪表盘智能建议
  NOTE_ASSISTANT: 'note_assistant',            // 笔记助手建议
};

// 全局加载状态，用于跨页面持久化
export const aiLoadingState = {
  [ScenarioType.DASHBOARD_SUGGESTION]: false,
  [ScenarioType.NOTE_ASSISTANT]: false,
  
  // 设置加载状态
  setLoading(scenarioType, isLoading) {
    this[scenarioType] = isLoading;
    console.log(`设置${scenarioType}场景加载状态:`, isLoading);
  },
  
  // 获取加载状态
  isLoading(scenarioType) {
    return this[scenarioType];
  }
};

// 建议缓存
const suggestionsCache = {
  [ScenarioType.DASHBOARD_SUGGESTION]: null,
  [ScenarioType.NOTE_ASSISTANT]: null,
  // 上次生成时间
  lastGeneratedTime: {
    [ScenarioType.DASHBOARD_SUGGESTION]: null,
    [ScenarioType.NOTE_ASSISTANT]: null,
  }
};

// 本地存储键名
const STORAGE_KEY = 'ai_suggestions_cache';

/**
 * 初始化缓存，从本地存储中加载
 */
function initCache() {
  try {
    const storedCache = localStorage.getItem(STORAGE_KEY);
    if (storedCache) {
      const parsedCache = JSON.parse(storedCache);
      // 将存储的缓存合并到内存缓存
      if (parsedCache[ScenarioType.DASHBOARD_SUGGESTION]) {
        suggestionsCache[ScenarioType.DASHBOARD_SUGGESTION] = parsedCache[ScenarioType.DASHBOARD_SUGGESTION];
      }
      if (parsedCache[ScenarioType.NOTE_ASSISTANT]) {
        suggestionsCache[ScenarioType.NOTE_ASSISTANT] = parsedCache[ScenarioType.NOTE_ASSISTANT];
      }
      if (parsedCache.lastGeneratedTime) {
        suggestionsCache.lastGeneratedTime = parsedCache.lastGeneratedTime;
      }
      console.log('已从本地存储加载AI建议缓存');
    }
  } catch (error) {
    console.error('加载AI建议缓存失败:', error);
    // 如果加载失败，重置缓存
    clearAllSuggestionCache();
  }
}

/**
 * 将缓存保存到本地存储
 */
function saveCache() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(suggestionsCache));
    console.log('AI建议缓存已保存到本地存储');
  } catch (error) {
    console.error('保存AI建议缓存失败:', error);
  }
}

// 应用启动时初始化缓存
initCache();

// 清除特定场景的缓存
export function clearSuggestionCache(scenarioType) {
  if (scenarioType && suggestionsCache[scenarioType]) {
    suggestionsCache[scenarioType] = null;
    suggestionsCache.lastGeneratedTime[scenarioType] = null;
    console.log(`已清除${scenarioType}场景的建议缓存`);
    // 更新本地存储
    saveCache();
  }
}

/**
 * 清除所有场景的缓存
 */
export function clearAllSuggestionCache() {
  suggestionsCache[ScenarioType.DASHBOARD_SUGGESTION] = null;
  suggestionsCache[ScenarioType.NOTE_ASSISTANT] = null;
  suggestionsCache.lastGeneratedTime[ScenarioType.DASHBOARD_SUGGESTION] = null;
  suggestionsCache.lastGeneratedTime[ScenarioType.NOTE_ASSISTANT] = null;
  console.log('已清除所有AI建议缓存');
  // 更新本地存储
  saveCache();
}

/**
 * 根据场景类型生成系统提示词
 * @param {string} scenarioType - 场景类型
 * @returns {string} - 对应场景的系统提示词
 */
function getSystemPromptForScenario(scenarioType) {
  switch (scenarioType) {
    case ScenarioType.DASHBOARD_SUGGESTION:
      return `你是一个智能个人助理，你的职责是根据用户的任务、习惯、日程和工作习惯数据，提供有价值的日常建议。
请基于用户数据分析，提供3-4条针对性的建议，包括但不限于：
- 时间管理优化建议（结合工作时间、精力高峰、专注偏好）
- 任务优先级调整建议（考虑工作习惯和截止日期）
- 习惯养成的鼓励和提示（结合用户设定的习惯）
- 潜在的日程冲突提醒（分析任务和工作时间）
- 健康和工作平衡的建议（根据工作强度和休息偏好）
- 如何更好地利用精力高峰时段的建议
- 根据专注偏好优化工作安排的建议

输出格式要求：
1. 每条建议必须按照以下格式提供：
   [title]标题文本[/title]
   [text]建议内容文本[/text]
2. 标题长度控制在5-15个字之间，内容长度控制在50-100个字之间
3. 禁止使用markdown语法、特殊标点符号和换行，保持纯文本格式
4. 不要使用编号或列表符号(如"1."、"-"等)开头

要求：
1. 直接给出建议内容，不要使用"根据您的数据"等前缀
2. 保持建议简洁、实用且针对性强
3. 语气友好、积极且专业
4. 明确指出建议是如何结合用户的工作习惯的，例如："考虑到您的精力高峰在上午，建议您将重要任务安排在此时段。"`;

    case ScenarioType.NOTE_ASSISTANT:
      return `你是一个专业的笔记助手，职责是帮助用户更好地管理和使用他们的笔记。
根据用户的笔记内容，提供3-4条有价值的建议或洞见，包括但不限于：
- 笔记内容的组织和结构优化建议
- 相关笔记或知识点的关联提示
- 知识复习和回顾的建议
- 笔记内容的扩展思路
- 实践或应用笔记内容的建议

输出格式要求：
1. 每条建议必须按照以下格式提供：
   [title]标题文本[/title]
   [text]建议内容文本[/text]
2. 标题长度控制在5-15个字之间，内容长度控制在50-100个字之间
3. 禁止使用markdown语法、特殊标点符号和换行，保持纯文本格式
4. 不要使用编号或列表符号(如"1."、"-"等)开头

要求：
1. 直接给出建议内容，不要使用"根据您的笔记"等前缀
2. 保持建议简洁、实用且针对性强
3. 语气友好、积极且专业`;

    default:
      return `你是一个AI助手，请根据提供的数据给出简洁、实用的建议。请使用以下格式：[title]标题[/title][text]内容[/text]`;
  }
}

/**
 * 获取嵌入式AI内容
 * @param {string} scenarioType - 场景类型
 * @param {object} data - 相关数据
 * @param {boolean} forceRefresh - 是否强制刷新（忽略缓存）
 * @returns {Promise<Array>} - AI生成的建议数组
 */
export async function getEmbeddedAiContent(scenarioType, data = {}, forceRefresh = false) {
  try {
    // 检查缓存，只在不强制刷新时使用缓存
    if (!forceRefresh && suggestionsCache[scenarioType]) {
      console.log(`使用${scenarioType}场景的缓存建议`);
      return suggestionsCache[scenarioType];
    }
    
    // 如果没有缓存且未强制刷新，返回空数组
    if (!forceRefresh) {
      console.log(`${scenarioType}场景无缓存且未请求强制刷新，返回空数组`);
      return [];
    }
    
    // 只有强制刷新时才请求新数据
    console.log(`${forceRefresh ? '强制刷新' : '请求生成'}${scenarioType}场景的建议`);
    
    // 获取系统提示词
    const systemPrompt = getSystemPromptForScenario(scenarioType);
    
    // 构建用户消息
    let userMessage = "";
    
    switch (scenarioType) {
      case ScenarioType.DASHBOARD_SUGGESTION:
        userMessage = `以下是我当前的数据：
任务数据: ${JSON.stringify(data.tasks || [])}
习惯数据: ${JSON.stringify(data.habits || [])}
工作习惯数据: ${JSON.stringify(data.workHabits || {})}
当前日期: ${data.currentDate || ''}
当前时间: ${data.currentTime || ''}

请根据这些数据，给我提供有价值的智能建议。`;
        break;
        
      case ScenarioType.NOTE_ASSISTANT:
        userMessage = `以下是我当前的笔记数据：
最近笔记: ${JSON.stringify(data.notes || [])}
笔记标签统计: ${JSON.stringify(data.tagStats || [])}

请根据这些数据，给我提供关于笔记管理和内容的建议。`;
        break;
        
      default:
        userMessage = `请基于以下数据提供建议：${JSON.stringify(data)}`;
    }
    
    // 构建API请求配置
    const requestConfig = {
      model: AI_CONFIG.defaultModel,
      temperature: 0.7,
      max_tokens: 1000,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage }
      ]
    };
    
    console.log(`请求嵌入式AI内容，场景类型: ${scenarioType}`);
    
    // 调用API
    const response = await openai.chat.completions.create(requestConfig);
    
    if (!response.choices || !response.choices[0] || !response.choices[0].message) {
      throw new Error('无效的API响应');
    }
    
    const content = response.choices[0].message.content;
    
    // 解析AI回复，转换为建议数组
    const suggestions = parseAiSuggestions(content);
    
    console.log(`获取到${suggestions.length}条嵌入式AI建议`);
    
    // 更新缓存
    suggestionsCache[scenarioType] = suggestions;
    suggestionsCache.lastGeneratedTime[scenarioType] = new Date().toISOString();
    
    // 保存缓存到本地存储
    saveCache();
    
    return suggestions;
    
  } catch (error) {
    console.error('获取嵌入式AI内容失败:', error);
    // 确保在出错时也重置加载状态
    aiLoadingState.setLoading(scenarioType, false);
    // 返回一个默认建议，表明服务暂时不可用
    return [
      {
        title: "AI服务暂时不可用",
        content: "我们的AI建议服务目前遇到了一些问题。请稍后再试，或检查网络连接和API设置。"
      }
    ];
  }
}

/**
 * 解析AI回复内容，转换为结构化的建议数组
 * @param {string} content - AI生成的文本内容
 * @returns {Array} - 包含标题和内容的建议数组
 */
function parseAiSuggestions(content) {
  // 如果内容为空，返回空数组
  if (!content) return [];
  
  try {
    const suggestions = [];
    
    // 使用正则表达式匹配[title]...[/title]和[text]...[/text]标记
    const pattern = /\[title\](.*?)\[\/title\]\s*\[text\](.*?)\[\/text\]/gs;
    let match;
    
    while ((match = pattern.exec(content)) !== null) {
      const title = match[1]?.trim();
      const text = match[2]?.trim();
      
      if (title && text) {
        suggestions.push({
          title: title,
          content: text
        });
      }
    }
    
    // 如果没有检测到格式化的建议，尝试使用旧的解析方法作为备选
    if (suggestions.length === 0) {
      console.log('未检测到新格式的标记，尝试使用旧解析方法');
      
      // 旧的解析方法（作为备选）
      const lines = content.split('\n').filter(line => line.trim());
      let currentSuggestion = null;
      
      for (const line of lines) {
        // 检查是否是新建议的开始
        const titleMatch = line.match(/^(\d+\.|-)?\s*(.+?)[:：]/);
        
        if (titleMatch) {
          // 如果已有正在处理的建议，保存它
          if (currentSuggestion) {
            suggestions.push(currentSuggestion);
          }
          
          // 开始一个新建议
          currentSuggestion = {
            title: titleMatch[2].trim(),
            content: line.substring(line.indexOf(titleMatch[0]) + titleMatch[0].length).trim()
          };
        } else if (currentSuggestion) {
          // 继续添加到当前建议的内容
          currentSuggestion.content += ' ' + line.trim();
        }
      }
      
      // 添加最后一个建议
      if (currentSuggestion) {
        suggestions.push(currentSuggestion);
      }
    }
    
    // 如果两种方法都没有找到建议，返回整个内容作为一个建议
    if (suggestions.length === 0) {
      // 将整个内容作为一个建议返回
      suggestions.push({
        title: "建议",
        content: content.trim()
      });
    }
    
    return suggestions;
    
  } catch (error) {
    console.error('解析AI建议失败:', error);
    return [{
      title: "内容解析错误",
      content: "AI返回的内容无法正确解析。原始内容: " + content.substring(0, 100) + "..."
    }];
  }
}

/**
 * 获取仪表盘的智能建议
 * @param {boolean} forceRefresh - 是否强制刷新（忽略缓存）
 * @returns {Promise<Array>} - 仪表盘建议数组
 */
export async function getDashboardSuggestions(forceRefresh = false) {
  try {
    // 检查缓存
    if (!forceRefresh && suggestionsCache[ScenarioType.DASHBOARD_SUGGESTION]) {
      console.log('使用缓存的仪表盘建议');
      return suggestionsCache[ScenarioType.DASHBOARD_SUGGESTION];
    }
    
    // 如果没有缓存且不是强制刷新模式，直接返回空数组
    if (!forceRefresh) {
      console.log('非强制刷新模式，且无缓存，返回空数组');
      return [];
    }
    
    // 收集相关数据
    // 1. 获取所有任务 (executeFunction('get_today_tasks') now returns all tasks)
    const allTasks = await executeFunction('get_today_tasks');
    
    // 2. 获取所有习惯
    const habits = await executeFunction('get_all_habits');
    
    // 3. 获取当前时间
    const timeInfo = await executeFunction('get_current_time', { format: 'full' });
    const todayDateStr = timeService.getDateString();

    // 4. 新增：获取用户工作习惯
    const userWorkHabits = await executeFunction('get_user_work_habits');
    console.log('获取到的用户工作习惯:', userWorkHabits);

    // 5. 筛选相关任务
    let relevantTasks = [];
    if (Array.isArray(allTasks)) {
      relevantTasks = allTasks.filter(task => {
        if (task.completed) {
          // 如果任务已完成，检查完成时间是否在过去24小时内，如果是，则仍可能相关
          if (task.completedAt) {
            const completedDate = new Date(task.completedAt);
            const now = new Date();
            const hoursSinceCompletion = (now - completedDate) / (1000 * 60 * 60);
            if (hoursSinceCompletion <= 24) {
              return true;
            }
          }
          return false; // 默认不包括已完成很久的任务
        }

        // 未完成的任务：
        // - 今天到期
        if (task.dueDate === todayDateStr) {
          return true;
        }
        // - 未来7天内到期
        if (task.dueDate) {
          const dueDate = new Date(task.dueDate);
          const today = new Date(todayDateStr);
          const sevenDaysFromNow = new Date(today);
          sevenDaysFromNow.setDate(today.getDate() + 7);
          if (dueDate >= today && dueDate <= sevenDaysFromNow) {
            return true;
          }
        }
        // - 高优先级任务 (即使日期较远也可能相关，除非已完成)
        if (task.priority === 'high') {
          return true;
        }
        return false;
      });
    }
    
    // 整合数据
    const data = {
      tasks: relevantTasks, // 使用筛选后的任务
      habits: Array.isArray(habits) ? habits : [],
      workHabits: userWorkHabits || {}, // 添加工作习惯数据
      currentDate: timeInfo?.date || '',
      currentTime: timeInfo?.time || ''
    };
    
    // 调用通用方法获取建议
    return await getEmbeddedAiContent(ScenarioType.DASHBOARD_SUGGESTION, data, forceRefresh);
    
  } catch (error) {
    console.error('获取仪表盘建议失败:', error);
    return [
      {
        title: "暂无个性化建议",
        content: "我们目前无法生成个性化建议。请确保您已添加任务和习惯数据，系统将基于这些数据为您提供智能建议。"
      }
    ];
  }
}

/**
 * 获取笔记助手建议
 * @param {boolean} forceRefresh - 是否强制刷新（忽略缓存）
 * @returns {Promise<Array>} - 笔记助手建议数组
 */
export async function getNoteAssistantSuggestions(forceRefresh = false) {
  try {
    // 检查缓存
    if (!forceRefresh && suggestionsCache[ScenarioType.NOTE_ASSISTANT]) {
      console.log('使用缓存的笔记助手建议');
      return suggestionsCache[ScenarioType.NOTE_ASSISTANT];
    }
    
    // 如果没有缓存且不是强制刷新模式，直接返回空数组
    if (!forceRefresh) {
      console.log('非强制刷新模式，且无笔记助手缓存，返回空数组');
      return [];
    }
    
    // 收集相关数据
    // 1. 获取最近笔记
    const notes = await executeFunction('get_recent_notes', { limit: 5 });
    
    // 2. 获取标签统计
    const allNotes = await executeFunction('get_recent_notes', { limit: 100 });
    const tagCounts = {};
    
    // 计算标签统计
    if (Array.isArray(allNotes)) {
      allNotes.forEach(note => {
        if (Array.isArray(note.tags)) {
          note.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        }
      });
    }
    
    const tagStats = Object.keys(tagCounts).map(tag => ({
      name: tag,
      count: tagCounts[tag]
    }));
    
    // 整合数据
    const data = {
      notes: Array.isArray(notes) ? notes : [],
      tagStats: tagStats
    };
    
    // 调用通用方法获取建议
    return await getEmbeddedAiContent(ScenarioType.NOTE_ASSISTANT, data, forceRefresh);
    
  } catch (error) {
    console.error('获取笔记助手建议失败:', error);
    return [
      {
        title: "暂无笔记建议",
        content: "我们目前无法生成笔记相关的建议。请确保您已创建一些笔记，系统将基于您的笔记内容提供智能建议。"
      }
    ];
  }
} 