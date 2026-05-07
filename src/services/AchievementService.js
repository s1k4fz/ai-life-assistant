/**
 * 成就系统服务
 * 提供成就的管理、进度跟踪和解锁逻辑
 */
import { ElectronStore } from './ElectronStore';
import { v4 as uuidv4 } from 'uuid';
import _ from 'lodash';
import taskService from './taskService';
import noteService from './noteService';
import habitService from './HabitService';

// 存储键名
const ACHIEVEMENTS_KEY = 'achievements';
const UNLOCKED_ACHIEVEMENTS_KEY = 'unlockedAchievements';

class AchievementService {
  constructor() {
    this.store = ElectronStore;
    // 如果之前未初始化过成就数据，则清除旧数据并打标记（只执行一次）
    if (!this.store.get('achievements_initialized')) {
      this.clearAchievementStorage();
      this.store.set('achievements_initialized', true);
    }
    this.achievements = this.loadAchievements();
    this.unlockedAchievements = this.loadUnlockedAchievements();
  }

  /**
   * 清除成就相关存储
   * 用于解决版本更新或ID变更导致的数据问题
   */
  clearAchievementStorage() {
    console.log('清除旧的成就存储数据...');
    this.store.delete(ACHIEVEMENTS_KEY);
    this.store.delete(UNLOCKED_ACHIEVEMENTS_KEY);
  }

  /**
   * 从本地存储加载所有成就数据
   * @returns {Array} 成就数组
   */
  loadAchievements() {
    try {
      const achievements = this.store.get(ACHIEVEMENTS_KEY);
      if (!achievements) {
        // 如果本地存储中没有成就数据，使用默认成就
        this.achievements = this.getDefaultAchievements();
        this.saveAchievements();
      } else {
        this.achievements = achievements;
      }
      return this.achievements;
    } catch (error) {
      console.error('加载成就数据失败:', error);
      return this.getDefaultAchievements();
    }
  }

  /**
   * 从本地存储加载已解锁的成就数据
   * @returns {Object} 已解锁成就的进度数据
   */
  loadUnlockedAchievements() {
    try {
      const unlockedAchievements = this.store.get(UNLOCKED_ACHIEVEMENTS_KEY);
      return unlockedAchievements || {};
    } catch (error) {
      console.error('加载已解锁成就数据失败:', error);
      return {};
    }
  }

  /**
   * 保存成就数据到本地存储
   */
  saveAchievements() {
    try {
      this.store.set(ACHIEVEMENTS_KEY, this.achievements);
    } catch (error) {
      console.error('保存成就数据失败:', error);
    }
  }

  /**
   * 保存已解锁成就数据到本地存储
   */
  saveUnlockedAchievements() {
    try {
      this.store.set(UNLOCKED_ACHIEVEMENTS_KEY, this.unlockedAchievements);
    } catch (error) {
      console.error('保存已解锁成就数据失败:', error);
    }
  }

  /**
   * 获取所有成就
   * @returns {Array} 所有成就的深拷贝，包含解锁状态和进度
   */
  async getAllAchievements() {
    try {
      // 确保成就数据是最新的
      await this.checkAndUpdateAchievements();
      
      // 添加解锁状态和进度到每个成就
      const achievementsWithStatus = this.achievements.map(achievement => {
        const achievementData = this.unlockedAchievements[achievement.id] || {};
        return {
          ...achievement,
          unlocked: !!achievementData.unlocked,
          progress: achievementData.progress || 0,
          unlockedAt: achievementData.unlockedAt || null
        };
      });
      
      // 将单独的成就转换为系列格式
      const achievementSeries = this.convertToSeriesFormat(achievementsWithStatus);
      
      return _.cloneDeep(achievementSeries);
    } catch (error) {
      console.error('获取所有成就失败:', error);
      return [];
    }
  }

  /**
   * 将单独的成就数据转换为系列格式
   * @param {Array} achievements 包含状态的成就数组
   * @returns {Array} 成就系列数组
   */
  convertToSeriesFormat(achievements) {
    const achievementSeries = {};
    const baseIdMap = {};
    
    // 特殊处理准时守约系列
    const punctualAchievements = achievements.filter(a => 
      a.id === 'task_punctual' || a.id === 'task_punctual_2'
    );
    
    if (punctualAchievements.length > 0) {
      console.log('找到准时守约成就:', punctualAchievements.length);
    }
    
    // 首先按前缀分组
    achievements.forEach(achievement => {
      // 特殊处理"准时守约"成就
      if (achievement.id === 'task_punctual' || achievement.id === 'task_punctual_2') {
        const baseId = 'task_punctual';
        baseIdMap[achievement.id] = baseId;

        // 如果这个系列还没有创建，初始化它
        if (!achievementSeries[baseId]) {
          achievementSeries[baseId] = {
            id: baseId,
            originalId: 'task_punctual',
            category: achievement.category,
            name: '准时守约',
            icon: achievement.icon,
            color: achievement.color,
            currentTier: 0,
            highestProgress: 0,
            tiers: []
          };
        }

        // 添加到对应系列的tiers中
        achievementSeries[baseId].tiers.push({
          tier: achievement.tier,
          name: achievement.name,
          id: achievement.id,
          description: achievement.description,
          target: achievement.target,
          unlocked: achievement.unlocked || false,
          progress: achievement.progress || 0,
          unlockedAt: achievement.unlockedAt || null
        });
        
        return; // 跳过下面的默认处理
      }
      
      // 特殊处理"拖延症患者"成就系列
      if (achievement.id === 'task_procrastinator' || achievement.id === 'task_procrastinator_2' || achievement.id === 'task_procrastinator_3') {
        const baseId = 'task_procrastinator';
        baseIdMap[achievement.id] = baseId;

        // 如果这个系列还没有创建，初始化它
        if (!achievementSeries[baseId]) {
          achievementSeries[baseId] = {
            id: baseId,
            originalId: 'task_procrastinator',
            category: achievement.category,
            name: '拖延症患者',
            icon: achievement.icon,
            color: achievement.color,
            currentTier: 0,
            highestProgress: 0,
            tiers: []
          };
        }

        // 添加到对应系列的tiers中
        achievementSeries[baseId].tiers.push({
          tier: achievement.tier,
          name: achievement.name,
          id: achievement.id,
          description: achievement.description,
          target: achievement.target,
          unlocked: achievement.unlocked || false,
          progress: achievement.progress || 0,
          unlockedAt: achievement.unlockedAt || null
        });
        
        return; // 跳过下面的默认处理
      }
      
      // 特殊处理"计划赶不上变化"成就系列
      if (achievement.id === 'task_change_plan' || achievement.id === 'task_change_plan_2' || achievement.id === 'task_change_plan_3') {
        const baseId = 'task_change_plan';
        baseIdMap[achievement.id] = baseId;

        // 如果这个系列还没有创建，初始化它
        if (!achievementSeries[baseId]) {
          achievementSeries[baseId] = {
            id: baseId,
            originalId: 'task_change_plan',
            category: achievement.category,
            name: '计划赶不上变化',
            icon: achievement.icon,
            color: achievement.color,
            currentTier: 0,
            highestProgress: 0,
            tiers: []
          };
        }

        // 添加到对应系列的tiers中
        achievementSeries[baseId].tiers.push({
          tier: achievement.tier,
          name: achievement.name,
          id: achievement.id,
          description: achievement.description,
          target: achievement.target,
          unlocked: achievement.unlocked || false,
          progress: achievement.progress || 0,
          unlockedAt: achievement.unlockedAt || null
        });
        
        return; // 跳过下面的默认处理
      }
      
      // 特殊处理"不可能完成的任务"成就系列
      if (achievement.id === 'task_impossible' || achievement.id === 'task_impossible_2' || achievement.id === 'task_impossible_3') {
        const baseId = 'task_impossible';
        baseIdMap[achievement.id] = baseId;

        // 如果这个系列还没有创建，初始化它
        if (!achievementSeries[baseId]) {
          achievementSeries[baseId] = {
            id: baseId,
            originalId: 'task_impossible',
            category: achievement.category,
            name: '不可能完成的任务',
            icon: achievement.icon,
            color: achievement.color,
            currentTier: 0,
            highestProgress: 0,
            tiers: []
          };
        }

        // 添加到对应系列的tiers中
        achievementSeries[baseId].tiers.push({
          tier: achievement.tier,
          name: achievement.name,
          id: achievement.id,
          description: achievement.description,
          target: achievement.target,
          unlocked: achievement.unlocked || false,
          progress: achievement.progress || 0,
          unlockedAt: achievement.unlockedAt || null
        });
        
        return; // 跳过下面的默认处理
      }
      
      // 特殊处理"夜猫子"成就系列
      if (achievement.id === 'login_night_owl' || achievement.id === 'login_night_owl_2' || achievement.id === 'login_night_owl_3') {
        const baseId = 'login_night_owl';
        baseIdMap[achievement.id] = baseId;

        // 如果这个系列还没有创建，初始化它
        if (!achievementSeries[baseId]) {
          achievementSeries[baseId] = {
            id: baseId,
            originalId: 'login_night_owl',
            category: achievement.category,
            name: '夜猫子',
            icon: achievement.icon,
            color: achievement.color,
            currentTier: 0,
            highestProgress: 0,
            tiers: []
          };
        }

        // 添加到对应系列的tiers中
        achievementSeries[baseId].tiers.push({
          tier: achievement.tier,
          name: achievement.name,
          id: achievement.id,
          description: achievement.description,
          target: achievement.target,
          unlocked: achievement.unlocked || false,
          progress: achievement.progress || 0,
          unlockedAt: achievement.unlockedAt || null
        });
        
        return; // 跳过下面的默认处理
      }
      
      // 尝试从ID提取基础ID
      let baseId;
      if (achievement.id.includes('_')) {
        // 检查ID是否有数字后缀模式 (例如 task_procrastinator_2)
        const numericSuffixMatch = achievement.id.match(/^(.+)_(\d+)$/);
        if (numericSuffixMatch) {
          // 如果有数字后缀，使用前缀部分作为基础ID
          baseId = numericSuffixMatch[1];
        } else {
          // 否则使用原来的逻辑
          const parts = achievement.id.split('_');
          if (parts.length === 2) {
            baseId = parts[0];
          } else {
            baseId = parts.slice(0, -1).join('_');
          }
        }
      } else {
        // 如果ID没有下划线，直接使用ID
        baseId = achievement.id;
      }
      
      // 创建映射
      baseIdMap[achievement.id] = baseId;
      
      // 如果这个系列还没有创建，初始化它
      if (!achievementSeries[baseId]) {
        // 使用第一个遇到的成就的基本信息
        const baseName = achievement.name.replace(/\s+[\w\s]+$/, '').trim();
        achievementSeries[baseId] = {
          id: baseId,
          originalId: achievement.id, // 保留原始ID以便按需访问
          category: achievement.category,
          name: baseName || achievement.name, // 如果无法提取基础名称，使用完整名称
          icon: achievement.icon,
          color: achievement.color,
          currentTier: 0,
          highestProgress: 0,
          tiers: []
        };
      }
      
      // 添加到对应系列的tiers中
      achievementSeries[baseId].tiers.push({
        tier: achievement.tier,
        name: achievement.name,
        id: achievement.id,
        description: achievement.description,
        target: achievement.target,
        unlocked: achievement.unlocked || false,
        progress: achievement.progress || 0,
        unlockedAt: achievement.unlockedAt || null
      });
    });
    
    // 对每个系列的tiers按等级排序
    Object.values(achievementSeries).forEach(series => {
      series.tiers.sort((a, b) => a.tier - b.tier);
      
      // 计算当前达成的最高等级
      const unlockedTiers = series.tiers.filter(t => t.unlocked);
      series.currentTier = unlockedTiers.length > 0 
        ? Math.max(...unlockedTiers.map(t => t.tier)) 
        : 0;
      
      // 计算下一等级的进度
      const nextTierIndex = series.currentTier;
      if (nextTierIndex < series.tiers.length) {
        series.highestProgress = series.tiers[nextTierIndex].progress;
        series.nextTarget = series.tiers[nextTierIndex].target;
      }
    });
    
    // 检查是否有特殊处理的系列
    if (achievementSeries['task_punctual']) {
      console.log('准时守约系列处理完成，包含', achievementSeries['task_punctual'].tiers.length, '个等级');
    }
    
    // 按类别排序
    return Object.values(achievementSeries).sort((a, b) => {
      if (a.category !== b.category) {
        return a.category.localeCompare(b.category);
      }
      // 同类别按第一级成就的tier排序
      return a.tiers[0].tier - b.tiers[0].tier;
    });
  }

  /**
   * 获取特定类别的成就
   * @param {string} category 成就类别
   * @returns {Array} 指定类别的成就列表
   */
  async getAchievementsByCategory(category) {
    const achievements = await this.getAllAchievements();
    return achievements.filter(a => a.category === category);
  }

  /**
   * 获取已解锁的成就
   * @returns {Array} 已解锁的成就列表
   */
  async getUnlockedAchievements() {
    const achievements = await this.getAllAchievements();
    return achievements.filter(a => a.unlocked);
  }

  /**
   * 获取接近完成的成就（进度超过50%但未解锁）
   * @returns {Array} 接近完成的成就列表
   */
  async getNearCompletionAchievements() {
    const achievements = await this.getAllAchievements();
    return achievements.filter(a => !a.unlocked && a.progress / a.target >= 0.5);
  }

  /**
   * 检查和更新所有成就的状态
   * 这个方法会检查所有成就的解锁条件，并更新进度
   */
  async checkAndUpdateAchievements() {
    try {
      // 获取各种服务的数据，用于检查成就解锁条件
      const tasks = await taskService.getTasks();
      const notes = await noteService.getAllNotes();
      const habits = await habitService.getAllHabits();
      
      // 任务相关统计
      const completedTasks = tasks.filter(task => task.completed);
      const totalTasksCount = tasks.length;
      const completedTasksCount = completedTasks.length;
      
      // 定义一些特殊任务统计
      const lastMinuteCompletedTasks = completedTasks.filter(task => {
        if (!task.completedAt || !task.dueDate || !task.dueTime) return false;
        
        const dueDateTime = new Date(`${task.dueDate}T${task.dueTime}`);
        const completedTime = new Date(task.completedAt);
        const diffMinutes = (dueDateTime - completedTime) / (1000 * 60);
        
        // 如果在到期前5分钟内完成
        return diffMinutes >= 0 && diffMinutes <= 5;
      }).length;
      
      const frequentlyChangedTasksCount = tasks.reduce((count, task) => {
        if (!task.modificationHistory || task.modificationHistory.length < 3) {
          return count;
        }
        
        const modsByDay = {};
        task.modificationHistory.forEach(mod => {
          const date = new Date(mod.timestamp).toDateString();
          if (!modsByDay[date]) {
            modsByDay[date] = [];
          }
          modsByDay[date].push(mod);
        });
        
        const hasFrequentChanges = Object.values(modsByDay).some(
          mods => mods.length >= 3
        );
        
        return count + (hasFrequentChanges ? 1 : 0);
      }, 0);
      
      const postponedCompletedTasks = completedTasks.filter(task => {
        return task.postponeCount && task.postponeCount >= 3;
      }).length;
      
      const notesCount = notes.length;
      
      const habitsCount = habits.length;
      const habitsWithStreak = habits.filter(habit => habit.streak >= 7);
      
      const nightOwlStreak = await this.updateNightOwlStreak();
      
      const loginStreak = await this.updateLoginStreak();
      
      for (const achievement of this.achievements) {
        let currentData = this.unlockedAchievements[achievement.id] || {
          progress: 0,
          unlocked: false
        };
        
        if (currentData.unlocked) continue;
        
        switch (achievement.category) {
          case 'task':
            if (achievement.id === 'task_complete_daily') {
              currentData.progress = Math.min(3, completedTasksCount);
            } else if (achievement.id === 'task_complete_weekly') {
              currentData.progress = Math.min(7, completedTasksCount);
            } else if (achievement.id === 'task_complete_monthly') {
              currentData.progress = Math.min(30, completedTasksCount);
            } else if (achievement.id === 'task_punctual') {
              currentData.progress = Math.min(10, completedTasksCount);
            } else if (achievement.id === 'task_punctual_2') {
              currentData.progress = Math.min(50, completedTasksCount);
            } else if (achievement.id === 'task_procrastinator') {
              currentData.progress = Math.min(3, lastMinuteCompletedTasks);
            } else if (achievement.id === 'task_procrastinator_2') {
              currentData.progress = Math.min(10, lastMinuteCompletedTasks);
            } else if (achievement.id === 'task_procrastinator_3') {
              currentData.progress = Math.min(30, lastMinuteCompletedTasks);
            } else if (achievement.id === 'task_change_plan') {
              currentData.progress = Math.min(3, frequentlyChangedTasksCount);
            } else if (achievement.id === 'task_change_plan_2') {
              currentData.progress = Math.min(10, frequentlyChangedTasksCount);
            } else if (achievement.id === 'task_change_plan_3') {
              currentData.progress = Math.min(30, frequentlyChangedTasksCount);
            } else if (achievement.id === 'task_impossible') {
              currentData.progress = Math.min(1, postponedCompletedTasks);
            } else if (achievement.id === 'task_impossible_2') {
              currentData.progress = Math.min(5, postponedCompletedTasks);
            } else if (achievement.id === 'task_impossible_3') {
              currentData.progress = Math.min(15, postponedCompletedTasks);
            }
            break;
            
          case 'note':
            if (achievement.id === 'note_creator') {
              currentData.progress = Math.min(1, notesCount);
            } else if (achievement.id === 'note_collector') {
              currentData.progress = Math.min(10, notesCount);
            } else if (achievement.id === 'note_organizer') {
              currentData.progress = Math.min(30, notesCount);
            }
            break;
            
          case 'habit':
            if (achievement.id === 'habit_starter') {
              currentData.progress = habitsWithStreak.length > 0 ? 7 : Math.min(7, habits[0]?.streak || 0);
            } else if (achievement.id === 'habit_builder') {
              currentData.progress = Math.min(3, habitsWithStreak.length);
            } else if (achievement.id === 'habit_master') {
              const longestStreak = Math.max(0, ...habits.map(h => h.streak || 0));
              currentData.progress = Math.min(30, longestStreak);
            }
            break;
            
          case 'login':
            if (achievement.id === 'login_streak_week') {
              currentData.progress = Math.min(7, loginStreak);
            } else if (achievement.id === 'login_streak_month') {
              currentData.progress = Math.min(30, loginStreak);
            } else if (achievement.id === 'login_night_owl') {
              currentData.progress = Math.min(3, nightOwlStreak);
            } else if (achievement.id === 'login_night_owl_2') {
              currentData.progress = Math.min(7, nightOwlStreak);
            } else if (achievement.id === 'login_night_owl_3') {
              currentData.progress = Math.min(14, nightOwlStreak);
            }
            break;
        }
        
        if (currentData.progress >= achievement.target) {
          currentData.unlocked = true;
          currentData.unlockedAt = new Date().toISOString();
          console.log(`成就解锁: ${achievement.name}`);
        }
        
        this.unlockedAchievements[achievement.id] = currentData;
      }
      
      this.saveUnlockedAchievements();
      
      return true;
    } catch (error) {
      console.error('检查和更新成就失败:', error);
      return false;
    }
  }

  /**
   * 更新连续登录记录
   * 处理和维护连续登录的逻辑，用于"坚持不懈"成就
   * @returns {number} 当前连续登录的天数
   */
  async updateLoginStreak() {
    try {
      const today = new Date().toDateString();
      const lastLoginDate = localStorage.getItem('lastLoginDate');
      let loginStreak = parseInt(localStorage.getItem('loginStreak') || '0');
      
      if (lastLoginDate === today) {
        return loginStreak;
      }
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();
      
      if (lastLoginDate === yesterdayString) {
        loginStreak++;
      } else if (lastLoginDate) {
        loginStreak = 1;
      } else {
        loginStreak = 1;
      }
      
      localStorage.setItem('loginStreak', loginStreak.toString());
      localStorage.setItem('lastLoginDate', today);
      
      console.log(`更新连续登录记录: ${loginStreak}天`);
      return loginStreak;
    } catch (error) {
      console.error('更新连续登录记录失败:', error);
      return 0;
    }
  }

  /**
   * 更新夜猫子成就的连续计数
   * 在应用启动或页面加载时调用，检查是否在晚上10点后使用
   * @returns {number} 当前连续晚上使用的天数
   */
  async updateNightOwlStreak() {
    try {
      const isAfter10PM = () => {
        const now = new Date();
        const hours = now.getHours();
        return hours >= 22 || hours < 5;
      };
      
      if (!isAfter10PM()) return 0;
      
      let nightOwlStreak = parseInt(localStorage.getItem('nightOwlStreak') || '0');
      const lastNightOwlDate = localStorage.getItem('lastNightOwlDate');
      const today = new Date().toDateString();
      
      if (lastNightOwlDate === today) {
        return nightOwlStreak;
      }
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayString = yesterday.toDateString();
      
      if (lastNightOwlDate === yesterdayString) {
        nightOwlStreak++;
      } else {
        nightOwlStreak = 1;
      }
      
      localStorage.setItem('nightOwlStreak', nightOwlStreak.toString());
      localStorage.setItem('lastNightOwlDate', today);
      
      await this.updateNightOwlAchievements(nightOwlStreak);
      
      return nightOwlStreak;
    } catch (error) {
      console.error('更新夜猫子成就失败:', error);
      return 0;
    }
  }
  
  /**
   * 更新夜猫子成就进度
   * @param {number} streak 当前连续晚上使用的天数
   */
  async updateNightOwlAchievements(streak) {
    const nightOwlAchievements = [
      'login_night_owl',
      'login_night_owl_2',
      'login_night_owl_3'
    ];
    
    for (const achievementId of nightOwlAchievements) {
      const achievement = this.achievements.find(a => a.id === achievementId);
      if (achievement) {
        const achievementData = this.unlockedAchievements[achievementId] || { progress: 0, unlocked: false };
        if (!achievementData.unlocked) {
          achievementData.progress = streak;
          
          if (achievementData.progress >= achievement.target) {
            achievementData.unlocked = true;
            achievementData.unlockedAt = new Date().toISOString();
            console.log(`夜猫子成就解锁: ${achievement.name}`);
          }
          
          this.unlockedAchievements[achievementId] = achievementData;
        }
      }
    }
    
    this.saveUnlockedAchievements();
  }
  
  /**
   * 手动更新特定成就的进度
   * 用于前端直接调用更新进度场景
   * @param {string} achievementId 成就ID
   * @param {number} progress 进度值
   */
  async updateAchievementProgress(achievementId, progress) {
    let currentData = this.unlockedAchievements[achievementId] || {
      progress: 0,
      unlocked: false
    };
    
    if (currentData.unlocked) return false;
    
    const achievement = this.achievements.find(a => a.id === achievementId);
    if (!achievement) return false;
    
    currentData.progress = progress;
    
    if (currentData.progress >= achievement.target) {
      currentData.unlocked = true;
      currentData.unlockedAt = new Date().toISOString();
      console.log(`成就解锁: ${achievement.name}`);
    }
    
    this.unlockedAchievements[achievementId] = currentData;
    this.saveUnlockedAchievements();
    
    return true;
  }

  /**
   * 获取成就统计信息
   * @returns {Object} 成就统计信息
   */
  async getAchievementStats() {
    const achievements = await this.getAllAchievements();
    
    const stats = {
      total: achievements.length,
      unlocked: achievements.filter(a => a.unlocked).length,
      byCategory: {
        task: achievements.filter(a => a.category === 'task' && a.unlocked).length,
        note: achievements.filter(a => a.category === 'note' && a.unlocked).length,
        habit: achievements.filter(a => a.category === 'habit' && a.unlocked).length,
        login: achievements.filter(a => a.category === 'login' && a.unlocked).length,
        explore: achievements.filter(a => a.category === 'explore' && a.unlocked).length
      },
      byTier: {
        1: achievements.filter(a => a.tier === 1 && a.unlocked).length,
        2: achievements.filter(a => a.tier === 2 && a.unlocked).length,
        3: achievements.filter(a => a.tier === 3 && a.unlocked).length
      },
      recentlyUnlocked: achievements
        .filter(a => a.unlocked && a.unlockedAt)
        .sort((a, b) => new Date(b.unlockedAt) - new Date(a.unlockedAt))
        .slice(0, 5)
    };
    
    stats.percentage = Math.round((stats.unlocked / stats.total) * 100);
    
    return stats;
  }

  /**
   * 获取默认成就数据
   * @returns {Array} 默认成就数组
   */
  getDefaultAchievements() {
    return [
      // 任务/日程相关成就
      {
        id: 'task_complete_daily',
        category: 'task',
        name: '日常达人',
        description: '连续完成3天每日任务',
        icon: 'bolt',
        color: '#584CE4',
        tier: 1,
        target: 3
      },
      {
        id: 'task_complete_weekly',
        category: 'task',
        name: '效率先锋',
        description: '连续7天完成所有计划任务',
        icon: 'bolt',
        color: '#584CE4',
        tier: 2,
        target: 7
      },
      {
        id: 'task_complete_monthly',
        category: 'task',
        name: '效率大师',
        description: '连续30天完成所有计划任务',
        icon: 'bolt',
        color: '#584CE4',
        tier: 3,
        target: 30
      },
      {
        id: 'task_punctual',
        category: 'task',
        name: '准时守约',
        description: '完成10个准时的任务',
        icon: 'schedule',
        color: '#FF6B6B',
        tier: 1,
        target: 10
      },
      {
        id: 'task_punctual_2',
        category: 'task',
        name: '准时守约',
        description: '完成50个准时的任务',
        icon: 'schedule',
        color: '#FF6B6B',
        tier: 2,
        target: 50
      },
      
      // 新增：拖延症患者成就
      {
        id: 'task_procrastinator',
        category: 'task',
        name: '拖延症患者',
        description: '3次在任务到期前5分钟内完成任务',
        icon: 'alarm',
        color: '#E74C3C',
        tier: 1,
        target: 3
      },
      {
        id: 'task_procrastinator_2',
        category: 'task',
        name: '拖延症患者',
        description: '10次在任务到期前5分钟内完成任务',
        icon: 'alarm',
        color: '#E74C3C',
        tier: 2,
        target: 10
      },
      {
        id: 'task_procrastinator_3',
        category: 'task',
        name: '拖延症专家',
        description: '30次在任务到期前5分钟内完成任务',
        icon: 'alarm',
        color: '#E74C3C',
        tier: 3,
        target: 30
      },
      
      // 新增：计划赶不上变化成就
      {
        id: 'task_change_plan',
        category: 'task',
        name: '计划赶不上变化',
        description: '一天内修改同一任务时间3次',
        icon: 'update',
        color: '#3498DB',
        tier: 1,
        target: 3
      },
      {
        id: 'task_change_plan_2',
        category: 'task',
        name: '计划赶不上变化',
        description: '累计10次一天内多次修改任务时间',
        icon: 'update',
        color: '#3498DB',
        tier: 2,
        target: 10
      },
      {
        id: 'task_change_plan_3',
        category: 'task',
        name: '变化管理大师',
        description: '累计30次一天内多次修改任务时间',
        icon: 'update',
        color: '#3498DB',
        tier: 3,
        target: 30
      },
      
      // 新增：不可能完成的任务成就
      {
        id: 'task_impossible',
        category: 'task',
        name: '不可能完成的任务',
        description: '完成1个被推迟3次以上的任务',
        icon: 'assignment_late',
        color: '#8E44AD',
        tier: 1,
        target: 1
      },
      {
        id: 'task_impossible_2',
        category: 'task',
        name: '不可能完成的任务',
        description: '完成5个被推迟3次以上的任务',
        icon: 'assignment_late',
        color: '#8E44AD',
        tier: 2,
        target: 5
      },
      {
        id: 'task_impossible_3',
        category: 'task',
        name: '奇迹创造者',
        description: '完成15个被推迟3次以上的任务',
        icon: 'assignment_late',
        color: '#8E44AD',
        tier: 3,
        target: 15
      },
      
      // 新增：夜猫子成就
      {
        id: 'login_night_owl',
        category: 'login',
        name: '夜猫子',
        description: '连续3天在晚上10点后使用应用',
        icon: 'nightlight',
        color: '#2C3E50',
        tier: 1,
        target: 3
      },
      {
        id: 'login_night_owl_2',
        category: 'login',
        name: '夜猫子',
        description: '连续7天在晚上10点后使用应用',
        icon: 'nightlight',
        color: '#2C3E50',
        tier: 2,
        target: 7
      },
      {
        id: 'login_night_owl_3',
        category: 'login',
        name: '暗夜守护者',
        description: '连续14天在晚上10点后使用应用',
        icon: 'nightlight',
        color: '#2C3E50',
        tier: 3,
        target: 14
      },
      
      // 笔记相关成就
      {
        id: 'note_creator',
        category: 'note',
        name: '笔记新手',
        description: '创建第一条笔记',
        icon: 'edit_note',
        color: '#FFD166',
        tier: 1,
        target: 1
      },
      {
        id: 'note_collector',
        category: 'note',
        name: '资料收藏家',
        description: '创建10条不同类型的笔记',
        icon: 'note',
        color: '#FFD166',
        tier: 2,
        target: 10
      },
      {
        id: 'note_organizer',
        category: 'note',
        name: '资料整理师',
        description: '创建并分类整理30条笔记',
        icon: 'folder_special',
        color: '#FFD166',
        tier: 3,
        target: 30
      },
      
      // 习惯培养相关成就
      {
        id: 'habit_starter',
        category: 'habit',
        name: '习惯培养者',
        description: '创建并坚持一个习惯7天',
        icon: 'loop',
        color: '#4ECDC4',
        tier: 1,
        target: 7
      },
      {
        id: 'habit_builder',
        category: 'habit',
        name: '习惯养成家',
        description: '坚持3个不同习惯各14天',
        icon: 'trending_up',
        color: '#4ECDC4',
        tier: 2,
        target: 3
      },
      {
        id: 'habit_master',
        category: 'habit',
        name: '习惯大师',
        description: '坚持1个习惯连续30天不间断',
        icon: 'verified',
        color: '#4ECDC4',
        tier: 3,
        target: 30
      },
      
      // 使用频率/连续性成就
      {
        id: 'login_streak_week',
        category: 'login',
        name: '坚持不懈',
        description: '连续7天登录应用',
        icon: 'today',
        color: '#FF9F1C',
        tier: 1,
        target: 7
      },
      {
        id: 'login_streak_month',
        category: 'login',
        name: '坚持不懈',
        description: '连续30天登录应用',
        icon: 'today',
        color: '#FF9F1C',
        tier: 2,
        target: 30
      }
    ];
  }
}

// 导出单例实例
export default new AchievementService(); 