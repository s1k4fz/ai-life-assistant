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
          <img src="@/assets/images/default-avatar.png" alt="用户头像" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;">
        </div>
        <div class="user-info">
          <div class="user-name">脾酪氨酸激酶</div>
          <div class="user-email">user@example.com</div>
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
        <div class="page-title">数据洞察</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">效率与时间分析</div>
        <div class="welcome-subtitle">深入了解您的工作和生活习惯</div>
      </div>
      
      <div class="dashboard-grid">
        <!-- 效率曲线卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>效率曲线</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">insights</i>
            </div>
          </div>
          <div class="card-content">
            <div class="chart-container">
              <div class="chart-header">
                <div class="chart-info">
                  <div class="chart-value">76<span class="unit">%</span></div>
                  <div class="chart-label">平均效率</div>
                </div>
                <div class="chart-legend">
                  <div class="legend-item">
                    <div class="color-box efficiency"></div>
                    <div class="legend-text">工作效率</div>
                  </div>
                  <div class="legend-item">
                    <div class="color-box focus"></div>
                    <div class="legend-text">专注度</div>
                  </div>
                </div>
              </div>
              
              <div class="line-chart">
                <!-- 折线图占位 -->
                <div class="x-axis">
                  <div>1日</div>
                  <div>5日</div>
                  <div>10日</div>
                  <div>15日</div>
                  <div>20日</div>
                  <div>25日</div>
                  <div>30日</div>
                </div>
                <div class="chart-area">
                  <div class="line efficiency-line"></div>
                  <div class="line focus-line"></div>
                  <div class="line-markers">
                    <div class="marker" style="bottom: 65%; left: 10%;">
                      <div class="marker-dot efficiency"></div>
                    </div>
                    <div class="marker" style="bottom: 75%; left: 30%;">
                      <div class="marker-dot efficiency"></div>
                    </div>
                    <div class="marker" style="bottom: 85%; left: 50%;">
                      <div class="marker-dot efficiency"></div>
                    </div>
                    <div class="marker" style="bottom: 70%; left: 70%;">
                      <div class="marker-dot efficiency"></div>
                    </div>
                    <div class="marker" style="bottom: 80%; left: 90%;">
                      <div class="marker-dot efficiency"></div>
                    </div>
                    
                    <div class="marker" style="bottom: 55%; left: 10%;">
                      <div class="marker-dot focus"></div>
                    </div>
                    <div class="marker" style="bottom: 65%; left: 30%;">
                      <div class="marker-dot focus"></div>
                    </div>
                    <div class="marker" style="bottom: 80%; left: 50%;">
                      <div class="marker-dot focus"></div>
                    </div>
                    <div class="marker" style="bottom: 60%; left: 70%;">
                      <div class="marker-dot focus"></div>
                    </div>
                    <div class="marker" style="bottom: 70%; left: 90%;">
                      <div class="marker-dot focus"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 时间分配卡片 -->
        <div class="card">
          <div class="card-title">
            <span>时间分配</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">pie_chart</i>
            </div>
          </div>
          <div class="card-content">
            <div class="pie-chart-container">
              <div class="pie-chart">
                <div class="pie-segment work" style="--start: 0; --end: 0.4;"></div>
                <div class="pie-segment meeting" style="--start: 0.4; --end: 0.65;"></div>
                <div class="pie-segment learning" style="--start: 0.65; --end: 0.8;"></div>
                <div class="pie-segment rest" style="--start: 0.8; --end: 0.95;"></div>
                <div class="pie-segment other" style="--start: 0.95; --end: 1;"></div>
                <div class="pie-center">时间<br>分配</div>
              </div>
              <div class="pie-legend">
                <div class="legend-item">
                  <div class="color-dot work"></div>
                  <div class="legend-text">工作 (40%)</div>
                </div>
                <div class="legend-item">
                  <div class="color-dot meeting"></div>
                  <div class="legend-text">会议 (25%)</div>
                </div>
                <div class="legend-item">
                  <div class="color-dot learning"></div>
                  <div class="legend-text">学习 (15%)</div>
                </div>
                <div class="legend-item">
                  <div class="color-dot rest"></div>
                  <div class="legend-text">休息 (15%)</div>
                </div>
                <div class="legend-item">
                  <div class="color-dot other"></div>
                  <div class="legend-text">其他 (5%)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 高产时段卡片 -->
        <div class="card">
          <div class="card-title">
            <span>高产时段</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">trending_up</i>
            </div>
          </div>
          <div class="card-content">
            <div class="productive-hours">
              <div class="hour-chart">
                <div class="hour-row">
                  <div class="hour-label">上午</div>
                  <div class="hour-blocks">
                    <div class="hour-block" data-level="low"></div>
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="high"></div>
                    <div class="hour-block" data-level="high"></div>
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="low"></div>
                  </div>
                  <div class="hour-labels">
                    <div>6</div>
                    <div>7</div>
                    <div>8</div>
                    <div>9</div>
                    <div>10</div>
                    <div>11</div>
                  </div>
                </div>
                <div class="hour-row">
                  <div class="hour-label">下午</div>
                  <div class="hour-blocks">
                    <div class="hour-block" data-level="low"></div>
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="high"></div>
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="low"></div>
                    <div class="hour-block" data-level="low"></div>
                  </div>
                  <div class="hour-labels">
                    <div>12</div>
                    <div>13</div>
                    <div>14</div>
                    <div>15</div>
                    <div>16</div>
                    <div>17</div>
                  </div>
                </div>
                <div class="hour-row">
                  <div class="hour-label">晚上</div>
                  <div class="hour-blocks">
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="high"></div>
                    <div class="hour-block" data-level="high"></div>
                    <div class="hour-block" data-level="medium"></div>
                    <div class="hour-block" data-level="low"></div>
                    <div class="hour-block" data-level="low"></div>
                  </div>
                  <div class="hour-labels">
                    <div>18</div>
                    <div>19</div>
                    <div>20</div>
                    <div>21</div>
                    <div>22</div>
                    <div>23</div>
                  </div>
                </div>
              </div>
              <div class="productivity-legend">
                <div class="productivity-level">
                  <div class="level-dot" data-level="low"></div>
                  <div class="level-text">低效率</div>
                </div>
                <div class="productivity-level">
                  <div class="level-dot" data-level="medium"></div>
                  <div class="level-text">中等效率</div>
                </div>
                <div class="productivity-level">
                  <div class="level-dot" data-level="high"></div>
                  <div class="level-text">高效率</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 习惯跟踪卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>习惯跟踪</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">repeat</i>
            </div>
          </div>
          <div class="card-content">
            <div class="habits-container">
              <div class="habit-item">
                <div class="habit-info">
                  <div class="habit-name">早晨冥想</div>
                  <div class="habit-streak">连续: 15天</div>
                </div>
                <div class="habit-calendar">
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day"></div>
                </div>
                <div class="habit-progress">
                  <div class="progress-bar" style="width: 70%;"></div>
                  <div class="progress-text">70%</div>
                </div>
              </div>
              
              <div class="habit-item">
                <div class="habit-info">
                  <div class="habit-name">阅读30分钟</div>
                  <div class="habit-streak">连续: 8天</div>
                </div>
                <div class="habit-calendar">
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day"></div>
                </div>
                <div class="habit-progress">
                  <div class="progress-bar" style="width: 60%;"></div>
                  <div class="progress-text">60%</div>
                </div>
              </div>
              
              <div class="habit-item">
                <div class="habit-info">
                  <div class="habit-name">写日记</div>
                  <div class="habit-streak">连续: 5天</div>
                </div>
                <div class="habit-calendar">
                  <div class="habit-day"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day completed"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day"></div>
                  <div class="habit-day"></div>
                </div>
                <div class="habit-progress">
                  <div class="progress-bar" style="width: 50%;"></div>
                  <div class="progress-text">50%</div>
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
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';

export default {
  name: 'InsightsView',
  components: {
    WindowControls,
    ThemeSwitch
  },
  setup() {
    const store = useStore();
    const router = useRouter();
    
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
      darkMode
    };
  }
};
</script>

<style>
/* 导入Material Icons字体 */
@import url('https://fonts.googleapis.com/icon?family=Material+Icons+Round');

/* 基础样式已在全局CSS中定义 */
/* 以下是数据洞察特有的样式 */

.date-selector {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.7);
  padding: 5px 10px;
  border-radius: 8px;
}

.date-nav-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--text-secondary);
  transition: all 0.2s ease;
}

.date-nav-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.date-nav-btn i {
  font-size: 14px;
}

.selected-date {
  font-size: 14px;
  font-weight: 500;
}

.chart-container {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.chart-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.chart-value {
  font-size: 28px;
  font-weight: 600;
  color: var(--primary-color);
}

.unit {
  font-size: 16px;
  font-weight: 400;
}

.chart-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.chart-legend {
  display: flex;
  gap: 15px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.color-box {
  width: 12px;
  height: 12px;
  border-radius: 2px;
}

.color-box.efficiency {
  background-color: var(--primary-color);
}

.color-box.focus {
  background-color: #4ECDC4;
}

.legend-text {
  font-size: 12px;
  color: var(--text-secondary);
}

.line-chart {
  flex: 1;
  position: relative;
  padding-bottom: 20px;
}

.x-axis {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--text-secondary);
  padding: 0 5px;
  position: absolute;
  bottom: 0;
  width: 100%;
}

.chart-area {
  position: relative;
  height: calc(100% - 20px);
  width: 100%;
}

.line {
  position: absolute;
  height: 2px;
  width: 100%;
  top: 50%;
  left: 0;
}

.efficiency-line {
  background: linear-gradient(to right, rgba(88, 76, 228, 0.2), rgba(88, 76, 228, 0.8));
  top: 30%;
}

.focus-line {
  background: linear-gradient(to right, rgba(78, 205, 196, 0.2), rgba(78, 205, 196, 0.8));
  top: 35%;
}

.line-markers {
  position: absolute;
  width: 100%;
  height: 100%;
}

.marker {
  position: absolute;
  transform: translate(-50%, 50%);
}

.marker-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.marker-dot.efficiency {
  background-color: var(--primary-color);
}

.marker-dot.focus {
  background-color: #4ECDC4;
}

.pie-chart-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.pie-chart {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  position: relative;
  background: #f5f5f5;
  overflow: hidden;
}

.pie-segment {
  position: absolute;
  width: 100%;
  height: 100%;
  transform-origin: 50% 50%;
  background: conic-gradient(currentColor var(--start-deg), currentColor var(--end-deg), transparent var(--end-deg));
  --start-deg: calc(var(--start) * 360deg);
  --end-deg: calc(var(--end) * 360deg);
}

.pie-segment.work {
  color: var(--primary-color);
}

.pie-segment.meeting {
  color: #FF6B6B;
}

.pie-segment.learning {
  color: #4ECDC4;
}

.pie-segment.rest {
  color: #FFC107;
}

.pie-segment.other {
  color: #9E9E9E;
}

.pie-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 50px;
  height: 50px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-color);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.color-dot.work {
  background-color: var(--primary-color);
}

.color-dot.meeting {
  background-color: #FF6B6B;
}

.color-dot.learning {
  background-color: #4ECDC4;
}

.color-dot.rest {
  background-color: #FFC107;
}

.color-dot.other {
  background-color: #9E9E9E;
}

.productive-hours {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.hour-chart {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hour-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hour-label {
  width: 40px;
  font-size: 12px;
  color: var(--text-secondary);
  text-align: right;
}

.hour-blocks {
  display: flex;
  gap: 3px;
  flex: 1;
}

.hour-block {
  height: 20px;
  flex: 1;
  border-radius: 3px;
}

.hour-block[data-level="low"] {
  background-color: rgba(88, 76, 228, 0.2);
}

.hour-block[data-level="medium"] {
  background-color: rgba(88, 76, 228, 0.5);
}

.hour-block[data-level="high"] {
  background-color: rgba(88, 76, 228, 0.9);
}

.hour-labels {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: var(--text-secondary);
  width: 100%;
  padding: 0 5px;
}

.productivity-legend {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 10px;
}

.productivity-level {
  display: flex;
  align-items: center;
  gap: 5px;
}

.level-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.level-dot[data-level="low"] {
  background-color: rgba(88, 76, 228, 0.2);
}

.level-dot[data-level="medium"] {
  background-color: rgba(88, 76, 228, 0.5);
}

.level-dot[data-level="high"] {
  background-color: rgba(88, 76, 228, 0.9);
}

.level-text {
  font-size: 11px;
  color: var(--text-secondary);
}

.habits-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.habit-item {
  padding: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.habit-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.habit-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.habit-name {
  font-weight: 600;
  font-size: 14px;
}

.habit-streak {
  font-size: 12px;
  color: var(--primary-color);
  font-weight: 500;
}

.habit-calendar {
  display: flex;
  gap: 5px;
  margin-bottom: 10px;
}

.habit-day {
  width: 20px;
  height: 20px;
  border-radius: 3px;
  background-color: rgba(230, 230, 230, 0.5);
}

.habit-day.completed {
  background-color: var(--primary-color);
}

.habit-progress {
  height: 6px;
  background-color: rgba(230, 230, 230, 0.5);
  border-radius: 3px;
  position: relative;
}

.progress-bar {
  height: 100%;
  background-color: var(--primary-color);
  border-radius: 3px;
}

.progress-text {
  position: absolute;
  right: 0;
  top: -18px;
  font-size: 10px;
  color: var(--text-secondary);
}
</style> 