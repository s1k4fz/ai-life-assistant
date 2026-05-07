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
        <div class="page-title">联系人</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">人际关系</div>
        <div class="welcome-subtitle">高效管理您的社交网络</div>
        <button class="add-contact-btn">
          <i class="material-icons-round">person_add</i>
          <span>添加联系人</span>
        </button>
      </div>
      
      <div class="dashboard-grid">
        <!-- 常用联系人卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>常用联系人</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">star</i>
            </div>
          </div>
          <div class="card-content">
            <div class="contacts-list">
              <div class="contact-row">
                <div class="contact-avatar">ZL</div>
                <div class="contact-info">
                  <div class="contact-name">张莉</div>
                  <div class="contact-role">产品经理</div>
                </div>
                <div class="contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">chat</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">phone</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">email</i>
                  </button>
                </div>
              </div>
              
              <div class="contact-row">
                <div class="contact-avatar">WJ</div>
                <div class="contact-info">
                  <div class="contact-name">王杰</div>
                  <div class="contact-role">技术总监</div>
                </div>
                <div class="contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">chat</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">phone</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">email</i>
                  </button>
                </div>
              </div>
              
              <div class="contact-row">
                <div class="contact-avatar">LY</div>
                <div class="contact-info">
                  <div class="contact-name">李阳</div>
                  <div class="contact-role">UI设计师</div>
                </div>
                <div class="contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">chat</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">phone</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">email</i>
                  </button>
                </div>
              </div>
              
              <div class="contact-row">
                <div class="contact-avatar">CH</div>
                <div class="contact-info">
                  <div class="contact-name">陈辉</div>
                  <div class="contact-role">市场专员</div>
                </div>
                <div class="contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">chat</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">phone</i>
                  </button>
                  <button class="action-btn">
                    <i class="material-icons-round">email</i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 联系人群组卡片 -->
        <div class="card">
          <div class="card-title">
            <span>联系人群组</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">group</i>
            </div>
          </div>
          <div class="card-content">
            <div class="group-list">
              <div class="group-item">
                <div class="group-icon">
                  <i class="material-icons-round">business</i>
                </div>
                <div class="group-info">
                  <div class="group-name">产品团队</div>
                  <div class="group-count">8名成员</div>
                </div>
                <div class="group-action">
                  <i class="material-icons-round">arrow_forward_ios</i>
                </div>
              </div>
              
              <div class="group-item">
                <div class="group-icon">
                  <i class="material-icons-round">code</i>
                </div>
                <div class="group-info">
                  <div class="group-name">研发小组</div>
                  <div class="group-count">12名成员</div>
                </div>
                <div class="group-action">
                  <i class="material-icons-round">arrow_forward_ios</i>
                </div>
              </div>
              
              <div class="group-item">
                <div class="group-icon">
                  <i class="material-icons-round">palette</i>
                </div>
                <div class="group-info">
                  <div class="group-name">设计师圈子</div>
                  <div class="group-count">5名成员</div>
                </div>
                <div class="group-action">
                  <i class="material-icons-round">arrow_forward_ios</i>
                </div>
              </div>
              
              <div class="group-item">
                <div class="group-icon">
                  <i class="material-icons-round">campaign</i>
                </div>
                <div class="group-info">
                  <div class="group-name">市场部</div>
                  <div class="group-count">6名成员</div>
                </div>
                <div class="group-action">
                  <i class="material-icons-round">arrow_forward_ios</i>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 生日提醒卡片 -->
        <div class="card">
          <div class="card-title">
            <span>生日提醒</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">cake</i>
            </div>
          </div>
          <div class="card-content">
            <div class="birthday-list">
              <div class="birthday-item upcoming">
                <div class="birthday-date">
                  <div class="date-day">15</div>
                  <div class="date-month">6月</div>
                </div>
                <div class="birthday-info">
                  <div class="birthday-name">刘明</div>
                  <div class="birthday-countdown">3天后</div>
                </div>
                <div class="birthday-action">
                  <button class="remind-btn">提醒</button>
                </div>
              </div>
              
              <div class="birthday-item">
                <div class="birthday-date">
                  <div class="date-day">22</div>
                  <div class="date-month">6月</div>
                </div>
                <div class="birthday-info">
                  <div class="birthday-name">赵静</div>
                  <div class="birthday-countdown">10天后</div>
                </div>
                <div class="birthday-action">
                  <button class="remind-btn">提醒</button>
                </div>
              </div>
              
              <div class="birthday-item">
                <div class="birthday-date">
                  <div class="date-day">05</div>
                  <div class="date-month">7月</div>
                </div>
                <div class="birthday-info">
                  <div class="birthday-name">周强</div>
                  <div class="birthday-countdown">23天后</div>
                </div>
                <div class="birthday-action">
                  <button class="remind-btn">提醒</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 近期联系人卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>近期联系人</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">history</i>
            </div>
          </div>
          <div class="card-content">
            <div class="recent-contacts">
              <div class="recent-contact-item">
                <div class="contact-avatar">XM</div>
                <div class="recent-contact-info">
                  <div class="contact-name">徐敏</div>
                  <div class="recent-contact-detail">
                    <span class="contact-time">今天 09:45</span>
                    <span class="contact-method">电话通话 (5分钟)</span>
                  </div>
                </div>
                <div class="recent-contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">call_made</i>
                  </button>
                </div>
              </div>
              
              <div class="recent-contact-item">
                <div class="contact-avatar">YF</div>
                <div class="recent-contact-info">
                  <div class="contact-name">杨帆</div>
                  <div class="recent-contact-detail">
                    <span class="contact-time">昨天 15:20</span>
                    <span class="contact-method">电子邮件</span>
                  </div>
                </div>
                <div class="recent-contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">mail</i>
                  </button>
                </div>
              </div>
              
              <div class="recent-contact-item">
                <div class="contact-avatar">WL</div>
                <div class="recent-contact-info">
                  <div class="contact-name">王磊</div>
                  <div class="recent-contact-detail">
                    <span class="contact-time">昨天 11:30</span>
                    <span class="contact-method">视频会议 (30分钟)</span>
                  </div>
                </div>
                <div class="recent-contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">videocam</i>
                  </button>
                </div>
              </div>
              
              <div class="recent-contact-item">
                <div class="contact-avatar">ZX</div>
                <div class="recent-contact-info">
                  <div class="contact-name">张旭</div>
                  <div class="recent-contact-detail">
                    <span class="contact-time">2天前</span>
                    <span class="contact-method">短信消息</span>
                  </div>
                </div>
                <div class="recent-contact-actions">
                  <button class="action-btn">
                    <i class="material-icons-round">chat</i>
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
import { onMounted, ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import WindowControls from '@/components/ui/WindowControls.vue';
import { useWindowState } from '@/composables/useWindowState';
import { useUserAvatar } from '@/composables/useUserAvatar';
import { useSidebarData } from '@/composables/useSidebarData';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';

export default {
  name: 'ContactsView',
  components: {
    WindowControls,
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();

    // 初始化侧边栏数据 (邮箱)
    const { userEmail } = useSidebarData();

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
      darkMode,
      logout,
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
/* 以下是联系人页面特有的样式 */

.add-contact-btn {
  margin-top: 12px;
  padding: 8px 16px;
  background-color: var(--primary-color);
  color: white;
  border: none;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-contact-btn:hover {
  background-color: var(--primary-dark);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.2);
}

.contacts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.contact-row {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.contact-row:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.contact-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 16px;
  margin-right: 12px;
}

.contact-info {
  flex: 1;
}

.contact-name {
  font-weight: 600;
  font-size: 15px;
  margin-bottom: 4px;
}

.contact-role {
  font-size: 12px;
  color: var(--text-secondary);
}

.contact-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(88, 76, 228, 0.2);
  transform: scale(1.1);
}

.action-btn i {
  font-size: 16px;
}

.group-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.group-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.group-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.group-icon {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.group-icon i {
  font-size: 18px;
}

.group-info {
  flex: 1;
}

.group-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 2px;
}

.group-count {
  font-size: 12px;
  color: var(--text-secondary);
}

.group-action {
  color: var(--text-secondary);
}

.group-action i {
  font-size: 14px;
}

.birthday-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.birthday-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.birthday-item.upcoming {
  background: rgba(255, 192, 105, 0.2);
}

.birthday-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.birthday-item.upcoming:hover {
  background: rgba(255, 192, 105, 0.3);
}

.birthday-date {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: var(--primary-color);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.date-day {
  font-weight: 600;
  font-size: 16px;
  line-height: 1;
}

.date-month {
  font-size: 10px;
}

.birthday-info {
  flex: 1;
}

.birthday-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 2px;
}

.birthday-countdown {
  font-size: 12px;
  color: var(--text-secondary);
}

.birthday-item.upcoming .birthday-countdown {
  color: #FF6B6B;
  font-weight: 500;
}

.birthday-action {
  margin-left: 8px;
}

.remind-btn {
  padding: 4px 10px;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.remind-btn:hover {
  background: rgba(88, 76, 228, 0.2);
}

.recent-contacts {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.recent-contact-item {
  display: flex;
  align-items: center;
  padding: 12px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.recent-contact-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.recent-contact-info {
  flex: 1;
  margin-left: 12px;
}

.recent-contact-detail {
  font-size: 12px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.contact-time {
  font-weight: 500;
}

.contact-method {
  position: relative;
}

.contact-method:before {
  content: '•';
  margin-right: 8px;
}

.recent-contact-actions {
  margin-left: 8px;
}
</style> 