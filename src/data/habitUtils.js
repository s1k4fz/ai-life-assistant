/**
 * 习惯管理工具函数
 * 处理习惯数据的CRUD操作、状态更新、数据持久化等功能
 */
import { v4 as uuidv4 } from 'uuid';
// 不再使用path模块，直接构造路径

// 存储键名，用于标识习惯数据文件
const HABITS_KEY = 'habits';
export { HABITS_KEY };

// 习惯数据文件路径
const getHabitsFilePath = () => {
  const isDev = process.env.NODE_ENV === 'development';
  let dataPath;
  
  if (isDev) {
    // 开发环境下，使用固定的习惯文件路径
    dataPath = './src/data/habits.json';
  } else {
    // 生产环境下，使用用户数据目录
    const appDataPath = window.electronAPI.getStoreValue('appDataPath') || '';
    dataPath = appDataPath + '/habits.json';
  }
  
  console.log('习惯数据文件路径:', dataPath);
  return dataPath;
};

// 获取所有习惯数据（内部函数）
async function getHabits() {
  try {
    // 从JSON文件读取习惯数据
    const habitsFilePath = getHabitsFilePath();
    console.log('尝试从文件读取习惯数据:', habitsFilePath);
    
    const jsonData = await window.electronAPI.readJsonFile(habitsFilePath);
    console.log('从文件获取的习惯数据:', jsonData);
    
    // 解析习惯数据
    let habits = [];
    
    if (jsonData && jsonData.habits && Array.isArray(jsonData.habits)) {
      habits = jsonData.habits;
    } else {
      console.log('未找到有效习惯数据，创建默认数据');
      habits = getDefaultHabits();
      // 立即保存默认数据到文件
      await saveHabits(habits);
    }
    
    // 更新习惯数据（检查是否需要重置今日状态）
    const updatedHabits = updateHabitsStatus(habits);
    
    return updatedHabits;
  } catch (error) {
    console.error('读取习惯数据失败:', error);
    // 如果出现错误，返回默认习惯数据
    const defaultHabits = getDefaultHabits();
    return defaultHabits;
  }
}

// 获取默认习惯数据
function getDefaultHabits() {
  return [
    {
      id: 1,
      name: '早起冥想',
      icon: 'self_improvement',
      description: '每天早上起床后进行10分钟冥想',
      streak: 8,
      bestStreak: 15,
      completedToday: true,
      lastCompletedDate: getToday(),
      lastCompletedDaysAgo: 0,
      frequency: 'daily',
      category: 'health',
      history: generateDefaultHistory(15, 0.8),
      totalCompleted: 42,
      totalDays: 50,
      createdAt: new Date().toISOString()
    },
    {
      id: 2,
      name: '阅读半小时',
      icon: 'menu_book',
      description: '每天阅读30分钟',
      streak: 3,
      bestStreak: 12,
      completedToday: false,
      lastCompletedDate: getYesterday(),
      lastCompletedDaysAgo: 1,
      frequency: 'workdays',
      category: 'learning',
      history: generateDefaultHistory(14, 0.7),
      totalCompleted: 35,
      totalDays: 45,
      createdAt: new Date().toISOString()
    },
    {
      id: 3,
      name: '每天5000步',
      icon: 'directions_run',
      description: '每天行走至少5000步',
      streak: 5,
      bestStreak: 20,
      completedToday: true,
      lastCompletedDate: getToday(),
      lastCompletedDaysAgo: 0,
      frequency: 'daily',
      category: 'health',
      history: generateDefaultHistory(14, 0.75),
      totalCompleted: 38,
      totalDays: 45,
      createdAt: new Date().toISOString()
    }
  ];
}

// 保存习惯数据
async function saveHabits(habits) {
  try {
    const habitsFilePath = getHabitsFilePath();
    console.log('保存习惯数据到文件:', habitsFilePath);
    
    // 创建符合habits.json格式的数据结构
    const habitsData = {
      habits: habits
    };
    
    // 通过IPC调用保存到文件
    const success = await window.electronAPI.writeJsonFile(habitsFilePath, habitsData);
    
    if (success) {
      console.log('习惯数据已成功保存到文件');
    } else {
      console.error('保存习惯数据失败');
    }
    
    return success;
  } catch (error) {
    console.error('保存习惯数据失败:', error);
    return false;
  }
}

// 导出saveHabits函数
export { saveHabits };

/**
 * 从JSON文件导入习惯数据
 * @param {Object} jsonData 包含habits数组的JSON对象
 * @returns {boolean} 导入成功返回true，否则返回false
 */
export async function importHabitsFromJson(jsonData) {
  try {
    if (!jsonData || !jsonData.habits || !Array.isArray(jsonData.habits)) {
      console.error('导入数据格式错误，缺少habits数组');
      return false;
    }
    
    // 验证数据结构
    const habits = jsonData.habits;
    const isValid = habits.every(habit => 
      habit.id && 
      habit.name && 
      typeof habit.streak === 'number'
    );
    
    if (!isValid) {
      console.error('导入数据结构不完整');
      return false;
    }
    
    // 处理数据，确保所有必要字段都存在
    const processedHabits = habits.map(habit => ({
      id: habit.id,
      name: habit.name,
      icon: habit.icon || 'check_circle',
      description: habit.description || '',
      streak: habit.streak || 0,
      bestStreak: habit.bestStreak || 0,
      completedToday: habit.completedToday || false,
      lastCompletedDate: habit.lastCompletedDate || '',
      lastCompletedDaysAgo: habit.lastCompletedDaysAgo || 0,
      frequency: habit.frequency || 'daily',
      category: habit.category || 'health',
      history: habit.history || [],
      totalCompleted: habit.totalCompleted || 0,
      totalDays: habit.totalDays || 0,
      createdAt: habit.createdAt || new Date().toISOString()
    }));
    
    // 保存到文件
    const success = await saveHabits(processedHabits);
    return success;
  } catch (error) {
    console.error('导入习惯数据失败:', error);
    return false;
  }
}

/**
 * 获取习惯数据用于导出
 * @returns {Object} 包含habits数组的对象
 */
export async function exportHabitsToJson() {
  const habits = await getAllHabits();
  return { habits };
}

// 对外暴露的获取所有习惯数据的函数
export async function getAllHabits() {
  return await getHabits();
}

/**
 * 更新习惯状态
 * @param {Array} habits 习惯数据数组
 * @returns {Array} 更新后的习惯数据
 */
function updateHabitsStatus(habits) {
  const today = getToday();
  let hasChanges = false;

  const updatedHabits = habits.map(habit => {
    // 如果最后完成日期不是今天且已标记为今天完成，则重置状态
    if (habit.lastCompletedDate !== today && habit.completedToday) {
      hasChanges = true;
      
      // 计算上次完成距今天数
      const lastCompletedDate = new Date(habit.lastCompletedDate);
      const todayDate = new Date(today);
      const timeDiff = todayDate.getTime() - lastCompletedDate.getTime();
      const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
      
      // 判断是否需要重置连续天数
      let newStreak = habit.streak;
      if (daysDiff > 1) {
        // 如果间隔超过1天，重置连续天数
        newStreak = 0;
      }
      
      return {
        ...habit,
        completedToday: false,
        lastCompletedDaysAgo: daysDiff,
        streak: newStreak
      };
    }
    return habit;
  });

  // 如果有变更，保存数据
  if (hasChanges) {
    saveHabits(updatedHabits);
  }

  return updatedHabits;
}

/**
 * 根据ID获取习惯
 * @param {number} id 习惯ID
 * @returns {Object|null} 习惯对象，未找到则返回null
 */
export async function getHabitById(id) {
  const parsedId = parseInt(id, 10);
  const habits = await getAllHabits();
  return habits.find(h => h.id === parsedId) || null;
}

/**
 * 添加新习惯
 * @param {Object} habitData 习惯数据
 * @returns {Object|null} 添加成功返回新习惯对象，失败返回null
 */
export async function addHabit(habitData) {
  try {
    // 获取所有习惯
    const habits = await getAllHabits();
    
    // 生成新ID
    const newId = habits.length > 0 ? Math.max(...habits.map(h => h.id)) + 1 : 1;
    
    // 获取今天的日期
    const today = getToday();
    
    // 创建新习惯对象
    const newHabit = {
      id: newId,
      name: habitData.name,
      icon: habitData.icon || 'check_circle',
      description: habitData.description || '',
      streak: 0,
      bestStreak: 0,
      completedToday: false,
      lastCompletedDate: '',
      lastCompletedDaysAgo: 0,
      frequency: 'daily', // 固定使用"每天"频率
      category: habitData.category || 'health',
      duration: habitData.duration || 21, // 添加习惯持续时间，默认21天
      history: generateDefaultHistory(14, 0),
      totalCompleted: 0,
      totalDays: 0,
      createdAt: new Date().toISOString()
    };
    
    // 确保第一天的记录是今天
    if (newHabit.history.length > 0) {
      newHabit.history[0].date = formatDate(today);
    }
    
    // 添加到习惯列表
    habits.push(newHabit);
    
    // 保存习惯数据
    await saveHabits(habits);
    
    return newHabit;
  } catch (error) {
    console.error('添加习惯失败:', error);
    return null;
  }
}

/**
 * 更新习惯
 * @param {Object} habitData 更新的习惯数据
 * @returns {Object|null} 更新后的习惯对象，未找到则返回null
 */
export async function updateHabit(habitData) {
  try {
    console.log('updateHabit接收到的数据:', habitData);
    const parsedId = parseInt(habitData.id, 10);
    console.log('解析后的ID:', parsedId);
    
    // 如果ID无效，返回null
    if (isNaN(parsedId) || parsedId <= 0) {
      console.error('无效的习惯ID:', habitData.id);
      return null;
    }
    
    const habits = await getAllHabits();
    console.log('当前所有习惯:', habits);
    
    const index = habits.findIndex(h => h.id === parsedId);
    console.log('找到习惯的索引:', index);
    
    if (index === -1) {
      console.error('找不到ID为', parsedId, '的习惯');
      return null;
    }
    
    const existingHabit = habits[index];
    
    // 更新习惯数据，保留原有状态相关的字段
    const updatedHabit = {
      ...existingHabit,              // 首先复制原有习惯的所有字段
      name: habitData.name,          // 更新习惯名称
      icon: habitData.icon || existingHabit.icon,
      description: habitData.description || existingHabit.description,
      category: habitData.category || existingHabit.category,
      duration: habitData.duration || existingHabit.duration || 21, // 确保有持续天数
      id: parsedId,                  // 确保ID不变
      createdAt: existingHabit.createdAt // 保持创建日期不变
    };
    
    console.log('更新后的习惯数据:', updatedHabit);
    
    // 更新习惯列表
    habits[index] = updatedHabit;
    
    // 保存到文件
    await saveHabits(habits);
    console.log('已保存更新后的所有习惯');
    
    return updatedHabit;
  } catch (error) {
    console.error('更新习惯失败:', error);
    return null;
  }
}

/**
 * 删除习惯
 * @param {number} habitId 习惯ID
 * @returns {boolean} 删除成功返回true，失败返回false
 */
export async function deleteHabit(habitId) {
  try {
    // 获取所有习惯
    const habits = await getAllHabits();
    
    // 过滤掉要删除的习惯
    const updatedHabits = habits.filter(habit => habit.id !== habitId);
    
    // 如果数量未变，说明未找到对应ID的习惯
    if (habits.length === updatedHabits.length) {
      return false;
    }
    
    // 保存更新后的习惯数据
    await saveHabits(updatedHabits);
    
    return true;
  } catch (error) {
    console.error('删除习惯失败:', error);
    return false;
  }
}

/**
 * 打卡习惯
 * @param {number} habitId 习惯ID
 * @returns {boolean} 打卡成功返回true，失败返回false
 */
export async function checkInHabit(habitId) {
  try {
    // 获取所有习惯
    const habits = await getAllHabits();
    
    // 找到对应习惯的索引
    const habitIndex = habits.findIndex(habit => habit.id === habitId);
    
    // 如果未找到习惯，返回失败
    if (habitIndex === -1) {
      return false;
    }
    
    const habit = habits[habitIndex];
    const today = getToday();
    
    // 如果今天已经打卡，不再重复打卡
    if (habit.completedToday) {
      return true;
    }
    
    // 计算连续天数
    let newStreak = habit.streak;
    if (habit.lastCompletedDaysAgo <= 1) {
      // 如果昨天或今天完成过，增加连续天数
      newStreak += 1;
    } else {
      // 否则从1开始计算
      newStreak = 1;
    }
    
    // 更新最佳记录
    const bestStreak = Math.max(habit.bestStreak, newStreak);
    
    // 更新历史记录
    const todayIndex = habit.history.findIndex(record => record.date === formatDate(today));
    if (todayIndex !== -1) {
      habit.history[todayIndex].completed = true;
    } else {
      // 添加今天的记录
      habit.history.unshift({
        date: formatDate(today),
        completed: true
      });
      
      // 保持历史记录不超过30天
      if (habit.history.length > 30) {
        habit.history = habit.history.slice(0, 30);
      }
    }
    
    // 更新习惯数据
    habits[habitIndex] = {
      ...habit,
      streak: newStreak,
      bestStreak: bestStreak,
      completedToday: true,
      lastCompletedDate: today,
      lastCompletedDaysAgo: 0,
      totalCompleted: habit.totalCompleted + 1,
      totalDays: habit.totalDays + 1
    };
    
    // 保存更新后的习惯数据
    await saveHabits(habits);
    
    return true;
  } catch (error) {
    console.error('习惯打卡失败:', error);
    return false;
  }
}

/**
 * 获取习惯的智能建议
 * @param {Object} habit 习惯对象
 * @returns {string|null} 建议文本，无建议则返回null
 */
export function getHabitInsight(habit) {
  if (!habit) return null;
  
  // 根据连续天数给出鼓励
  if (habit.streak >= 10) {
    return `太棒了！你已经连续坚持${habit.streak}天，继续保持！`;
  } else if (habit.streak >= 5) {
    return `你已经坚持了${habit.streak}天，即将突破自己的记录！`;
  }
  
  // 根据完成率给出建议
  const completionRate = habit.totalDays > 0 ? (habit.totalCompleted / habit.totalDays) : 0;
  if (completionRate < 0.5 && habit.totalDays >= 10) {
    return `这个习惯的完成率较低，考虑调整频率或设置提醒？`;
  }
  
  // 对于新添加的习惯
  if (habit.totalDays < 3) {
    return `新习惯需要21天才能养成，加油坚持！`;
  }
  
  // 根据最近完成情况给建议
  if (!habit.completedToday && habit.lastCompletedDaysAgo >= 2) {
    return `已经${habit.lastCompletedDaysAgo}天没有完成了，今天行动起来吧！`;
  }
  
  return null;
}

/**
 * 获取习惯频率的文本描述
 * @param {Object} habit 习惯对象
 * @returns {string} 频率描述文本
 */
export function getHabitFrequencyText(habit) {
  switch (habit.frequency) {
    case 'daily':
      return '每天';
    case 'workdays':
      return '工作日';
    case 'weekly':
      return '每周';
    default:
      return '自定义';
  }
}

/**
 * 获取今天的日期字符串（YYYY-MM-DD）
 * @returns {string} 日期字符串
 */
function getToday() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * 获取昨天的日期字符串（YYYY-MM-DD）
 * @returns {string} 日期字符串
 */
function getYesterday() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/**
 * 将日期格式化为MM-DD
 * @param {string} dateStr YYYY-MM-DD格式的日期
 * @returns {string} MM-DD格式的日期
 */
function formatDate(dateStr) {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[1]}-${parts[2]}`;
  }
  return dateStr;
}

/**
 * 生成默认的历史记录数据
 * @param {number} days 天数
 * @param {number} completionRate 完成率（0-1）
 * @returns {Array} 历史记录数组
 */
function generateDefaultHistory(days, completionRate) {
  const history = [];
  const today = new Date();
  
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    const dateStr = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    
    // 根据完成率随机决定是否完成
    const completed = i === 0 ? false : Math.random() < completionRate;
    
    history.push({
      date: dateStr,
      completed
    });
  }
  
  return history;
}

/**
 * 获取习惯类别文本
 * @param {string} category 类别值
 * @returns {string} 类别文本
 */
export function getCategoryText(category) {
  switch (category) {
    case 'health':
      return '健康';
    case 'learning':
      return '学习';
    case 'work':
      return '工作';
    default:
      return '其他';
  }
}