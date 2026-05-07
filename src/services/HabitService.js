/**
 * 习惯管理服务类
 * 处理习惯的CRUD操作、状态更新、数据持久化等功能
 */
import { ElectronStore } from './ElectronStore';
import { v4 as uuidv4 } from 'uuid';
import _ from 'lodash';
import { getAllHabits as getUtilsHabits, addHabit as utilsAddHabit, checkInHabit as utilsCheckInHabit } from '@/data/habitUtils';

// 存储键名
const HABITS_KEY = 'habits';

class HabitService {
  constructor() {
    this.store = ElectronStore;
    this.habits = this.loadHabits();
  }

  /**
   * 从本地存储加载所有习惯数据
   * @returns {Array} 习惯数组
   */
  loadHabits() {
    try {
      // 如果本地存储中没有习惯数据，使用默认习惯
      const habits = this.store.get(HABITS_KEY);
      if (!habits) {
        this.habits = this.getDefaultHabits();
        this.saveHabits();
      } else {
        this.habits = habits;
      }
      return this.habits;
    } catch (error) {
      console.error('加载习惯数据失败:', error);
      return this.getDefaultHabits();
    }
  }

  /**
   * 获取所有习惯
   * @returns {Array} 所有习惯的深拷贝
   */
  async getAllHabits() {
    try {
      // 优先使用habitUtils.js的getAllHabits方法获取数据
      const habitsFromUtils = await getUtilsHabits();
      if (habitsFromUtils && Array.isArray(habitsFromUtils)) {
        console.log('从habitUtils获取习惯数据成功:', habitsFromUtils.length);
        return habitsFromUtils;
      } else {
        console.log('从habitUtils获取数据为空，使用内部存储数据');
        return _.cloneDeep(this.habits);
      }
    } catch (error) {
      console.error('获取习惯数据失败:', error);
      console.log('获取失败，返回内部存储数据');
      return _.cloneDeep(this.habits);
    }
  }

  /**
   * 根据ID获取习惯
   * @param {string} id 习惯ID
   * @returns {Object|null} 习惯对象的深拷贝，未找到则返回null
   */
  getHabitById(id) {
    const habit = this.habits.find(h => h.id === id);
    return habit ? _.cloneDeep(habit) : null;
  }

  /**
   * 根据类别获取习惯
   * @param {string} category 习惯类别
   * @returns {Array} 指定类别的习惯列表深拷贝
   */
  getHabitsByCategory(category) {
    const filteredHabits = this.habits.filter(h => h.category === category);
    return _.cloneDeep(filteredHabits);
  }

  /**
   * 添加新习惯
   * @param {Object} habitData 习惯数据
   * @returns {Object} 添加的习惯对象的深拷贝
   */
  async addHabit(habitData) {
    try {
      console.log('调用habitUtils的addHabit方法添加习惯:', habitData);
      
      // 直接调用habitUtils中的addHabit方法
      const newHabit = await utilsAddHabit(habitData);
      
      if (!newHabit) {
        console.error('habitUtils添加习惯失败');
        return null;
      }
      
      console.log('成功添加习惯:', newHabit);
      return newHabit;
    } catch (error) {
      console.error('添加习惯失败:', error);
      return null;
    }
  }

  /**
   * 更新习惯
   * @param {string} id 习惯ID
   * @param {Object} updates 要更新的字段
   * @returns {Object|null} 更新后的习惯对象的深拷贝，未找到则返回null
   */
  async updateHabit(id, updates) {
    const habits = await this.getAllHabits();
    const index = habits.findIndex(h => h.id === id);
    
    if (index === -1) return null;
    
    // 更新习惯数据，保留ID和创建日期
    const updatedHabit = {
      ...habits[index],
      ...updates,
      id: id, // 确保ID不变
      createdAt: habits[index].createdAt // 确保创建日期不变
    };
    
    // 更新习惯列表
    habits[index] = updatedHabit;
    this.habits = habits;
    
    this.saveHabits();
    return _.cloneDeep(updatedHabit);
  }

  /**
   * 删除习惯
   * @param {string} id 习惯ID
   * @returns {boolean} 是否删除成功
   */
  async deleteHabit(id) {
    const habits = await this.getAllHabits();
    const filteredHabits = habits.filter(h => h.id !== id);
    
    if (filteredHabits.length === habits.length) {
      return false; // 没有找到要删除的习惯
    }
    
    this.habits = filteredHabits;
    this.saveHabits();
    return true;
  }

  /**
   * 完成习惯
   * @param {string} id 习惯ID
   * @param {boolean} status 完成状态
   * @returns {Object|null} 更新后的习惯对象的深拷贝，未找到则返回null
   */
  async completeHabit(id, status = true) {
    try {
      console.log('调用habitUtils的checkInHabit方法完成习惯:', id);
      
      // 转换id为数字类型
      const habitId = parseInt(id, 10);
      if (isNaN(habitId)) {
        console.error('无效的习惯ID:', id);
        return null;
      }
      
      // 直接调用habitUtils的checkInHabit方法
      const success = await utilsCheckInHabit(habitId);
      
      if (!success) {
        console.error('标记习惯完成失败:', habitId);
        return null;
      }
      
      // 重新获取更新后的习惯
      const habits = await this.getAllHabits();
      const updatedHabit = habits.find(h => h.id === habitId);
      
      if (!updatedHabit) {
        console.error('未找到完成的习惯:', habitId);
        return null;
      }
      
      console.log('成功标记习惯完成:', updatedHabit.name);
      return updatedHabit;
    } catch (error) {
      console.error('标记习惯完成失败:', error);
      return null;
    }
  }

  /**
   * 更新习惯统计信息
   * @param {Object} habit 习惯对象
   * @private
   */
  updateHabitStats(habit) {
    // 计算连续打卡天数
    let streak = 0;
    for (const record of habit.history) {
      if (record.completed) {
        streak++;
      } else {
        break;
      }
    }
    habit.streak = streak;
    
    // 计算完成率
    const completedCount = habit.history.filter(h => h.completed).length;
    const totalCount = habit.history.length || 1; // 避免除以零
    habit.completionRate = Math.round((completedCount / totalCount) * 100);
  }

  /**
   * 获取习惯统计信息
   * @returns {Object} 习惯统计信息
   */
  async getHabitStats() {
    const habits = await this.getAllHabits();
    
    // 获取今天日期
    const today = new Date().toISOString().split('T')[0];
    
    // 统计信息
    const stats = {
      total: habits.length,
      byCategory: {
        health: habits.filter(h => h.category === 'health').length,
        work: habits.filter(h => h.category === 'work').length,
        learning: habits.filter(h => h.category === 'learning').length,
        misc: habits.filter(h => h.category === 'misc').length,
      },
      completedToday: habits.filter(h => 
        h.isCompleted && h.history.length > 0 && 
        h.history[0].date === today && h.history[0].completed
      ).length,
      averageCompletionRate: 0,
      longestStreak: {
        title: '',
        streak: 0
      }
    };
    
    // 计算平均完成率
    if (habits.length > 0) {
      const totalCompletionRate = habits.reduce((sum, habit) => sum + habit.completionRate, 0);
      stats.averageCompletionRate = Math.round(totalCompletionRate / habits.length);
    }
    
    // 寻找最长连续记录的习惯
    habits.forEach(habit => {
      if (habit.streak > stats.longestStreak.streak) {
        stats.longestStreak = {
          title: habit.title,
          streak: habit.streak
        };
      }
    });
    
    return stats;
  }

  /**
   * 获取习惯的完成频率文本描述
   * @param {Object} habit 习惯对象
   * @returns {String} 频率描述文本
   */
  getFrequencyText(habit) {
    try {
      if (!habit || !habit.frequency) return '每天';
      
      const { type, value, days } = habit.frequency;
      
      switch (type) {
        case 'daily':
          return value > 1 ? `每天 ${value} 次` : '每天';
        case 'weekly':
          if (days && days.length) {
            const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
            const dayTexts = days.map(day => weekdays[day]);
            return dayTexts.join('、');
          }
          return '每周';
        case 'monthly':
          return `每月 ${value || 1} 次`;
        default:
          return '每天';
      }
    } catch (error) {
      console.error('获取频率文本失败:', error);
      return '每天';
    }
  }

  /**
   * 保存习惯数据到本地存储
   */
  saveHabits() {
    try {
      this.store.set(HABITS_KEY, this.habits);
    } catch (error) {
      console.error('保存习惯数据失败:', error);
    }
  }

  /**
   * 获取默认习惯数据
   * 用于首次使用或本地数据丢失时
   * @returns {Array} 默认习惯数组
   */
  getDefaultHabits() {
    const today = new Date().toISOString().split('T')[0];
    
    return [
      {
        id: uuidv4(),
        title: '早起冥想',
        description: '每天早上起床后进行10分钟冥想',
        icon: 'self_improvement',
        category: 'health',
        isCompleted: false,
        streak: 5,
        completionRate: 85,
        createdAt: today,
        history: this.generateDummyHistory(30, 85),
        lastCompleted: this.getYesterdayISOString(),
        reminderTime: '06:00'
      },
      {
        id: uuidv4(),
        title: '阅读半小时',
        description: '每天阅读至少30分钟',
        icon: 'menu_book',
        category: 'learning',
        frequency: { type: 'daily', value: 1 },
        streak: 3,
        completionRate: 65,
        createdAt: today,
        history: this.generateDummyHistory(20, 65),
        isCompleted: false,
        lastCompleted: this.getYesterdayISOString(),
        reminderTime: '21:00'
      },
      {
        id: uuidv4(),
        title: '每天5000步',
        description: '保持身体活动，每天至少走5000步',
        icon: 'directions_run',
        category: 'health',
        frequency: { type: 'daily', value: 1 },
        streak: 2,
        completionRate: 50,
        createdAt: today,
        history: this.generateDummyHistory(15, 50),
        isCompleted: false,
        lastCompleted: this.getYesterdayISOString(),
        reminderTime: '18:00'
      },
      {
        id: uuidv4(),
        title: '喝水2000ml',
        description: '保持健康饮水习惯，每天喝够2000毫升水',
        icon: 'water_drop',
        category: 'health',
        frequency: { type: 'daily', value: 1 },
        streak: 7,
        completionRate: 90,
        createdAt: today,
        history: this.generateDummyHistory(40, 90),
        isCompleted: false,
        lastCompleted: this.getYesterdayISOString(),
        reminderTime: '10:00'
      }
    ];
  }

  /**
   * 生成模拟历史数据
   * @param {Number} days 天数
   * @param {Number} completionRate 完成率(0-100)
   * @returns {Array} 历史记录数组
   */
  generateDummyHistory(days, completionRate) {
    const history = [];
    const today = new Date();
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(today.getDate() - i - 1);
      const dateStr = date.toISOString().split('T')[0];
      
      // 根据完成率随机决定是否完成
      const completed = Math.random() * 100 < completionRate;
      
      history.push({
        date: dateStr,
        completed
      });
    }
    
    return history;
  }

  /**
   * 获取昨天的ISO日期字符串
   * @returns {String} 昨天的日期
   */
  getYesterdayISOString() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0] + 'T00:00:00.000Z';
  }

  /**
   * 格式化日期为 YYYY-MM-DD 字符串
   * @param {Date} date 日期对象
   * @returns {String} 格式化后的日期字符串
   */
  formatDate(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

// 导出单例实例
export default new HabitService(); 