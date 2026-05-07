<template>
  <div class="app-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo-container">
        <div class="logo-icon">
          <i class="material-icons-round" style="font-size: 18px;">home</i>
        </div>
        <div class="logo-text">AI日程助理</div>
      </div>
      
      <div class="user-profile">
        <div class="user-avatar">
          <img src="@/assets/images/default-avatar.png" alt="用户头像" data-is-user-avatar="true" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
        </div>
        <div class="user-info">
          <div class="user-name">{{ sidebarUserName }}</div>
          <div class="user-email">{{ userEmail }}</div>
        </div>
      </div>
      
      <div class="nav-container">
        <router-link to="/dashboard" class="nav-item" :class="{ 'active': $route.path === '/dashboard' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">dashboard</i>
          </div>
          <div class="nav-text">仪表盘</div>
        </router-link>
        <router-link to="/schedule" class="nav-item" :class="{ 'active': $route.path === '/schedule' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">calendar_today</i>
          </div>
          <div class="nav-text">日程规划</div>
        </router-link>
        <router-link to="/notes" class="nav-item" :class="{ 'active': $route.path === '/notes' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">note</i>
          </div>
          <div class="nav-text">备忘录</div>
        </router-link>
        <router-link to="/contacts" class="nav-item" :class="{ 'active': $route.path === '/contacts' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">people</i>
          </div>
          <div class="nav-text">联系人</div>
        </router-link>
        <router-link to="/ai-chat" class="nav-item" :class="{ 'active': $route.path === '/ai-chat' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">psychology</i>
          </div>
          <div class="nav-text">AI辅助决策</div>
        </router-link>
        <router-link to="/self-profile" class="nav-item" :class="{ 'active': $route.path === '/self-profile' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">person</i>
          </div>
          <div class="nav-text">个人主页</div>
        </router-link>
      </div>
      
      <div class="bottom-nav">
        <router-link to="/settings" class="nav-item" :class="{ 'active': $route.path === '/settings' }">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">settings</i>
          </div>
          <div class="nav-text">设置</div>
        </router-link>
        <div class="nav-item" @click="logout">
          <div class="nav-icon">
            <i class="material-icons-round" style="font-size: 18px;">logout</i>
          </div>
          <div class="nav-text">退出</div>
        </div>
      </div>
    </div>
    
    <!-- 主内容区 -->
    <div class="main-container">
      <div class="header">
        <div class="page-title">设置</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">个性化您的体验</div>
        <div class="welcome-subtitle">根据您的喜好自定义应用</div>
      </div>
      
      <div class="dashboard-grid">
        <!-- 账户设置卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>账户设置</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">person</i>
            </div>
          </div>
          <div class="card-content">
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-icon">
                  <i class="material-icons-round">account_circle</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">个人资料</div>
                  <div class="setting-description">修改您的个人信息和头像</div>
                </div>
                <div class="setting-action">
                  <button class="edit-btn">
                    <i class="material-icons-round">edit</i>
                    <span>编辑</span>
                  </button>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon">
                  <i class="material-icons-round">email</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">电子邮件</div>
                  <div class="setting-description">user@example.com</div>
                </div>
                <div class="setting-action">
                  <button class="edit-btn">
                    <i class="material-icons-round">edit</i>
                    <span>修改</span>
                  </button>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon">
                  <i class="material-icons-round">lock</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">密码</div>
                  <div class="setting-description">上次修改于30天前</div>
                </div>
                <div class="setting-action">
                  <button class="edit-btn">
                    <i class="material-icons-round">edit</i>
                    <span>修改</span>
                  </button>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon">
                  <i class="material-icons-round">language</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">语言</div>
                  <div class="setting-description">简体中文</div>
                </div>
                <div class="setting-action">
                  <div class="dropdown-select">
                    <select>
                      <option>简体中文</option>
                      <option>English</option>
                      <option>日本語</option>
                    </select>
                    <i class="material-icons-round">arrow_drop_down</i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 主题设置卡片 -->
        <div class="card">
          <div class="card-title">
            <span>主题设置</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">palette</i>
            </div>
          </div>
          <div class="card-content">
            <div class="theme-options">
              <div class="theme-option-group">
                <div class="option-label">外观模式</div>
                <div class="option-buttons">
                  <button class="theme-btn active">
                    <i class="material-icons-round">light_mode</i>
                    <span>明亮</span>
                  </button>
                  <button class="theme-btn">
                    <i class="material-icons-round">dark_mode</i>
                    <span>暗黑</span>
                  </button>
                  <button class="theme-btn">
                    <i class="material-icons-round">auto_mode</i>
                    <span>系统</span>
                  </button>
                </div>
              </div>
              
              <div class="theme-option-group">
                <div class="option-label">主题色</div>
                <div class="color-options">
                  <div class="color-option purple active"></div>
                  <div class="color-option blue"></div>
                  <div class="color-option green"></div>
                  <div class="color-option orange"></div>
                  <div class="color-option red"></div>
                </div>
              </div>
              
              <div class="theme-option-group">
                <div class="option-label">字体大小</div>
                <div class="font-size-slider">
                  <i class="material-icons-round">text_decrease</i>
                  <input type="range" min="1" max="5" value="3">
                  <i class="material-icons-round">text_increase</i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 通知设置卡片 -->
        <div class="card">
          <div class="card-title">
            <span>通知设置</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">notifications</i>
            </div>
          </div>
          <div class="card-content">
            <div class="notification-settings">
              <div class="notification-item">
                <div class="notification-info">
                  <div class="notification-title">日程提醒</div>
                  <div class="notification-description">即将到来的会议和任务通知</div>
                </div>
                <div class="notification-action">
                  <label class="toggle-switch">
                    <input type="checkbox" checked>
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div class="notification-item">
                <div class="notification-info">
                  <div class="notification-title">任务截止日期</div>
                  <div class="notification-description">提前多久收到截止日期提醒</div>
                </div>
                <div class="notification-action">
                  <div class="dropdown-select small">
                    <select>
                      <option>1小时前</option>
                      <option>3小时前</option>
                      <option>1天前</option>
                    </select>
                    <i class="material-icons-round">arrow_drop_down</i>
                  </div>
                </div>
              </div>
              
              <div class="notification-item">
                <div class="notification-info">
                  <div class="notification-title">生日提醒</div>
                  <div class="notification-description">联系人生日提醒</div>
                </div>
                <div class="notification-action">
                  <label class="toggle-switch">
                    <input type="checkbox" checked>
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div class="notification-item">
                <div class="notification-info">
                  <div class="notification-title">邮件通知</div>
                  <div class="notification-description">接收重要活动的邮件通知</div>
                </div>
                <div class="notification-action">
                  <label class="toggle-switch">
                    <input type="checkbox">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 安全与隐私卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>安全与隐私</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">security</i>
            </div>
          </div>
          <div class="card-content">
            <div class="settings-group">
              <div class="setting-item">
                <div class="setting-icon security">
                  <i class="material-icons-round">fingerprint</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">两步验证</div>
                  <div class="setting-description">增强账户安全性</div>
                </div>
                <div class="setting-action">
                  <label class="toggle-switch">
                    <input type="checkbox">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon security">
                  <i class="material-icons-round">history</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">登录历史</div>
                  <div class="setting-description">查看您的账户活动历史</div>
                </div>
                <div class="setting-action">
                  <button class="view-btn">
                    <i class="material-icons-round">visibility</i>
                    <span>查看</span>
                  </button>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon security">
                  <i class="material-icons-round">devices</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">已登录设备</div>
                  <div class="setting-description">管理当前登录的设备</div>
                </div>
                <div class="setting-action">
                  <button class="view-btn">
                    <i class="material-icons-round">visibility</i>
                    <span>查看</span>
                  </button>
                </div>
              </div>
              
              <div class="setting-item">
                <div class="setting-icon security">
                  <i class="material-icons-round">privacy_tip</i>
                </div>
                <div class="setting-content">
                  <div class="setting-title">数据与隐私</div>
                  <div class="setting-description">管理您的个人数据</div>
                </div>
                <div class="setting-action">
                  <button class="view-btn">
                    <i class="material-icons-round">visibility</i>
                    <span>查看</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import WindowControls from '@/components/ui/WindowControls.vue';
import { useWindowState } from '@/composables/useWindowState';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import { useUserAvatar } from '@/composables/useUserAvatar';
import { useSidebarData } from '@/composables/useSidebarData';
import { ElectronStore } from '@/services/ElectronStore';

export default {
  name: 'SettingsView',
  components: {
    WindowControls,
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();
    
    const { userEmail } = useSidebarData();
    
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    
    // 主题切换状态，使用计算属性与store中的状态保持同步
    const darkMode = computed({
      get: () => store.state.darkMode,
      set: () => {
        store.dispatch('toggleDarkMode');
      }
    });
    
    // 登出功能
    const logout = async () => {
      try {
        window.electronAPI.resizeWindow(707, 500);
        setTimeout(async () => {
          await store.dispatch('logout');
          router.push('/login');
        }, 50);
      } catch (error) {
        console.error('登出失败:', error);
      }
    };
    
    onMounted(() => {
      // 确保窗口状态保持一致
      restoreWindowState();
      
      // 其他初始化代码...
    });
    
    return {
      logout,
      darkMode,
      userEmail,
      sidebarUserName
    };
  }
};
</script>

<style>
/* 导入Material Icons字体 */
@import url('https://fonts.googleapis.com/icon?family=Material+Icons+Round');

/* 基础样式已在全局CSS中定义 */
/* 以下是设置页面特有的样式 */

.settings-group {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.setting-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.setting-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.setting-icon.security {
  background: rgba(255, 107, 107, 0.1);
  color: #FF6B6B;
}

.setting-icon i {
  font-size: 20px;
}

.setting-content {
  flex: 1;
}

.setting-title {
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 4px;
}

.setting-description {
  font-size: 12px;
  color: var(--text-secondary);
}

.setting-action {
  margin-left: 10px;
}

.edit-btn, .view-btn {
  padding: 6px 12px;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  border: none;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.view-btn {
  background: rgba(255, 107, 107, 0.1);
  color: #FF6B6B;
}

.edit-btn:hover {
  background: rgba(88, 76, 228, 0.2);
}

.view-btn:hover {
  background: rgba(255, 107, 107, 0.2);
}

.edit-btn i, .view-btn i {
  font-size: 14px;
}

.dropdown-select {
  position: relative;
  display: flex;
  align-items: center;
}

.dropdown-select.small select {
  padding: 4px 8px;
  font-size: 12px;
}

.dropdown-select select {
  appearance: none;
  padding: 6px 35px 6px 12px;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background: white;
  font-size: 14px;
  cursor: pointer;
}

.dropdown-select i {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--text-secondary);
}

.theme-options {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.theme-option-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.option-label {
  font-weight: 500;
  font-size: 14px;
  color: var(--text-color);
}

.option-buttons {
  display: flex;
  gap: 10px;
}

.theme-btn {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
  background: rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  gap: 5px;
}

.theme-btn i {
  font-size: 20px;
  color: var(--text-secondary);
}

.theme-btn span {
  font-size: 12px;
  color: var(--text-secondary);
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.theme-btn.active {
  background: rgba(88, 76, 228, 0.1);
  border-color: var(--primary-color);
}

.theme-btn.active i, .theme-btn.active span {
  color: var(--primary-color);
}

.color-options {
  display: flex;
  gap: 12px;
  margin-left: 15px;
}

.color-option {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 2px solid transparent;
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.active {
  border-color: white;
  box-shadow: 0 0 0 2px var(--primary-color);
}

.color-option.purple {
  background-color: #584CE4;
}

.color-option.blue {
  background-color: #4A8CFF;
}

.color-option.green {
  background-color: #4ECDC4;
}

.color-option.orange {
  background-color: #FF8A3D;
}

.color-option.red {
  background-color: #FF6B6B;
}

.font-size-slider {
  display: flex;
  align-items: center;
  gap: 10px;
}

.font-size-slider i {
  color: var(--text-secondary);
  font-size: 18px;
}

.font-size-slider input {
  flex: 1;
  accent-color: var(--primary-color);
}

.notification-settings {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.notification-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.notification-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.notification-info {
  flex: 1;
}

.notification-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 3px;
}

.notification-description {
  font-size: 12px;
  color: var(--text-secondary);
}

.notification-action {
  margin-left: 10px;
}

.toggle-switch {
  position: relative;
  display: inline-block;
  width: 40px;
  height: 22px;
}

.toggle-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #ccc;
  transition: .4s;
  border-radius: 34px;
}

.toggle-slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: .4s;
  border-radius: 50%;
}

input:checked + .toggle-slider {
  background-color: var(--primary-color);
}

input:checked + .toggle-slider:before {
  transform: translateX(18px);
}
</style> 