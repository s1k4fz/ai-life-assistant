/**
 * 活动服务
 * 提供用户活动记录的获取和管理功能
 */

import { ElectronStore } from './ElectronStore';
import taskService from './taskService';
import noteService from './noteService';
import habitService from './HabitService';
import achievementService from './AchievementService';

// 存储键名
const ACTIVITIES_KEY = 'userActivities';
const MAX_ACTIVITIES = 50; // 最大存储的活动数量

class ActivityService {
  constructor() {
    this.store = ElectronStore;
    this.activities = this.loadActivities();
  }

  /**
   * 从本地存储加载活动记录
   * @returns {Array} 活动记录数组
   */
  loadActivities() {
    try {
      const activities = this.store.get(ACTIVITIES_KEY);
      return activities || [];
    } catch (error) {
      console.error('加载活动记录失败:', error);
      return [];
    }
  }

  /**
   * 保存活动记录到本地存储
   */
  saveActivities() {
    try {
      // 限制活动记录数量，保留最新的几条
      const limitedActivities = this.activities.slice(0, MAX_ACTIVITIES);
      this.store.set(ACTIVITIES_KEY, limitedActivities);
    } catch (error) {
      console.error('保存活动记录失败:', error);
    }
  }

  /**
   * 添加活动记录
   * @param {Object} activity 活动记录对象
   */
  addActivity(activity) {
    if (!activity || !activity.type || !activity.title) {
      console.error('无效的活动记录:', activity);
      return false;
    }

    const newActivity = {
      ...activity,
      timestamp: activity.timestamp || new Date().toISOString(),
      id: Date.now().toString() // 简单生成唯一ID
    };

    // 添加到活动列表前端
    this.activities.unshift(newActivity);
    this.saveActivities();
    
    return true;
  }

  /**
   * 获取最近的活动记录
   * @param {number} limit 获取数量限制，不传或传0则返回所有活动
   * @returns {Array} 活动记录数组
   */
  getRecentActivities(limit) {
    // 如果没有指定limit或limit为0，则返回所有活动
    return limit ? this.activities.slice(0, limit) : this.activities;
  }

  /**
   * 获取并整合最新的用户活动
   * 这个方法会从各个服务中获取最新的活动数据，并合并成统一的时间线
   * @param {number} limit 获取数量限制，不传或传0则不限制数量
   * @returns {Array} 整合后的活动记录数组
   */
  async getIntegratedActivities(limit) {
    try {
      // 1. 获取已记录的活动，默认获取5条用于检查
      const recordedActivities = this.getRecentActivities(5);
      
      // 2. 获取最新数据并检查是否有需要添加的新活动
      await this.checkAndRecordNewActivities();
      
      // 3. 重新获取最新活动（包含可能新添加的活动）
      // 如果没有指定limit或limit为0，则返回所有活动
      const activities = limit ? this.getRecentActivities(limit) : this.activities;
      
      return activities;
    } catch (error) {
      console.error('获取整合活动失败:', error);
      return limit ? this.getRecentActivities(limit) : this.activities;
    }
  }

  /**
   * 检查并记录新的活动
   */
  async checkAndRecordNewActivities() {
    try {
      // 上次检查的时间戳
      const lastCheckTimestamp = localStorage.getItem('lastActivityCheck') || new Date(0).toISOString();
      const lastCheckTime = new Date(lastCheckTimestamp);
      
      // 更新最后检查时间为当前时间
      localStorage.setItem('lastActivityCheck', new Date().toISOString());
      
      // 检查任务完成情况
      await this.checkCompletedTasks(lastCheckTime);
      
      // 检查新建笔记情况
      await this.checkNewNotes(lastCheckTime);
      
      // 检查习惯打卡情况
      await this.checkCompletedHabits(lastCheckTime);
      
      // 检查成就解锁情况
      await this.checkUnlockedAchievements(lastCheckTime);
      
      return true;
    } catch (error) {
      console.error('检查新活动失败:', error);
      return false;
    }
  }

  /**
   * 检查并记录新完成的任务
   * @param {Date} lastCheckTime 上次检查时间
   */
  async checkCompletedTasks(lastCheckTime) {
    try {
      const tasks = await taskService.getTasks();
      
      // 找出在上次检查后完成的任务
      const newlyCompletedTasks = tasks.filter(task => {
        if (!task.completed || !task.completedAt) return false;
        
        const completedTime = new Date(task.completedAt);
        return completedTime > lastCheckTime;
      });
      
      // 为每个新完成的任务添加活动记录
      newlyCompletedTasks.forEach(task => {
        this.addActivity({
          type: 'task_completed',
          title: task.title || '任务',
          icon: 'task_alt',
          color: '#584CE4',
          timestamp: task.completedAt,
          data: {
            taskId: task.id,
            title: task.title
          }
        });
      });
      
      return newlyCompletedTasks.length;
    } catch (error) {
      console.error('检查任务完成失败:', error);
      return 0;
    }
  }

  /**
   * 检查并记录新创建的笔记
   * @param {Date} lastCheckTime 上次检查时间
   */
  async checkNewNotes(lastCheckTime) {
    try {
      const notes = await noteService.getAllNotes();
      
      // 找出在上次检查后创建的笔记
      const newNotes = notes.filter(note => {
        if (!note.createdAt) return false;
        
        const createdTime = new Date(note.createdAt);
        return createdTime > lastCheckTime;
      });
      
      // 为每个新笔记添加活动记录
      newNotes.forEach(note => {
        this.addActivity({
          type: 'note_created',
          title: note.title || '笔记',
          icon: 'note_add',
          color: '#4ECDC4',
          timestamp: note.createdAt,
          data: {
            noteId: note.id,
            title: note.title
          }
        });
      });
      
      return newNotes.length;
    } catch (error) {
      console.error('检查新笔记失败:', error);
      return 0;
    }
  }

  /**
   * 检查并记录新完成的习惯
   * @param {Date} lastCheckTime 上次检查时间
   */
  async checkCompletedHabits(lastCheckTime) {
    try {
      const habits = await habitService.getAllHabits();
      
      // 找出在上次检查后完成的习惯打卡
      const newlyCompletedHabits = habits.filter(habit => {
        if (!habit.history || habit.history.length === 0) return false;
        
        // 检查最近一次打卡记录
        const latestRecord = habit.history[0];
        if (!latestRecord || !latestRecord.date || !latestRecord.completed) return false;
        
        // 获取完成时间（如果有具体时间使用具体时间，否则使用日期加默认时间）
        const completedTime = latestRecord.time 
          ? new Date(`${latestRecord.date}T${latestRecord.time}`) 
          : new Date(`${latestRecord.date}T12:00:00`);
        
        return completedTime > lastCheckTime;
      });
      
      // 为每个新完成的习惯添加活动记录
      newlyCompletedHabits.forEach(habit => {
        const latestRecord = habit.history[0];
        this.addActivity({
          type: 'habit_completed',
          title: habit.title || '习惯',
          icon: 'loop',
          color: '#4ECDC4',
          timestamp: latestRecord.time 
            ? new Date(`${latestRecord.date}T${latestRecord.time}`).toISOString()
            : new Date(`${latestRecord.date}T12:00:00`).toISOString(),
          data: {
            habitId: habit.id,
            title: habit.title,
            streak: habit.streak || 1
          }
        });
      });
      
      return newlyCompletedHabits.length;
    } catch (error) {
      console.error('检查习惯完成失败:', error);
      return 0;
    }
  }

  /**
   * 检查并记录新解锁的成就
   * @param {Date} lastCheckTime 上次检查时间
   */
  async checkUnlockedAchievements(lastCheckTime) {
    try {
      // 获取所有成就数据
      const achievements = await achievementService.getAllAchievements();
      
      // 找出最近解锁的成就
      const newlyUnlockedAchievements = achievements.filter(achievement => {
        if (achievement.currentTier === 0) return false;
        
        // 获取当前解锁的等级
        const currentTier = achievement.tiers[achievement.currentTier - 1];
        if (!currentTier || !currentTier.unlocked || !currentTier.unlockedAt) return false;
        
        const unlockedTime = new Date(currentTier.unlockedAt);
        return unlockedTime > lastCheckTime;
      });
      
      // 为每个新解锁的成就添加活动记录
      newlyUnlockedAchievements.forEach(achievement => {
        const currentTier = achievement.tiers[achievement.currentTier - 1];
        this.addActivity({
          type: 'achievement_unlocked',
          title: currentTier.name || achievement.name,
          icon: achievement.icon || 'auto_awesome',
          color: achievement.color || '#584CE4',
          timestamp: currentTier.unlockedAt,
          data: {
            achievementId: achievement.id,
            name: currentTier.name || achievement.name,
            tier: achievement.currentTier
          }
        });
      });
      
      return newlyUnlockedAchievements.length;
    } catch (error) {
      console.error('检查成就解锁失败:', error);
      return 0;
    }
  }

  /**
   * 格式化活动时间为相对时间描述
   * @param {string} timestamp ISO格式的时间戳
   * @returns {string} 相对时间描述
   */
  formatRelativeTime(timestamp) {
    if (!timestamp) return '';
    
    try {
      const time = new Date(timestamp);
      const now = new Date();
      const diffMs = now - time;
      const diffSeconds = Math.floor(diffMs / 1000);
      const diffMinutes = Math.floor(diffSeconds / 60);
      const diffHours = Math.floor(diffMinutes / 60);
      const diffDays = Math.floor(diffHours / 24);
      
      if (diffDays > 0) {
        if (diffDays === 1) return '昨天';
        if (diffDays === 2) return '前天';
        if (diffDays < 7) return `${diffDays}天前`;
        
        // 超过一周，显示具体日期
        return `${time.getMonth() + 1}月${time.getDate()}日`;
      }
      
      if (diffHours > 0) {
        return `${diffHours}小时前`;
      }
      
      if (diffMinutes > 0) {
        return `${diffMinutes}分钟前`;
      }
      
      return '刚刚';
    } catch (error) {
      console.error('格式化时间失败:', error);
      return '';
    }
  }

  /**
   * 获取活动的具体时间（带小时和分钟）
   * @param {string} timestamp ISO格式的时间戳
   * @returns {string} 时间字符串（HH:mm格式）
   */
  formatActivityTime(timestamp) {
    if (!timestamp) return '';
    
    try {
      const time = new Date(timestamp);
      const hours = time.getHours().toString().padStart(2, '0');
      const minutes = time.getMinutes().toString().padStart(2, '0');
      
      return `${hours}:${minutes}`;
    } catch (error) {
      console.error('格式化具体时间失败:', error);
      return '';
    }
  }
}

// 导出单例实例
export default new ActivityService(); 