<template>
  <div class="sidebar" :class="{ 'collapsed': collapsed }">
    <div class="logo-container">
      <img src="@/assets/logo.svg" alt="AI日程助理" class="logo" />
      <span class="app-name" v-if="!collapsed">AI日程助理</span>
    </div>
    
    <div class="user-profile" v-if="!collapsed && user">
      <div class="avatar">{{ user.name.charAt(0) }}</div>
      <div class="user-info">
        <div class="user-name">{{ user.name }}</div>
        <div class="user-email">{{ user.email }}</div>
      </div>
    </div>
    
    <nav class="menu">
      <router-link 
        v-for="item in menuItems" 
        :key="item.path" 
        :to="item.path"
        class="menu-item"
        :class="{ 'active': currentRoute === item.path }"
      >
        <i :class="item.icon"></i>
        <span class="menu-text" v-if="!collapsed">{{ item.name }}</span>
      </router-link>
    </nav>
    
    <div class="sidebar-footer">
      <button class="collapse-btn" @click="toggleCollapse">
        <i :class="collapsed ? 'icon-right' : 'icon-left'"></i>
      </button>
      
      <button class="settings-btn" @click="goToSettings">
        <i class="icon-settings"></i>
        <span v-if="!collapsed">设置</span>
      </button>
      
      <button class="logout-btn" @click="logout">
        <i class="icon-logout"></i>
        <span v-if="!collapsed">退出</span>
      </button>
    </div>
  </div>
</template>

<script>
import { computed, ref } from 'vue';
import { useStore } from 'vuex';
import { useRouter, useRoute } from 'vue-router';
import { handleLogout } from '@/utils/windowManager';

export default {
  name: 'SidebarNav',
  setup() {
    const store = useStore();
    const router = useRouter();
    const route = useRoute();
    
    const user = computed(() => store.state.user);
    const collapsed = computed(() => store.state.sidebarCollapsed);
    const currentRoute = computed(() => route.path);
    
    const menuItems = [
      { name: '主页', path: '/dashboard', icon: 'icon-home' },
      { name: '日程规划', path: '/schedule', icon: 'icon-calendar' },
      { name: '备忘录', path: '/notes', icon: 'icon-note' },
      { name: '联系人', path: '/contacts', icon: 'icon-users' },
      { name: 'AI辅助决策', path: '/ai-chat', icon: 'icon-bot' },
      { name: '个人主页', path: '/self-profile', icon: 'icon-person' },
      { name: '数据分析', path: '/insights', icon: 'icon-chart' },
    ];
    
    const toggleCollapse = () => {
      store.commit('SET_SIDEBAR_STATE', !collapsed.value);
    };
    
    const goToSettings = () => {
      router.push('/settings');
    };
    
    const logout = async () => {
      // 添加淡出动画效果
      document.querySelector('.main-layout').classList.add('fade-out');
      
      // 使用窗口管理器处理登出
      handleLogout(async () => {
        // 执行登出
        await store.dispatch('logout');
        router.push('/login');
      });
    };
    
    return {
      user,
      collapsed,
      currentRoute,
      menuItems,
      toggleCollapse,
      goToSettings,
      logout
    };
  }
};
</script>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 240px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-right: 1px solid rgba(230, 230, 230, 0.7);
  transition: width 0.3s ease;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 70px;
}

.logo-container {
  display: flex;
  align-items: center;
  padding: 20px;
  margin-bottom: 10px;
}

.logo {
  width: 32px;
  height: 32px;
}

.app-name {
  margin-left: 12px;
  font-size: 16px;
  font-weight: 600;
}

.user-profile {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  margin-bottom: 20px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.user-info {
  margin-left: 12px;
}

.user-name {
  font-weight: 600;
  font-size: 14px;
}

.user-email {
  font-size: 12px;
  color: #6b7280;
}

.menu {
  flex: 1;
  overflow-y: auto;
  padding: 0 10px;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 12px;
  margin-bottom: 4px;
  border-radius: 10px;
  text-decoration: none;
  color: var(--text-color);
  transition: all 0.2s ease;
}

.menu-item:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.menu-item.active {
  background-color: var(--primary-color);
  color: white;
}

.menu-item i {
  font-size: 18px;
  width: 24px;
  text-align: center;
}

.menu-text {
  margin-left: 10px;
  font-size: 14px;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid rgba(230, 230, 230, 0.7);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.collapse-btn,
.settings-btn,
.logout-btn {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  color: var(--text-color);
  transition: background-color 0.2s ease;
}

.collapse-btn:hover,
.settings-btn:hover,
.logout-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.logout-btn {
  color: #ef4444;
}

i {
  font-size: 18px;
  margin-right: 10px;
}

/* 图标库应替换为实际使用的图标字体 */
</style> 