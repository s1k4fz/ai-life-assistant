<template>
  <div class="main-layout">
    <SidebarNav />
    <div class="content-area">
      <header class="header">
        <div class="page-title">
          <h1>{{ pageTitle }}</h1>
        </div>
        <div class="header-actions">
          <button class="search-btn">
            <i class="icon-search"></i>
            <span>搜索</span>
          </button>
          <button class="notification-btn">
            <i class="icon-notification"></i>
            <span class="notification-badge" v-if="unreadNotifications > 0">{{ unreadNotifications }}</span>
          </button>
          <button class="profile-btn" @click="goToProfile">
            <div class="avatar" v-if="user">{{ user.name.charAt(0) }}</div>
          </button>
        </div>
      </header>
      
      <main class="main-content">
        <slot></slot>
      </main>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter, useRoute } from 'vue-router';
import SidebarNav from './Sidebar.vue';

export default {
  name: 'MainLayout',
  components: {
    SidebarNav
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    const route = useRoute();
    
    const user = computed(() => store.state.user);
    const unreadNotifications = computed(() => 0); // 暂时写死为0
    
    // 根据当前路由获取页面标题
    const pageTitle = computed(() => {
      const routeMap = {
        '/dashboard': '主页',
        '/schedule': '日程规划',
        '/notes': '备忘录',
        '/profile': '个人档案',
        '/contacts': '人际关系',
        '/self-profile': '个人主页',
        '/ai-chat': 'AI助手',
        '/insights': '数据洞察',
        '/settings': '设置'
      };
      
      return routeMap[route.path] || '未知页面';
    });
    
    const goToProfile = () => {
      router.push('/profile');
    };
    
    return {
      user,
      unreadNotifications,
      pageTitle,
      goToProfile
    };
  }
};
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
  opacity: 1;
  transition: opacity 0.3s ease-in-out;
}

.main-layout.fade-out {
  opacity: 0;
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(230, 230, 230, 0.7);
}

.page-title h1 {
  font-size: 20px;
  font-weight: 600;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.search-btn,
.notification-btn,
.profile-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  background: transparent;
  border: none;
  border-radius: 8px;
  padding: 0 16px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.search-btn:hover,
.notification-btn:hover,
.profile-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.search-btn {
  background-color: rgba(0, 0, 0, 0.03);
}

.search-btn i {
  margin-right: 8px;
}

.notification-btn {
  width: 40px;
  padding: 0;
  position: relative;
}

.notification-badge {
  position: absolute;
  top: 6px;
  right: 8px;
  width: 16px;
  height: 16px;
  background-color: #ef4444;
  color: white;
  border-radius: 50%;
  font-size: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.profile-btn {
  width: 40px;
  padding: 0;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.main-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background-color: #f9fafb;
}

/* 图标库应替换为实际使用的图标字体 */
</style> 