import { v4 as uuidv4 } from 'uuid';
import defaultWorkHabits from '../data/workHabits.json';

// 获取工作习惯数据文件路径
const getDataFilePath = async () => {
  try {
    // 使用相对于当前工作目录的文件路径，解决路径问题
    // 在Electron环境下，这通常是应用的根目录
    return 'src/data/workHabits.json';
  } catch (error) {
    console.error('获取应用路径失败，使用备用路径:', error);
    return 'src/data/workHabits.json';
  }
};

// 从文件获取工作习惯数据，如果没有则使用默认数据
export const getWorkHabits = async () => {
  try {
    const filePath = await getDataFilePath();
    console.log('正在读取工作习惯数据:', filePath);
    
    const data = await window.electronAPI.readJsonFile(filePath);
    console.log('读取到的数据:', data ? '成功' : '为空');
    
    // 如果文件为空或不存在，使用默认数据并保存
    if (!data || Object.keys(data).length === 0) {
      console.log('使用默认工作习惯数据并保存到文件');
      await window.electronAPI.writeJsonFile(filePath, defaultWorkHabits);
      return defaultWorkHabits.workHabits;
    }
    
    return data.workHabits;
  } catch (error) {
    console.error('获取工作习惯数据失败:', error);
    // 尝试从localStorage恢复数据
    try {
      const savedData = localStorage.getItem('workHabits');
      if (savedData) {
        console.log('从localStorage恢复数据');
        return JSON.parse(savedData).workHabits;
      }
    } catch (localStorageError) {
      console.error('从localStorage恢复数据失败:', localStorageError);
    }
    return defaultWorkHabits.workHabits;
  }
};

// 更新工作习惯数据
export const updateWorkHabits = async (data) => {
  if (!data) {
    console.error('更新工作习惯数据失败: 数据为空');
    return false;
  }
  
  try {
    const filePath = await getDataFilePath();
    console.log('正在保存工作习惯数据到文件:', filePath);
    
    // 创建完整的数据对象
    const fullData = { workHabits: data };
    
    // 保存到文件
    const writeResult = await window.electronAPI.writeJsonFile(filePath, fullData);
    if (!writeResult) {
      console.error('写入文件失败');
      // 写入失败时仍然更新localStorage
      localStorage.setItem('workHabits', JSON.stringify(fullData));
      return false;
    }
    
    // 验证数据是否成功写入
    const verifyData = await window.electronAPI.readJsonFile(filePath);
    if (!verifyData || !verifyData.workHabits) {
      console.error('验证写入数据失败，可能写入不成功');
      localStorage.setItem('workHabits', JSON.stringify(fullData));
      return false;
    }
    
    // 成功写入，同时更新本地存储
    localStorage.setItem('workHabits', JSON.stringify(fullData));
    console.log('工作习惯数据保存成功，已验证写入');
    return true;
  } catch (error) {
    console.error('更新工作习惯数据失败:', error);
    // 失败时尝试存入localStorage作为备份
    try {
      localStorage.setItem('workHabits', JSON.stringify({ workHabits: data }));
      console.log('已保存到localStorage作为备份');
    } catch (localStorageError) {
      console.error('保存到localStorage失败:', localStorageError);
    }
    return false;
  }
};

// 更新特定类型的工作习惯项
export const updateHabitItem = async (itemType, itemId, itemData) => {
  try {
    const workHabits = await getWorkHabits();
    
    // 处理数组类型的项目
    if (Array.isArray(workHabits[itemType])) {
      const index = workHabits[itemType].findIndex(item => item.id === itemId);
      if (index !== -1) {
        workHabits[itemType][index] = { ...workHabits[itemType][index], ...itemData };
      }
    } 
    // 处理嵌套对象中的数组
    else if (typeof workHabits[itemType] === 'object') {
      Object.keys(workHabits[itemType]).forEach(key => {
        if (Array.isArray(workHabits[itemType][key])) {
          const index = workHabits[itemType][key].findIndex(item => item.id === itemId);
          if (index !== -1) {
            workHabits[itemType][key][index] = { ...workHabits[itemType][key][index], ...itemData };
          }
        }
      });
    }
    // 处理直接对象
    else {
      workHabits[itemType] = { ...workHabits[itemType], ...itemData };
    }
    
    return updateWorkHabits(workHabits);
  } catch (error) {
    console.error('更新习惯项失败:', error);
    return false;
  }
};

// 添加新的习惯项
export const addHabitItem = async (itemType, subType, newItem) => {
  try {
    const workHabits = await getWorkHabits();
    const itemWithId = { ...newItem, id: uuidv4() };
    
    // 处理直接数组
    if (Array.isArray(workHabits[itemType])) {
      workHabits[itemType].push(itemWithId);
    } 
    // 处理嵌套数组
    else if (subType && typeof workHabits[itemType] === 'object' && Array.isArray(workHabits[itemType][subType])) {
      workHabits[itemType][subType].push(itemWithId);
    }
    
    return updateWorkHabits(workHabits);
  } catch (error) {
    console.error('添加习惯项失败:', error);
    return false;
  }
};

// 删除习惯项
export const removeHabitItem = async (itemType, subType, itemId) => {
  try {
    const workHabits = await getWorkHabits();
    
    // 处理直接数组
    if (Array.isArray(workHabits[itemType])) {
      workHabits[itemType] = workHabits[itemType].filter(item => item.id !== itemId);
    } 
    // 处理嵌套数组
    else if (subType && typeof workHabits[itemType] === 'object' && Array.isArray(workHabits[itemType][subType])) {
      workHabits[itemType][subType] = workHabits[itemType][subType].filter(item => item.id !== itemId);
    }
    
    return updateWorkHabits(workHabits);
  } catch (error) {
    console.error('删除习惯项失败:', error);
    return false;
  }
};

// 导出工作习惯数据
export const exportWorkHabits = async () => {
  try {
    const workHabits = await getWorkHabits();
    const dataStr = JSON.stringify({ workHabits }, null, 2);
    return dataStr;
  } catch (error) {
    console.error('导出工作习惯数据失败:', error);
    return null;
  }
};

// 导入工作习惯数据
export const importWorkHabits = async (jsonData) => {
  try {
    const data = JSON.parse(jsonData);
    if (data && data.workHabits) {
      return updateWorkHabits(data.workHabits);
    }
    return false;
  } catch (error) {
    console.error('导入工作习惯数据失败:', error);
    return false;
  }
};

// 直接进行文件写入操作
export const manualSaveToFile = async (data) => {
  try {
    // 克隆数据以避免引用问题
    const clonedData = JSON.parse(JSON.stringify({ workHabits: data }));
    
    // 尝试不同的文件路径
    const filePaths = [
      'src/data/workHabits.json',
      'data/workHabits.json',
      './workHabits.json'
    ];
    
    let success = false;
    
    // 尝试每个路径
    for (const filePath of filePaths) {
      try {
        console.log(`尝试写入文件: ${filePath}`);
        const result = await window.electronAPI.writeJsonFile(filePath, clonedData);
        if (result) {
          console.log(`成功写入文件: ${filePath}`);
          success = true;
          break;
        }
      } catch (err) {
        console.error(`写入文件 ${filePath} 失败:`, err);
      }
    }
    
    if (!success) {
      console.error('所有路径尝试失败，回退到localStorage');
    }
    
    // 无论如何都更新localStorage
    localStorage.setItem('workHabits', JSON.stringify(clonedData));
    
    return success;
  } catch (error) {
    console.error('手动保存文件失败:', error);
    return false;
  }
}; 