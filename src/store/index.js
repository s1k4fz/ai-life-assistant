import { createStore } from 'vuex';
import { ElectronStore } from '@/services/ElectronStore';

export default createStore({
  state: {
    // 用户相关
    user: null,
    isAuthenticated: false,
    
    // 日程相关
    schedules: [],
    currentSchedule: null,
    
    // 笔记相关
    notes: [],
    currentNote: null,
    
    // 联系人相关
    contacts: [],
    selectedContact: null,
    
    // 聊天分析相关
    chatData: null,
    chatAnalysisResults: null,
    
    // 系统设置
    settings: {
      theme: 'light',
      notifications: true,
      autoBackup: false,
      language: 'zh-CN'
    },
    
    // 主题设置
    darkMode: false,
    
    // 个人主页样式设置
    profileStyle: {
      effect: 'normal',
      opacity: 75
    },
    
    // UI状态
    sidebarCollapsed: false,
    sidebarHovered: false,
    currentView: '',
    loading: false,
    error: null,
    windowIsMaximized: false
  },
  
  getters: {
    // 用户相关
    isLoggedIn: state => state.isAuthenticated,
    currentUser: state => state.user,
    
    // 日程相关
    todaySchedules: state => {
      const today = new Date().toISOString().split('T')[0];
      return state.schedules.filter(s => s.date === today);
    },
    upcomingSchedules: state => {
      const today = new Date().toISOString().split('T')[0];
      return state.schedules.filter(s => s.date > today);
    },
    
    // 笔记相关
    recentNotes: state => {
      return [...state.notes].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 5);
    },
    
    // 设置相关
    isDarkMode: state => state.settings.theme === 'dark'
  },
  
  mutations: {
    // 用户相关
    SET_USER(state, user) {
      state.user = user;
      state.isAuthenticated = !!user;
    },
    
    // 日程相关
    SET_SCHEDULES(state, schedules) {
      state.schedules = schedules;
    },
    ADD_SCHEDULE(state, schedule) {
      state.schedules.push(schedule);
    },
    UPDATE_SCHEDULE(state, { id, updates }) {
      const index = state.schedules.findIndex(s => s.id === id);
      if (index !== -1) {
        state.schedules[index] = { ...state.schedules[index], ...updates };
      }
    },
    DELETE_SCHEDULE(state, id) {
      state.schedules = state.schedules.filter(s => s.id !== id);
    },
    
    // 笔记相关
    SET_NOTES(state, notes) {
      state.notes = notes;
    },
    SET_CURRENT_NOTE(state, note) {
      state.currentNote = note;
    },
    
    // 联系人相关
    SET_CONTACTS(state, contacts) {
      state.contacts = contacts;
    },
    SET_SELECTED_CONTACT(state, contact) {
      state.selectedContact = contact;
    },
    
    // 聊天分析相关
    SET_CHAT_DATA(state, data) {
      state.chatData = data;
    },
    SET_CHAT_ANALYSIS(state, results) {
      state.chatAnalysisResults = results;
    },
    
    // 设置相关
    UPDATE_SETTINGS(state, newSettings) {
      state.settings = { ...state.settings, ...newSettings };
    },
    
    // 个人主页样式设置
    SET_PROFILE_STYLE(state, { effect, opacity }) {
      state.profileStyle = { effect, opacity };
      // 保存到localStorage
      localStorage.setItem('profileStyle', JSON.stringify(state.profileStyle));
    },
    
    // UI状态
    SET_SIDEBAR_STATE(state, collapsed) {
      state.sidebarCollapsed = collapsed;
    },
    SET_SIDEBAR_HOVER(state, isHovered) {
      state.sidebarHovered = isHovered;
    },
    SET_CURRENT_VIEW(state, view) {
      state.currentView = view;
    },
    SET_LOADING(state, status) {
      state.loading = status;
    },
    SET_ERROR(state, error) {
      state.error = error;
    },
    SET_WINDOW_MAXIMIZED(state, isMaximized) {
      state.windowIsMaximized = isMaximized;
    },
    
    // 主题相关
    SET_DARK_MODE(state, isDarkMode) {
      state.darkMode = isDarkMode;
    }
  },
  
  actions: {
    // 用户认证
    login({ commit }, credentials) {
      return new Promise((resolve, reject) => {
        try {
          // 模拟登录请求
          setTimeout(() => {
            const user = { id: 1, name: credentials.username, email: 'user@example.com' };
            
            // 如果个人主页已经保存过用户信息，优先使用保存的姓名/邮箱
            const profile = ElectronStore.get('userProfile');
            if (profile && profile.name) {
              user.name = profile.name;
              if (profile.email) {
                user.email = profile.email;
              }
            }
            commit('SET_USER', user);
            localStorage.setItem('isAuthenticated', 'true');
            localStorage.setItem('user', JSON.stringify(user));
            resolve(user);
          }, 800);
        } catch (error) {
          commit('SET_ERROR', error.message);
          reject(error);
        }
      });
    },
    
    logout({ commit }) {
      return new Promise(resolve => {
        commit('SET_USER', null);
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('user');
        resolve();
      });
    },
    
    // 切换主题
    toggleDarkMode({ commit, state }) {
      const newMode = !state.darkMode;
      commit('SET_DARK_MODE', newMode);
      localStorage.setItem('darkMode', newMode.toString());
      return newMode;
    },
    
    // 初始化应用
    async initializeApp({ commit, dispatch, state }) {
      commit('SET_LOADING', true);
      
      try {
        // 恢复用户会话
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          try {
            const user = JSON.parse(savedUser);
            commit('SET_USER', user);
            commit('SET_AUTH', true);
          } catch (e) {
            console.error('解析用户数据失败:', e);
          }
        }
        
        // 恢复主题设置
        const savedDarkMode = localStorage.getItem('darkMode');
        if (savedDarkMode !== null) {
          commit('SET_DARK_MODE', savedDarkMode === 'true');
        }
        
        // 恢复个人主页样式设置
        const savedProfileStyle = localStorage.getItem('profileStyle');
        if (savedProfileStyle) {
          try {
            const profileStyle = JSON.parse(savedProfileStyle);
            commit('SET_PROFILE_STYLE', profileStyle);
          } catch (e) {
            console.error('解析个人主页样式数据失败:', e);
          }
        }
        
        // 恢复设置
        const savedSettings = localStorage.getItem('settings');
        if (savedSettings) {
          commit('UPDATE_SETTINGS', JSON.parse(savedSettings));
        }
        
        // 覆盖用户名：如果个人主页已保存姓名，确保state.user同步
        const profile = ElectronStore.get('userProfile');
        if (profile && profile.name) {
          const mergedUser = { ...(state.user || {}), name: profile.name };
          if (profile.email) {
            mergedUser.email = profile.email;
          }
          commit('SET_USER', mergedUser);
          localStorage.setItem('user', JSON.stringify(mergedUser));
        }
        
        commit('SET_LOADING', false);
      } catch (error) {
        commit('SET_ERROR', '初始化应用失败');
        commit('SET_LOADING', false);
      }
    },
    
    // 保存设置
    saveSettings({ commit, state }, newSettings) {
      const updatedSettings = { ...state.settings, ...newSettings };
      commit('UPDATE_SETTINGS', updatedSettings);
      localStorage.setItem('settings', JSON.stringify(updatedSettings));
    },
    
    // 更新窗口最大化状态
    updateWindowState({ commit }, isMaximized) {
      commit('SET_WINDOW_MAXIMIZED', isMaximized);
    },
    
    // 保存个人主页样式设置
    saveProfileStyle({ commit }, styleData) {
      commit('SET_PROFILE_STYLE', styleData);
    }
  },
  
  modules: {
    // 可以在这里添加模块化的Store
  }
}); 