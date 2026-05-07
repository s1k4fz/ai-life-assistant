/**
 * 笔记服务
 * 提供笔记的CRUD操作，通过本地JSON文件实现数据持久化
 */
import { v4 as uuidv4 } from 'uuid';

// 获取笔记数据文件的绝对路径
const getNotesFilePath = async () => {
  try {
    // 开发环境：仍然使用项目中的 JSON 文件，方便调试
    if (process.env.NODE_ENV === 'development') {
      console.log('开发环境，使用本地 notes.json');
      return 'src/data/notes.json';
    }

    // 生产环境：使用用户数据目录，确保具有写入权限
    if (window.electronAPI && window.electronAPI.getUserDataPath) {
      const userDataPath = await window.electronAPI.getUserDataPath();
      const filePath = `${userDataPath}/notes.json`;
      console.log('生产环境，使用用户数据目录 notes.json:', filePath);
      return filePath;
    }

    // 回退方案：若未能获取用户数据目录，尝试应用目录同级可写位置
    if (window.electronAPI && window.electronAPI.getAppPath) {
      const appRoot = await window.electronAPI.getAppPath();
      // 写入应用根目录旁边的文件夹，而非 resources 内只读 asar
      const pathParts = appRoot.split(/[/\\]/).filter(Boolean);
      pathParts.pop(); // 移除 app.asar 或 app 目录
      const baseDir = pathParts.join('/') || '.';
      const filePath = `${baseDir}/notes.json`;
      console.warn('无法获取用户数据目录，退回至应用同级目录:', filePath);
      return filePath;
    }

    // 最后的回退
    console.warn('未能确定适当的笔记文件路径，使用默认相对路径');
    return 'notes.json';
  } catch (error) {
    console.error('获取笔记文件路径失败:', error);
    return 'notes.json';
  }
};

/**
 * 获取笔记列表
 * 使用最简单直接的方式，避免复杂处理
 */
const getNotes = async () => {
  try {
    const notesFilePath = await getNotesFilePath();
    console.log('读取笔记文件:', notesFilePath);
    
    // 读取JSON文件
    const result = await window.electronAPI.readJsonFile(notesFilePath);
    console.log('读取结果:', result);
    
    // 如果读取结果中有notes数组，则返回；否则返回空数组
    if (result && Array.isArray(result.notes)) {
      return result.notes;
    }
    
    // 默认返回空数组
    return [];
  } catch (error) {
    console.error('读取笔记失败:', error);
    return []; // 出错时返回空数组
  }
};

/**
 * 保存笔记列表
 * 使用最简单直接的方式，避免复杂处理
 */
const saveNotes = async (notes) => {
  try {
    const notesFilePath = await getNotesFilePath();
    console.log('保存笔记到文件:', notesFilePath);
    
    // 确保notes是普通数组
    let normalizedNotes = [];
    
    // 简单复制每个笔记对象的基本属性
    if (Array.isArray(notes)) {
      normalizedNotes = notes.map(note => ({
        id: note.id || '',
        title: note.title || '',
        content: note.content || '',
        tags: Array.isArray(note.tags) ? [...note.tags] : [],
        createdAt: note.createdAt || new Date().toISOString(),
        updatedAt: note.updatedAt || new Date().toISOString()
      }));
    }
    
    // 构造要保存的数据对象
    const data = { notes: normalizedNotes };
    console.log('保存的数据:', JSON.stringify(data).substring(0, 200) + '...');
    
    // 保存到JSON文件
    const success = await window.electronAPI.writeJsonFile(notesFilePath, data);
    
    if (success) {
      console.log('笔记保存成功');
      
      // 保存后验证文件
      try {
        const verifyData = await window.electronAPI.readJsonFile(notesFilePath);
        console.log('验证文件内容:', verifyData);
        
        if (verifyData && Array.isArray(verifyData.notes)) {
          console.log('文件验证成功，包含', verifyData.notes.length, '条笔记');
        } else {
          console.error('文件验证失败，未找到有效的笔记数据');
        }
      } catch (verifyError) {
        console.error('验证文件失败:', verifyError);
      }
    } else {
      console.error('笔记保存失败');
    }
    
    return success;
  } catch (error) {
    console.error('保存笔记错误:', error);
    return false;
  }
};

export default {
  /**
   * 获取所有笔记
   */
  async getAllNotes() {
    return await getNotes();
  },

  /**
   * 获取一条笔记
   */
  async getNote(id) {
    const notes = await getNotes();
    return notes.find(note => note.id === id) || null;
  },

  /**
   * 添加新笔记
   */
  async addNote(noteData) {
    try {
      // 读取现有笔记
      const notes = await getNotes();
      console.log('当前笔记数量:', notes.length);
      
      // 确保noteData是普通对象
      const simpleNoteData = {
        title: (noteData && noteData.title) || '',
        content: (noteData && noteData.content) || '',
        tags: Array.isArray(noteData && noteData.tags) ? 
          [...noteData.tags] : // 如果是数组，复制一份
          [] // 否则使用空数组
      };
      
      // 创建新笔记
      const now = new Date().toISOString();
      const newNote = {
        ...simpleNoteData,
        id: uuidv4(), // 生成唯一ID
        createdAt: now,
        updatedAt: now
      };
      console.log('新建笔记:', newNote);
      
      // 添加到笔记列表
      notes.push(newNote);
      
      // 保存到文件
      const saveSuccess = await saveNotes(notes);
      console.log('保存结果:', saveSuccess);
      
      if (!saveSuccess) {
        throw new Error('保存笔记失败');
      }
      
      return newNote;
    } catch (error) {
      console.error('添加笔记失败:', error);
      throw error; // 抛出错误以便调用者处理
    }
  },

  /**
   * 更新笔记
   */
  async updateNote(id, noteData) {
    try {
      // 读取现有笔记
      const notes = await getNotes();
      const index = notes.findIndex(note => note.id === id);
      
      if (index === -1) {
        console.log('找不到ID为', id, '的笔记');
        return null;
      }
      
      // 确保noteData是普通对象
      const simpleNoteData = {
        title: (noteData && noteData.title) || '',
        content: (noteData && noteData.content) || '',
        tags: Array.isArray(noteData && noteData.tags) ? 
          [...noteData.tags] : 
          []
      };
      
      // 更新笔记
      const now = new Date().toISOString();
      notes[index] = {
        ...notes[index], // 保留原有属性
        ...simpleNoteData, // 更新属性
        updatedAt: now // 更新时间
      };
      
      // 保存到文件
      const saveSuccess = await saveNotes(notes);
      
      if (!saveSuccess) {
        throw new Error('保存笔记失败');
      }
      
      return notes[index];
    } catch (error) {
      console.error('更新笔记失败:', error);
      throw error;
    }
  },

  /**
   * 删除笔记
   */
  async deleteNote(id) {
    try {
      // 读取现有笔记
      const notes = await getNotes();
      const newNotes = notes.filter(note => note.id !== id);
      
      if (newNotes.length === notes.length) {
        console.log('找不到要删除的笔记:', id);
        return false;
      }
      
      // 保存到文件
      return await saveNotes(newNotes);
    } catch (error) {
      console.error('删除笔记失败:', error);
      return false;
    }
  },

  /**
   * 获取最近的笔记
   */
  async getRecentNotes(limit = 5) {
    try {
      const notes = await getNotes();
      console.log('获取最近笔记, 当前笔记数量:', notes.length);
      
      if (notes.length === 0) {
        console.log('没有找到任何笔记');
      }
      
      return notes
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, limit);
    } catch (error) {
      console.error('获取最近笔记失败:', error);
      return [];
    }
  },

  /**
   * 根据标题获取笔记
   * @param {string} title - 笔记标题
   * @returns {Object|null} 匹配的笔记或null
   */
  async getNoteByTitle(title) {
    try {
      if (!title || typeof title !== 'string') {
        console.error('无效的笔记标题:', title);
        return null;
      }
      
      const notes = await getNotes();
      console.log(`查找标题为 "${title}" 的笔记，当前共有${notes.length}条笔记`);
      
      // 尝试精确匹配标题
      let note = notes.find(note => note.title === title);
      
      // 如果没有精确匹配，尝试不区分大小写的匹配
      if (!note) {
        console.log('未找到精确匹配的笔记，尝试不区分大小写匹配');
        const titleLower = title.toLowerCase();
        note = notes.find(note => note.title && note.title.toLowerCase() === titleLower);
      }
      
      // 尝试部分匹配（如果用户可能只记得标题的一部分）
      if (!note) {
        console.log('未找到完全匹配的笔记，尝试部分匹配');
        const titleLower = title.toLowerCase();
        // 找出标题包含查询词的笔记
        const matchingNotes = notes.filter(note => 
          note.title && note.title.toLowerCase().includes(titleLower)
        );
        
        if (matchingNotes.length === 1) {
          // 如果只有一个部分匹配的结果，就返回它
          note = matchingNotes[0];
          console.log(`找到部分匹配的笔记: ${note.title}`);
        } else if (matchingNotes.length > 1) {
          // 如果有多个匹配结果，返回标题最短的那个（假设它是最精确的匹配）
          note = matchingNotes.reduce((best, current) => 
            (current.title.length < best.title.length) ? current : best
          , matchingNotes[0]);
          console.log(`找到多个匹配，选择最接近的: ${note.title}`);
        }
      }
      
      if (note) {
        console.log('找到匹配的笔记:', note.id);
        console.log('笔记内容长度:', note.content?.length || 0);
        return note;
      } else {
        console.log('未找到匹配的笔记');
        return null;
      }
    } catch (error) {
      console.error('根据标题获取笔记失败:', error);
      return null;
    }
  },

  /**
   * 根据标签获取笔记
   */
  async getNotesByTag(tag) {
    try {
      const notes = await getNotes();
      return notes.filter(note => note.tags && note.tags.includes(tag));
    } catch (error) {
      console.error('按标签获取笔记失败:', error);
      return [];
    }
  },

  /**
   * 获取所有笔记标签及其数量
   */
  async getTagStats() {
    try {
      const notes = await getNotes();
      const tagStats = {};
      
      // 统计每个标签的数量
      notes.forEach(note => {
        if (note.tags && Array.isArray(note.tags)) {
          note.tags.forEach(tag => {
            tagStats[tag] = (tagStats[tag] || 0) + 1;
          });
        }
      });
      
      // 转换为数组格式
      return Object.entries(tagStats).map(([name, count]) => ({ name, count }));
    } catch (error) {
      console.error('获取标签统计失败:', error);
      return [];
    }
  },

  /**
   * 搜索笔记
   */
  async searchNotes(query) {
    if (!query || typeof query !== 'string' || query.trim() === '') {
      return [];
    }
    
    try {
      const notes = await getNotes();
      const queryLower = query.toLowerCase();
      
      return notes.filter(note => {
        return (
          (note.title && note.title.toLowerCase().includes(queryLower)) || 
          (note.content && note.content.toLowerCase().includes(queryLower)) ||
          (note.tags && Array.isArray(note.tags) && note.tags.some(tag => 
            tag.toLowerCase().includes(queryLower)
          ))
        );
      });
    } catch (error) {
      console.error('搜索笔记失败:', error);
      return [];
    }
  },
  
  /**
   * 导出笔记数据
   */
  async exportNotes() {
    try {
      const notes = await getNotes();
      return { notes };
    } catch (error) {
      console.error('导出笔记失败:', error);
      return { notes: [] };
    }
  },
  
  /**
   * 导入笔记数据
   */
  async importNotes(data) {
    try {
      if (!data || !Array.isArray(data.notes)) {
        return false;
      }
      
      // 保存导入的笔记
      return await saveNotes(data.notes);
    } catch (error) {
      console.error('导入笔记失败:', error);
      return false;
    }
  }
}; 