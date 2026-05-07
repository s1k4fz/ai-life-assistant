// src/utils/conversationStorage.js

// 使用Electron暴露的API进行文件操作
const electronAPI = window.electronAPI;
const path = window.require ? window.require('path') : null;

// 初始内存存储
let inMemoryStore = {
  conversations: [],
  currentConversationId: null,
};

// 获取文件路径
function getFilePath() {
  try {
    // 在Electron环境中使用应用根目录
    return 'src/data/conversations.json';
  } catch (error) {
    console.error('获取文件路径失败:', error);
    return null;
  }
}

// 深度复制对象，确保消息对象能被正确序列化
function deepCopy(obj) {
  try {
    return JSON.parse(JSON.stringify(obj));
  } catch (error) {
    console.error('对象深拷贝失败:', error);
    // 如果无法深拷贝，尝试手动创建一个简化版本
    if (Array.isArray(obj)) {
      return obj.map(item => {
        if (typeof item === 'object' && item !== null) {
          const simplifiedItem = {};
          // 只复制基本属性
          for (const key in item) {
            if (typeof item[key] !== 'function' && typeof item[key] !== 'symbol') {
              simplifiedItem[key] = item[key];
            }
          }
          return simplifiedItem;
        }
        return item;
      });
    }
    return obj;
  }
}

// 从文件加载会话数据
async function _loadConversationsFromFile() {
  try {
    const filePath = getFilePath();
    if (!filePath) return deepCopy(inMemoryStore);
    
    // 使用electron API读取文件
    if (electronAPI && electronAPI.readJsonFile) {
      const data = await electronAPI.readJsonFile(filePath);
      
      if (!data || Object.keys(data).length === 0) {
        // 文件为空或不存在，使用默认值并创建文件
        await _saveConversationsToFile(inMemoryStore);
        return deepCopy(inMemoryStore);
      }
      
      // 验证数据结构
      if (data.conversations) {
        inMemoryStore = data; // 更新内存存储
        return data;
      } else {
        console.warn('读取的JSON文件格式不正确，使用默认结构');
        await _saveConversationsToFile(inMemoryStore);
        return deepCopy(inMemoryStore);
      }
    } else {
      console.error('Electron API 不可用');
      return deepCopy(inMemoryStore);
    }
  } catch (error) {
    console.error('读取会话文件失败:', error);
    return deepCopy(inMemoryStore);
  }
}

// 清理消息对象，移除无法序列化的属性
function sanitizeMessages(messages) {
  return messages.map(msg => {
    const cleanMsg = {
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp
    };
    
    // 保留reasoning相关属性
    if (msg.reasoning_content) {
      cleanMsg.reasoning_content = msg.reasoning_content;
    }
    if (typeof msg.showReasoning === 'boolean') {
      cleanMsg.showReasoning = msg.showReasoning;
    }
    
    // 保留错误标记
    if (msg.isError) {
      cleanMsg.isError = true;
    }
    
    // 保留工具调用信息
    if (msg.toolCallInfo) {
      cleanMsg.toolCallInfo = msg.toolCallInfo;
    }
    
    // 保留工具调用信息数组
    if (msg.toolCallInfos && Array.isArray(msg.toolCallInfos)) {
      cleanMsg.toolCallInfos = msg.toolCallInfos.map(info => ({
        ...info,
        // 确保保留isFinalResult标志
        isFinalResult: info.isFinalResult === true ? true : undefined
      }));
    }
    
    // 保留最后调用的函数信息
    if (msg.lastFunction) {
      cleanMsg.lastFunction = msg.lastFunction;
    }
    
    // 保留笔记结果
    if (msg.noteResult) {
      cleanMsg.noteResult = msg.noteResult;
    }
    
    return cleanMsg;
  });
}

// 保存会话数据到文件
async function _saveConversationsToFile(data) {
  try {
    const filePath = getFilePath();
    if (!filePath) {
      console.error('无法获取文件路径');
      inMemoryStore = deepCopy(data); // 仅更新内存
      return;
    }

    // 创建数据的安全副本
    const safeData = deepCopy(data);
    
    // 确保每个对话的消息都被正确清理
    if (safeData.conversations && Array.isArray(safeData.conversations)) {
      safeData.conversations.forEach(conv => {
        if (conv.messages && Array.isArray(conv.messages)) {
          conv.messages = sanitizeMessages(conv.messages);
        }
      });
    }
    
    // 使用electron API写入文件
    if (electronAPI && electronAPI.writeJsonFile) {
      const result = await electronAPI.writeJsonFile(filePath, safeData);
      if (result) {
        inMemoryStore = deepCopy(safeData); // 更新内存存储
      } else {
        console.error('会话数据保存失败');
        inMemoryStore = deepCopy(safeData); // 仅更新内存
      }
    } else {
      console.error('Electron API 不可用');
      inMemoryStore = deepCopy(safeData); // 仅更新内存
    }
  } catch (error) {
    console.error('保存会话文件失败:', error);
    console.error(error.stack); // 打印完整错误堆栈
    inMemoryStore = deepCopy(data); // 仅更新内存
  }
}

export const ConversationStorage = {
  _initialized: false,
  
  async _ensureInitialized() {
    if (!this._initialized) {
      try {
        await _loadConversationsFromFile(); // 初始化时加载文件
        this._initialized = true;
      } catch (error) {
        console.error('初始化会话存储失败:', error);
        this._initialized = true; // 即使失败也标记为已初始化，避免重复尝试
      }
    }
  },

  async getAllConversations() {
    await this._ensureInitialized();
    return _loadConversationsFromFile();
  },

  async getConversation(id) {
    const data = await this.getAllConversations();
    return data.conversations.find(conv => conv.id === id) || null;
  },

  async getCurrentConversation() {
    const data = await this.getAllConversations();
    if (!data.currentConversationId) {
        if (data.conversations.length > 0) {
            // 如果没有当前ID，但存在会话，将最后一个设为当前会话
            const lastConversation = data.conversations[data.conversations.length - 1];
            data.currentConversationId = lastConversation.id;
            await _saveConversationsToFile(data); // 持久化此更改
            return lastConversation;
        }
        return null;
    }
    // 确保返回的是有效对话
    const currentConv = data.conversations.find(conv => conv.id === data.currentConversationId);
    if (!currentConv && data.conversations.length > 0) {
        // 如果指定的当前对话ID无效但有其他对话，使用最后一个对话
        const lastConversation = data.conversations[data.conversations.length - 1];
        data.currentConversationId = lastConversation.id;
        await _saveConversationsToFile(data); // 持久化此更改
        return lastConversation;
    }
    return currentConv || null;
  },
  
  async createConversation(title = '新对话', mode = 'default') {
    await this._ensureInitialized();
    const data = await _loadConversationsFromFile();
    const id = 'conv-' + Date.now();
    const now = new Date().toISOString();
    const newConversation = {
      id,
      title: title || this.generateTitle(null, mode), // 使用传入的标题或者生成默认标题
      createdAt: now,
      updatedAt: now,
      mode,
      messages: []
    };
    
    data.conversations.push(newConversation);
    data.currentConversationId = id;
    
    try {
      await _saveConversationsToFile(data);
      return newConversation;
    } catch (error) {
      console.error('创建对话时保存失败:', error);
      // 即使保存失败也返回新创建的对话，避免用户体验中断
      return newConversation;
    }
  },

  async updateConversation(id, messages, currentMode, options = {}) {
    if (!id) {
      console.error('更新对话失败: 无效的对话ID');
      return null;
    }

    await this._ensureInitialized();
    
    // 确保获取最新数据
    const data = await _loadConversationsFromFile();
    let conversation = data.conversations.find(conv => conv.id === id);
    
    if (!conversation) {
      console.error(`未找到ID为 ${id} 的对话`);
      return null;
    }
    
    // 清理并保存消息数据
    conversation.messages = sanitizeMessages(messages);
    conversation.updatedAt = new Date().toISOString();
    conversation.mode = currentMode;
    
    // 保存自定义选项
    if (options) {
      // 如果是自定义模式，保存自定义提示词
      if (currentMode === 'custom' && options.customPrompt) {
        conversation.customPrompt = options.customPrompt;
      }
      
      // 添加其他可能的选项
      Object.keys(options).forEach(key => {
        if (key !== 'customPrompt') { // 排除已处理的
          conversation[key] = options[key];
        }
      });
    }
    
    const firstUserMsg = messages.find(msg => msg.role === 'user');
    if (firstUserMsg && (conversation.title === '新对话' || conversation.title.startsWith('新对话 @'))) {
      conversation.title = this.generateTitle(firstUserMsg.content);
    } else if (!firstUserMsg && messages.length > 0 && conversation.title === '新对话') {
      // 如果只有系统/助手消息，使用模式生成标题
      conversation.title = this.generateTitle(null, currentMode);
    }

    try {
      // 保存整个数据结构
      await _saveConversationsToFile(data);
      return conversation;
    } catch (error) {
      console.error('更新对话时保存失败:', error);
      // 即使保存失败也返回更新后的对话对象，避免用户体验中断
      return conversation;
    }
  },

  async deleteConversation(id) {
    if (!id) {
      console.error('删除对话失败: 无效的对话ID');
      return false;
    }

    await this._ensureInitialized();
    try {
      const data = await _loadConversationsFromFile();
      const initialLength = data.conversations.length;
      
      data.conversations = data.conversations.filter(conv => conv.id !== id);
      
      if (data.conversations.length < initialLength) { // 如果有会话被删除
        if (data.currentConversationId === id) {
          data.currentConversationId = data.conversations.length > 0 ? 
            data.conversations[data.conversations.length - 1].id : null;
        }
        await _saveConversationsToFile(data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('删除对话时出错:', error);
      return false;
    }
  },

  async setCurrentConversationId(id) {
    if (!id) {
      console.error('设置当前对话ID失败: 无效的ID');
      return false;
    }

    await this._ensureInitialized();
    try {
      const data = await _loadConversationsFromFile();
      // 验证ID是否存在
      const exists = data.conversations.some(conv => conv.id === id);
      if (!exists) {
        console.error(`设置当前对话ID失败: ID ${id} 不存在`);
        return false;
      }
      
      data.currentConversationId = id;
      await _saveConversationsToFile(data);
      return true;
    } catch (error) {
      console.error('设置当前对话ID时出错:', error);
      return false;
    }
  },
  
  generateTitle(content, mode) {
    if (content) {
      return content.length <= 9 ? content : content.substring(0, 8) + '...';
    }
    // 不再使用模式作为标题后缀
    return '新对话';
  },

  // 用于调试
  async debug() {
    console.log('=========== 对话存储调试信息 ===========');
    const data = await this.getAllConversations();
    console.log('所有对话:', data.conversations.length);
    console.log('当前对话ID:', data.currentConversationId);
    if (data.conversations.length > 0) {
      console.log('最新对话:', data.conversations[data.conversations.length - 1]);
    }
    console.log('========================================');
  }
}; 