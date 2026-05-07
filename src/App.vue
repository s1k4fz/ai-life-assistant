<template>
  <div id="app" :class="{ 'dark-mode': isDarkMode }">    
    <router-view v-slot="{ Component, route }">
      <keep-alive :include="['AiChatView']">
        <component :is="Component" v-if="route.meta.keepAlive" />
      </keep-alive>
      <component :is="Component" v-if="!route.meta.keepAlive" />
    </router-view>
    <WindowControls v-if="showWindowControls" />
  </div>
</template>

<script>
import { onMounted, onUnmounted, computed, watch } from 'vue';
import { useStore } from 'vuex';
import { useRouter, useRoute } from 'vue-router';
import WindowControls from '@/components/ui/WindowControls.vue';
import { initWindowStateListener, restoreWindowState } from '@/utils/windowManager';

export default {
  name: 'App',
  components: {
    WindowControls
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    const route = useRoute();
    
    // 计算是否处于暗色模式
    const isDarkMode = computed(() => store.state.darkMode);
    
    // 监视暗色模式变化，更新HTML元素的类
    watch(isDarkMode, (newValue) => {
      if (newValue) {
        document.documentElement.classList.add('dark-mode');
      } else {
        document.documentElement.classList.remove('dark-mode');
      }
    }, { immediate: true });
    
    // 计算是否显示窗口控制按钮
    const showWindowControls = computed(() => {
      return true;
    });
    
    // 注册全局鼠标移动事件处理函数
    const handleMouseMove = (event) => {
      // 检查所有页面的侧边栏元素
      const sidebars = document.querySelectorAll('.sidebar');
      if (sidebars.length > 0) {
        let isHovered = false;
        
        sidebars.forEach(sidebar => {
          const rect = sidebar.getBoundingClientRect();
          // 判断鼠标是否在侧边栏区域内
          if (
            event.clientX >= rect.left &&
            event.clientX <= rect.right &&
            event.clientY >= rect.top &&
            event.clientY <= rect.bottom
          ) {
            isHovered = true;
          }
        });
        
        // 更新全局状态
        store.commit('SET_SIDEBAR_HOVER', isHovered);
        
        // 更新body属性以控制CSS
        document.body.setAttribute('data-sidebar-hovered', isHovered);
      }
    };
    
    // 当路由变化时保持侧边栏状态
    const preserveSidebarState = () => {
      // 从store获取当前悬停状态
      const isHovered = store.state.sidebarHovered;
      // 更新body属性
      document.body.setAttribute('data-sidebar-hovered', isHovered);
    };
    
    onMounted(() => {
      // 初始化应用状态
      store.dispatch('initializeApp');
      
      // 添加鼠标移动事件监听
      document.addEventListener('mousemove', handleMouseMove);
      
      // 监听路由变化事件
      window.addEventListener('popstate', preserveSidebarState);
      
      // 初始化窗口状态监听
      initWindowStateListener();
      
      // 监听Vue路由变化
      router.beforeEach((to, from, next) => {
        preserveSidebarState();
        
        // 在路由变化后恢复窗口状态
        if (from.path !== '/login' && to.path !== '/login') {
          // 使用setTimeout确保路由动作先完成
          setTimeout(() => {
            restoreWindowState();
          }, 50);
        }
        next();
      });
      
      // 初始化时应用当前侧边栏状态
      preserveSidebarState();

      // **********************************
      // 更新：在 mousedown 和 click 捕获阶段都强制聚焦
      const forceFocus = (e) => {
        if (e.button !== undefined && e.button !== 0) return; // 仅左键
        let el = e.target;
        // 向上寻找最近的可编辑元素
        if (el && !(el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) {
          el = el.closest('input, textarea, [contenteditable="true"]');
        }
        if (el) {
          // 若可 focus
          if (typeof el.focus === 'function' && document.activeElement !== el) {
            el.focus({ preventScroll: true });
          }
        }
      };
      ['mousedown', 'click'].forEach((evt) => {
        document.addEventListener(evt, forceFocus, true);
      });
      // **********************************
    });
    
    onUnmounted(() => {
      // 移除鼠标移动事件监听
      document.removeEventListener('mousemove', handleMouseMove);
      
      // 移除路由变化事件监听
      window.removeEventListener('popstate', preserveSidebarState);
    });
    
    return {
      showWindowControls,
      isDarkMode
    };
  }
};
</script>

<style>
/* 全局样式 */
:root {
  --primary-color: #584CE4;
  --primary-light: #7A70F0;
  --primary-dark: #4a40d0;
  --text-color: #333;
  --text-secondary: #777;
  --bg-color: #F0F2F5;
  --card-bg: rgba(255, 255, 255, 0.7);
  --glass-bg: rgba(255, 255, 255, 0.5);
  --box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
  --success-color: #4CAF50;
  --warning-color: #FFC107;
  --error-color: #FF5252;
  --info-color: #2196F3;
  --card-bg-color: #F0F2F5;
  --user-avatar-url: url('@/assets/images/default-avatar.png');
  --sidebar-width-collapsed: 60px;
}

/* 暗色主题变量 */
.dark-mode {
  --primary-color: #7A70F0;
  --primary-light: #988ef5;
  --primary-dark: #4a40d0;
  --text-color: #E0E0E0;
  --text-secondary: #aaa;
  --bg-color: #1A1A1A;
  --card-bg: rgba(40, 40, 40, 0.7);
  --glass-bg: rgba(40, 40, 40, 0.5);
  --box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  --success-color: #66BB6A;
  --warning-color: #FFCA28;
  --error-color: #FF5252;
  --info-color: #42A5F5;
  --card-bg-color: #2A2A2A;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: "Microsoft YaHei", "Segoe UI", sans-serif;
}

html, body {
  height: 100%;
  color: var(--text-color);
  background-color: transparent !important;
  overflow: hidden;
  border: none !important;
  transition: color 0.3s ease;
}

#app {
  height: 100vh;
  width: 100vw;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
  background-color: transparent !important;
  border: none !important;
}

/* 全局侧边栏样式控制 */
.sidebar {
  transition: width 0.3s ease !important;
}

body[data-sidebar-hovered="true"] .sidebar {
  width: var(--sidebar-width, 240px) !important;
}

body:not([data-sidebar-hovered="true"]) .sidebar {
  width: var(--sidebar-width-collapsed, 68px) !important;
  overflow: hidden !important;
}

body[data-sidebar-hovered="true"] .sidebar .logo-text,
body[data-sidebar-hovered="true"] .sidebar .user-info,
body[data-sidebar-hovered="true"] .sidebar .nav-text,
body[data-sidebar-hovered="true"] .sidebar span:not(.notification-badge) {
  opacity: 1 !important;
  visibility: visible !important;
  transform: translateX(0) !important;
  transition: none !important;
}

/* 在侧边栏悬停状态下，页面加载时对文字元素预设样式 */
body[data-sidebar-hovered="true"] .app-container .sidebar .logo-text,
body[data-sidebar-hovered="true"] .app-container .sidebar .user-info,
body[data-sidebar-hovered="true"] .app-container .sidebar .user-info *,
body[data-sidebar-hovered="true"] .app-container .sidebar .nav-text {
  opacity: 1 !important;
  transform: translateX(0) !important;
  visibility: visible !important;
  transition: none !important;
}

/* 暗色模式样式覆盖 */
.dark-mode .app-container {
  background-color: var(--bg-color);
}

.dark-mode .card,
.dark-mode .search-container {
  background-color: var(--card-bg-color);
  color: var(--text-color);
}

.dark-mode .task-item,
.dark-mode .ai-suggestion,
.dark-mode .calendar-widget {
  background-color: rgba(60, 60, 60, 0.3);
}

/* 日程规划页面暗黑模式样式 */
.dark-mode .schedule-item,
.dark-mode .date-schedule-item {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .schedule-item:hover,
.dark-mode .date-schedule-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* 日历部件暗黑模式样式 */
.dark-mode .calendar-days .day {
  color: var(--text-color);
  background-color: rgba(50, 50, 50, 0.1);
}

.dark-mode .calendar-days .day:hover {
  background-color: rgba(88, 76, 228, 0.2);
}

.dark-mode .calendar-days .day.prev-month,
.dark-mode .calendar-days .day.next-month {
  color: var(--text-secondary);
  background-color: rgba(40, 40, 40, 0.1);
}

.dark-mode .calendar-days .day.has-event::after {
  background-color: var(--primary-light);
}

/* 时间分布条暗黑模式样式 */
.dark-mode .time-bar-container,
.dark-mode .category-bar-container {
  background-color: rgba(40, 40, 40, 0.3);
  border-radius: 5px;
}

.dark-mode .time-bar {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

/* 备忘录页面暗黑模式样式 */
.dark-mode .note-item {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .note-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .edit-item {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .edit-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

/* 联系人页面暗黑模式样式 */
.dark-mode .contact-item,
.dark-mode .group-item,
.dark-mode .birthday-item,
.dark-mode .recent-contact-item,
.dark-mode .contact-row {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .contact-item:hover,
.dark-mode .group-item:hover,
.dark-mode .birthday-item:hover,
.dark-mode .recent-contact-item:hover,
.dark-mode .contact-row:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

/* 常用联系人卡片特殊样式 */
.dark-mode .frequent-contact-item {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .frequent-contact-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .contact-avatar-container,
.dark-mode .contact-avatar {
  background-color: rgba(60, 60, 60, 0.5);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .contact-name,
.dark-mode .contact-title {
  color: var(--text-color);
}

.dark-mode .contact-role,
.dark-mode .contact-category {
  color: var(--text-secondary);
  border-bottom-color: rgba(80, 80, 80, 0.3);
}

.dark-mode .contact-letter-index {
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-light);
}

.dark-mode .contact-detail-info {
  background-color: rgba(40, 40, 40, 0.3);
  border-color: rgba(80, 80, 80, 0.3);
}

.dark-mode .contact-action-btn {
  background-color: rgba(50, 50, 50, 0.3);
  color: var(--text-color);
}

.dark-mode .contact-action-btn:hover {
  background-color: rgba(88, 76, 228, 0.2);
  color: var(--primary-light);
}

.dark-mode .empty-state-message {
  color: var(--text-secondary);
}

/* AI辅助决策页面暗黑模式样式 - 增强版 */
.dark-mode .chat-message,
.dark-mode .decision-mode-item,
.dark-mode .insight-item,
.dark-mode .analysis-record-item,
.dark-mode .data-connection-item,
.dark-mode .ai-chat-message,
.dark-mode .ai-decision-card,
.dark-mode .insight-card,
.dark-mode .analysis-history-item,
.dark-mode .data-source-item {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(70, 70, 70, 0.3);
}

.dark-mode .chat-message:hover,
.dark-mode .decision-mode-item:hover,
.dark-mode .insight-item:hover,
.dark-mode .analysis-record-item:hover,
.dark-mode .data-connection-item:hover,
.dark-mode .ai-chat-message:hover,
.dark-mode .ai-decision-card:hover,
.dark-mode .insight-card:hover,
.dark-mode .analysis-history-item:hover,
.dark-mode .data-source-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .chat-message.user,
.dark-mode .ai-chat-message.user {
  background-color: rgba(88, 76, 228, 0.2);
  border-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .chat-message.ai,
.dark-mode .ai-chat-message.ai {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .chat-input,
.dark-mode .ai-chat-input {
  background-color: rgba(40, 40, 40, 0.3);
  border-color: rgba(80, 80, 80, 0.5);
  color: var(--text-color);
}

.dark-mode .chat-input:focus,
.dark-mode .ai-chat-input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(122, 112, 240, 0.2);
}

.dark-mode .prompt-example,
.dark-mode .ai-prompt-suggestion {
  background-color: rgba(50, 50, 50, 0.3);
}

.dark-mode .prompt-example:hover,
.dark-mode .ai-prompt-suggestion:hover {
  background-color: rgba(88, 76, 228, 0.2);
}

.dark-mode .decision-option,
.dark-mode .ai-option {
  background-color: rgba(40, 40, 40, 0.3);
  border-color: rgba(80, 80, 80, 0.3);
}

.dark-mode .decision-option.selected,
.dark-mode .ai-option.selected {
  background-color: rgba(88, 76, 228, 0.2);
  border-color: var(--primary-color);
}

.dark-mode .decision-option:hover,
.dark-mode .ai-option:hover {
  background-color: rgba(60, 60, 60, 0.5);
}

.dark-mode .insight-metric {
  color: var(--primary-light);
}

.dark-mode .insight-description {
  color: var(--text-secondary);
}

.dark-mode .data-source-icon {
  background-color: rgba(60, 60, 60, 0.5);
}

.dark-mode .data-source-status.connected {
  color: var(--success-color);
}

.dark-mode .data-source-status.disconnected {
  color: var(--error-color);
}

/* AI辅助决策页面卡片内元素暗黑模式样式 */
.dark-mode .quick-prompts {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(70, 70, 70, 0.3);
}

.dark-mode .quick-prompt-item {
  background-color: rgba(88, 76, 228, 0.1);
}

.dark-mode .quick-prompt-item:hover {
  background-color: rgba(88, 76, 228, 0.2);
}

.dark-mode .ai-mode-item,
.dark-mode .insight-item,
.dark-mode .analysis-item,
.dark-mode .data-source-item {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(70, 70, 70, 0.3);
}

.dark-mode .ai-mode-item:hover,
.dark-mode .insight-item:hover,
.dark-mode .analysis-item:hover,
.dark-mode .data-source-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .ai-mode-item.active {
  background-color: rgba(88, 76, 228, 0.15);
  border-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .data-source-item.active {
  border-color: rgba(78, 205, 196, 0.3);
}

.dark-mode .analysis-time,
.dark-mode .ai-mode-desc,
.dark-mode .insight-text,
.dark-mode .data-source-status:not(.connected) {
  color: var(--text-secondary);
}

/* 设置页面暗黑模式样式 - 增强版 */
.dark-mode .setting-item,
.dark-mode .theme-option,
.dark-mode .notification-setting,
.dark-mode .setting-card,
.dark-mode .theme-card,
.dark-mode .notification-card {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .setting-item:hover,
.dark-mode .theme-option:hover,
.dark-mode .notification-setting:hover,
.dark-mode .setting-card:hover,
.dark-mode .theme-card:hover,
.dark-mode .notification-card:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .setting-control input,
.dark-mode .setting-control select,
.dark-mode .setting-control textarea,
.dark-mode .theme-control input,
.dark-mode .theme-control select,
.dark-mode .notification-control input {
  background-color: rgba(40, 40, 40, 0.5);
  color: var(--text-color);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .setting-control input:focus,
.dark-mode .setting-control select:focus,
.dark-mode .setting-control textarea:focus,
.dark-mode .theme-control input:focus,
.dark-mode .theme-control select:focus,
.dark-mode .notification-control input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(122, 112, 240, 0.2);
}

.dark-mode .color-preview {
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .theme-preview-card {
  border-color: rgba(80, 80, 80, 0.5);
  background-color: rgba(40, 40, 40, 0.3);
}

.dark-mode .theme-preview-card.active {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(122, 112, 240, 0.2);
}

.dark-mode .notification-toggle {
  background-color: rgba(40, 40, 40, 0.5);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .notification-toggle.active {
  background-color: var(--primary-color);
}

.dark-mode .setting-description,
.dark-mode .theme-description,
.dark-mode .notification-description {
  color: var(--text-secondary);
}

/* 个人主页暗黑模式样式 */
.dark-mode .stat-card {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .stat-card:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .status-option {
  background-color: rgba(40, 40, 40, 0.3);
}

.dark-mode .status-option.selected {
  background-color: rgba(88, 76, 228, 0.25);
}

.dark-mode .status-option:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .status-message {
  background-color: rgba(40, 40, 40, 0.3);
  color: var(--text-color);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .social-link {
  background-color: rgba(50, 50, 50, 0.5);
}

.dark-mode .social-link:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .add-social-btn {
  background-color: transparent;
  border-color: rgba(80, 80, 80, 0.5);
  color: var(--primary-light);
}

.dark-mode .add-social-btn:hover {
  background-color: rgba(88, 76, 228, 0.2);
  border-color: var(--primary-color);
}

.dark-mode .achievement {
  background-color: rgba(50, 50, 50, 0.0);
}

.dark-mode .achievement:hover {
  background-color: rgba(60, 60, 60, 0.5);
}

.dark-mode .timeline-item:not(:last-child):before {
  background-color: rgba(80, 80, 80, 0.3);
}

.dark-mode .profile-header-section::after {
  background-color: rgba(40, 40, 40, calc(var(--opacity, 75) / 100));
}

.dark-mode .frosted-glass::after {
  background-color: rgba(30, 30, 30, calc(var(--opacity, 75) / 100 * 0.8));
}

.dark-mode .gaussian-blur::after {
  background-color: rgba(25, 25, 25, calc(var(--opacity, 75) / 100 * 0.7));
}

.dark-mode .profile-meta-item,
.dark-mode .profile-bio {
  color: var(--text-color);
}

.dark-mode .editable-item:hover {
  background-color: rgba(88, 76, 228, 0.15);
}

/* 个人主页用户名、分享按钮和设置按钮的暗黑模式样式 */
.dark-mode .profile-name {
  color: var(--text-color);
}

.dark-mode .share-profile-btn {
  background-color: rgba(50, 50, 50, 0.7);
  color: var(--text-color);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.dark-mode .share-profile-btn:hover {
  background-color: var(--primary-color);
  color: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.dark-mode .settings-btn {
  background-color: rgba(50, 50, 50, 0.7);
  color: var(--text-color);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.dark-mode .settings-btn:hover {
  background-color: var(--primary-color);
  color: white;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

/* 标签样式暗黑模式覆盖 */
.dark-mode .tag {
  background-color: rgba(88, 76, 228, 0.25);
}

/* 日程分类标签暗黑模式覆盖 */
.dark-mode .schedule-category {
  opacity: 0.85;
}

.dark-mode .schedule-category.work {
  background-color: rgba(88, 76, 228, 0.25);
}

.dark-mode .schedule-category.meeting {
  background-color: rgba(255, 107, 107, 0.25);
}

.dark-mode .schedule-category.development {
  background-color: rgba(78, 205, 196, 0.25);
}

.dark-mode .schedule-category.important {
  background-color: rgba(255, 209, 102, 0.25);
}

/* 开关组件暗黑模式样式 */
.dark-mode .toggle-switch {
  background-color: rgba(40, 40, 40, 0.5);
}

.dark-mode .toggle-switch.active {
  background-color: var(--primary-color);
}

.dark-mode .toggle-switch .toggle-handle {
  background-color: rgba(230, 230, 230, 0.9);
}

/* 图表和数据可视化元素暗黑模式样式 */
.dark-mode .chart-container {
  background-color: rgba(40, 40, 40, 0.3);
  border-color: rgba(70, 70, 70, 0.3);
}

.dark-mode .chart-legend-item {
  color: var(--text-color);
}

.dark-mode .chart-tooltip {
  background-color: rgba(40, 40, 40, 0.9);
  border-color: rgba(80, 80, 80, 0.5);
  color: var(--text-color);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.3);
}

/* AI决策页面特殊元素样式 */
.dark-mode .ai-confidence-meter {
  background-color: rgba(40, 40, 40, 0.3);
}

.dark-mode .ai-confidence-meter .meter-fill {
  background-color: var(--primary-color);
}

.dark-mode .ai-confidence-meter.high .meter-fill {
  background-color: var(--success-color);
}

.dark-mode .ai-confidence-meter.medium .meter-fill {
  background-color: var(--warning-color);
}

.dark-mode .ai-confidence-meter.low .meter-fill {
  background-color: var(--error-color);
}

.dark-mode .ai-suggestion-card {
  background-color: rgba(50, 50, 50, 0.5);
  border-left: 3px solid var(--primary-color);
}

.dark-mode .ai-suggestion-card:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

/* 设置页面主题预览卡片 */
.dark-mode .theme-preview {
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .theme-preview.active {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 2px rgba(122, 112, 240, 0.2);
}

.dark-mode .theme-preview .preview-header {
  background-color: rgba(40, 40, 40, 0.7);
}

.dark-mode .theme-preview .preview-content {
  background-color: rgba(30, 30, 30, 0.7);
}

.dark-mode .theme-preview .preview-sidebar {
  background-color: rgba(45, 45, 45, 0.7);
}

.dark-mode .color-swatch {
  border-color: rgba(80, 80, 80, 0.5);
}

/* 设置页面通知设置卡片 */
.dark-mode .notification-channel {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(80, 80, 80, 0.3);
}

.dark-mode .notification-channel:hover {
  background-color: rgba(60, 60, 60, 0.7);
}

.dark-mode .notification-level-selector {
  background-color: rgba(40, 40, 40, 0.3);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .notification-level-selector .level-option {
  border-color: rgba(80, 80, 80, 0.3);
  color: var(--text-secondary);
}

.dark-mode .notification-level-selector .level-option.active {
  background-color: rgba(88, 76, 228, 0.2);
  color: var(--primary-light);
  border-color: var(--primary-color);
}

/* 按钮和交互元素暗黑模式覆盖 */
.dark-mode .add-note-btn,
.dark-mode .add-schedule-btn,
.dark-mode .add-contact-btn {
  background-color: rgba(88, 76, 228, 0.2);
  color: var(--primary-light);
}

.dark-mode .add-note-btn:hover,
.dark-mode .add-schedule-btn:hover,
.dark-mode .add-contact-btn:hover {
  background-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .calendar-nav-btn,
.dark-mode .calendar-view-btn {
  background-color: rgba(40, 40, 40, 0.3);
  color: var(--text-color);
}

.dark-mode .calendar-view-btn.active {
  background-color: var(--primary-color);
  color: white;
}

.dark-mode .calendar-nav-btn:hover,
.dark-mode .calendar-view-btn:hover {
  background-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .sidebar {
  background-color: var(--card-bg-color);
}

.dark-mode .nav-item:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

/* 设置页面内部容器元素暗黑模式样式 */
.dark-mode .theme-btn,
.dark-mode .notification-item,
.dark-mode .theme-option-group .theme-btn {
  background-color: rgba(50, 50, 50, 0.5);
  border-color: rgba(70, 70, 70, 0.3);
}

.dark-mode .theme-btn:hover,
.dark-mode .notification-item:hover {
  background-color: rgba(60, 60, 60, 0.7);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.dark-mode .theme-btn.active {
  background-color: rgba(88, 76, 228, 0.15);
  border-color: rgba(88, 76, 228, 0.3);
}

.dark-mode .dropdown-select select {
  background-color: rgba(40, 40, 40, 0.5);
  color: var(--text-color);
  border-color: rgba(80, 80, 80, 0.5);
}

.dark-mode .font-size-slider input {
  background-color: rgba(40, 40, 40, 0.3);
}

.dark-mode .color-option.active {
  border-color: rgba(50, 50, 50, 0.8);
  box-shadow: 0 0 0 2px var(--primary-light);
}

.dark-mode .option-label,
.dark-mode .setting-title,
.dark-mode .notification-title {
  color: var(--text-color);
}

.dark-mode .theme-btn span,
.dark-mode .theme-btn i {
  color: var(--text-secondary);
}

.dark-mode .theme-btn.active span,
.dark-mode .theme-btn.active i {
  color: var(--primary-light);
}

/* 侧边栏用户信息区域暗黑模式样式 */
.dark-mode .sidebar .user-name,
.dark-mode .sidebar .user-profile .user-name,
.dark-mode .user-profile .user-name {
  color: var(--text-color);
}

.dark-mode .sidebar .user-email,
.dark-mode .sidebar .user-profile .user-email,
.dark-mode .user-profile .user-email {
  color: var(--text-secondary);
}

.dark-mode .sidebar .app-name {
  color: var(--text-color);
}

/* 用户头像样式 */
img[data-is-user-avatar="true"] {
  background-image: var(--user-avatar-url);
  background-size: cover;
  background-position: center;
  object-fit: cover;
}
</style> 