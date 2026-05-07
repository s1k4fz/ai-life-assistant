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
        <div class="page-title">日程规划</div>
        <div style="display: flex; gap: 12px; align-items: center; margin-right: 130px;">
          <div class="search-container">
            <input type="text" placeholder="搜索">
          </div>
          <ThemeSwitch v-model="darkMode" />
        </div>
      </div>
      
      <div class="welcome-section">
        <div class="welcome-title">日程管理</div>
        <div class="welcome-subtitle">合理安排您的时间和日程</div>
      </div>
      
      <div class="dashboard-grid">
        <!-- 日历卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>月视图日历</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">calendar_month</i>
            </div>
          </div>
          <div class="card-content">
            <div class="calendar-header">
              <div class="calendar-navigation">
                <button class="calendar-nav-btn" @click="goToPrevMonth"><i class="material-icons-round">chevron_left</i></button>
                <div class="calendar-current-month">{{ formattedCurrentMonth }}</div>
                <button class="calendar-nav-btn" @click="goToNextMonth"><i class="material-icons-round">chevron_right</i></button>
              </div>
              <div class="calendar-actions">
                <button class="calendar-view-btn" 
                        :class="{ 'active': currentView === 'month' }" 
                        @click="changeView('month')">月</button>
                <button class="calendar-view-btn" 
                        :class="{ 'active': currentView === 'week' }" 
                        @click="changeView('week')">周</button>
                <button class="calendar-view-btn" 
                        :class="{ 'active': currentView === 'day' }" 
                        @click="changeView('day')">日</button>
              </div>
            </div>
            
            <div class="calendar-grid">
              <div class="calendar-weekdays" v-if="currentView !== 'day'">
                <div class="weekday">一</div>
                <div class="weekday">二</div>
                <div class="weekday">三</div>
                <div class="weekday">四</div>
                <div class="weekday">五</div>
                <div class="weekday">六</div>
                <div class="weekday">日</div>
              </div>
              <div class="calendar-days" :class="{'calendar-day-view': currentView === 'day', 'calendar-week-view': currentView === 'week'}">
                <div class="day" 
                     v-for="day in calendarDays" 
                     :key="day.date" 
                     :class="{ 
                       'prev-month': day.month === 'prev', 
                       'next-month': day.month === 'next', 
                       'current': day.current, 
                       'has-event': day.hasEvent,
                       'selected': isDateSelected(day.date)
                     }"
                     @click="selectDate(day.date)">
                  {{ day.day }}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 今日日程卡片 -->
        <div class="card">
          <div class="card-title">
            <span>今日日程</span>
            <div class="title-actions">
              <button class="add-schedule-btn" @click="addNewTask">
                <i class="material-icons-round">add</i>
                <span>添加</span>
              </button>
              <div class="icon">
                <i class="material-icons-round" style="font-size: 16px;">today</i>
              </div>
            </div>
          </div>
          <div class="card-content">
            <div class="schedule-list">
              <div v-if="todayTasks.length === 0" class="empty-state">
                <div class="empty-icon">
                  <i class="material-icons-round">event_busy</i>
                </div>
                <div class="empty-text">今日暂无日程安排</div>
              </div>
              <div class="schedule-item" v-for="task in todayTasks" :key="task.id">
                <div class="schedule-time">{{ formatTaskTime(task) }}</div>
                <div class="schedule-content">
                  <div class="schedule-title">{{ task.title }}</div>
                  <div class="schedule-location" v-if="task.location">
                    <i class="material-icons-round">location_on</i>
                    <span>{{ task.location }}</span>
                  </div>
                </div>
                <div class="priority-indicator" :class="task.priority"></div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 时间段分析卡片 -->
        <div class="card">
          <div class="card-title">
            <span>时间段分析</span>
            <div class="icon">
              <i class="material-icons-round" style="font-size: 16px;">schedule</i>
            </div>
          </div>
          <div class="card-content">
            <div class="time-distribution">
              <div v-if="timeDistribution.length === 0" class="empty-state">
                <div class="empty-icon">
                  <i class="material-icons-round">query_stats</i>
                </div>
                <div class="empty-text">近七天内没有已完成的任务数据</div>
              </div>
              <div v-for="item in timeDistribution" :key="item.tag" class="time-distribution-item">
                <div class="time-label">{{ item.tag }}</div>
                <div class="time-bar-container">
                  <div class="time-bar" :style="{ width: item.percentage + '%', backgroundColor: item.color }"></div>
                  <div class="time-value">{{ formatHours(item.hours) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 未来日程卡片 -->
        <div class="card card-large">
          <div class="card-title">
            <span>近期日程安排</span>
            <div class="title-actions">
              <button class="add-schedule-btn" @click="addNewTask">
                <i class="material-icons-round">add</i>
                <span>添加</span>
              </button>
              <div class="icon">
                <i class="material-icons-round" style="font-size: 16px;">event_note</i>
              </div>
            </div>
          </div>
          <div class="card-content">
            <div class="future-schedule">
              <div v-if="futureTaskGroups.length === 0" class="empty-state">
                <div class="empty-icon">
                  <i class="material-icons-round">event_busy</i>
                </div>
                <div class="empty-text">未来几天暂无日程安排</div>
              </div>
              <div v-for="group in futureTaskGroups" :key="group.dateKey" class="schedule-date-group">
                <div class="date-header">
                  <div class="date-label">{{ group.dateLabel }}</div>
                  <div class="date-value">{{ group.dateValue }}</div>
                </div>
                <div class="date-schedule-list">
                  <div v-for="task in group.tasks" :key="task.id" class="date-schedule-item">
                    <div class="schedule-time-block">{{ formatTaskTime(task) }}</div>
                    <div class="schedule-info">
                      <div class="schedule-name">{{ task.title }}</div>
                      <div class="schedule-organizer" v-if="task.description">{{ task.description }}</div>
                    </div>
                    <div class="schedule-category" :class="getTaskCategoryClass(task)">{{ getTaskCategoryName(task) }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 创建日程按钮 -->
      <div class="floating-button">
        <i class="material-icons-round">add</i>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useStore } from 'vuex';
import WindowControls from '@/components/ui/WindowControls.vue';
import { useWindowState } from '@/composables/useWindowState';
import { restoreWindowState } from '@/utils/windowManager';
import ThemeSwitch from '@/components/ui/ThemeSwitch.vue';
import taskService from '@/services/taskService';
import timeService from '@/services/timeService';
import { useUserAvatar } from '@/composables/useUserAvatar';
import { useSidebarData } from '@/composables/useSidebarData';

export default {
  name: 'ScheduleView',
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
    
    // 初始化用户头像
    const { initUserAvatar } = useUserAvatar();
    initUserAvatar();

    // 初始化侧边栏数据 (邮箱)
    const { userEmail } = useSidebarData();
    
    const sidebarUserName = computed(() => store.state.user ? store.state.user.name : '用户');
    
    // 日历相关状态
    const currentDisplayDate = ref(new Date());
    const selectedDate = ref(null);
    const calendarDays = ref([]);
    const currentView = ref('month'); // 'month', 'week', 'day'
    
    // 格式化当前显示的年月
    const formattedCurrentMonth = computed(() => {
      const year = currentDisplayDate.value.getFullYear();
      const month = currentDisplayDate.value.getMonth() + 1;
      
      // 根据当前视图返回不同格式
      if (currentView.value === 'month') {
        return `${year}年${month}月`;
      } else if (currentView.value === 'week') {
        // 获取本周的开始和结束日期
        const weekStart = new Date(currentDisplayDate.value);
        const dayOfWeek = weekStart.getDay();
        const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        weekStart.setDate(weekStart.getDate() - daysFromMonday);
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        // 格式化周视图的日期范围
        const startMonth = weekStart.getMonth() + 1;
        const endMonth = weekEnd.getMonth() + 1;
        const startDate = weekStart.getDate();
        const endDate = weekEnd.getDate();
        
        if (weekStart.getFullYear() !== weekEnd.getFullYear()) {
          // 跨年的情况
          return `${weekStart.getFullYear()}年${startMonth}月${startDate}日 - ${weekEnd.getFullYear()}年${endMonth}月${endDate}日`;
        } else if (startMonth !== endMonth) {
          // 跨月的情况
          return `${year}年${startMonth}月${startDate}日 - ${endMonth}月${endDate}日`;
        } else {
          // 同月的情况
          return `${year}年${month}月${startDate}日 - ${endDate}日`;
        }
      } else if (currentView.value === 'day') {
        // 日视图只显示当天完整日期
        const date = currentDisplayDate.value.getDate();
        const weekdayNames = ['日', '一', '二', '三', '四', '五', '六'];
        const weekday = weekdayNames[currentDisplayDate.value.getDay()];
        return `${year}年${month}月${date}日 星期${weekday}`;
      }
    });
    
    // 任务相关状态
    const tasks = ref([]);
    const todayTasks = ref([]);
    const currentDate = ref('');
    const timeDistribution = ref([]); // 时间段分析数据
    const futureTaskGroups = ref([]); // 未来日程分组
    
    // 获取今日任务列表
    const fetchTasks = async () => {
      try {
        const allTasks = await taskService.getTodayTasks();
        tasks.value = allTasks;
        
        // 过滤出今日到期的任务
        todayTasks.value = tasks.value.filter(task => {
          return timeService.isToday(task.dueDate);
        });
        
        // 计算时间段分析数据
        calculateTimeDistribution();
        
        // 处理未来日程数据
        processFutureTasks();
      } catch (error) {
        console.error('获取任务失败:', error);
      }
    };
    
    // 计算近七天已完成任务的时间段分析
    const calculateTimeDistribution = () => {
      // 获取七天前的日期
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = timeService.formatDate(sevenDaysAgo);
      
      // 过滤出近七天内已完成的任务
      const completedTasks = tasks.value.filter(task => {
        return task.completed && task.dueDate >= sevenDaysAgoStr;
      });
      
      // 按标签分组统计任务
      const tagGroups = {};
      const defaultTagColors = {
        '工作任务': '#584CE4',
        '会议讨论': '#FF6B6B',
        '休息时间': '#4ECDC4',
        '学习成长': '#FFD166',
        '未分类': '#888888'
      };
      
      // 统计各标签任务时长
      completedTasks.forEach(task => {
        const tag = task.tag || '未分类';
        
        if (!tagGroups[tag]) {
          tagGroups[tag] = {
            tag: tag,
            hours: 0,
            color: defaultTagColors[tag] || getRandomColor(tag)
          };
        }
        
        // 计算任务时长（小时）
        const hours = calculateTaskHours(task);
        tagGroups[tag].hours += hours;
      });
      
      // 转换为数组并计算百分比
      const result = Object.values(tagGroups);
      const totalHours = result.reduce((sum, item) => sum + item.hours, 0);
      
      if (totalHours > 0) {
        result.forEach(item => {
          item.percentage = Math.round((item.hours / totalHours) * 100);
        });
      }
      
      // 按时长排序（从大到小）
      result.sort((a, b) => b.hours - a.hours);
      
      timeDistribution.value = result;
    };
    
    // 计算任务耗时（小时）
    const calculateTaskHours = (task) => {
      if (!task.startTime || !task.endTime) {
        return 0;
      }
      
      // 解析时间
      const [startHour, startMinute] = task.startTime.split(':').map(Number);
      const [endHour, endMinute] = task.endTime.split(':').map(Number);
      
      // 计算时间差（小时）
      let hours = endHour - startHour;
      let minutes = endMinute - startMinute;
      
      if (minutes < 0) {
        hours -= 1;
        minutes += 60;
      }
      
      return hours + (minutes / 60);
    };
    
    // 根据标签名生成一致的随机颜色
    const getRandomColor = (tag) => {
      // 使用简单的hash函数根据标签名生成颜色
      let hash = 0;
      for (let i = 0; i < tag.length; i++) {
        hash = tag.charCodeAt(i) + ((hash << 5) - hash);
      }
      
      // 转换为HSL颜色，保持一定的亮度和饱和度
      const h = Math.abs(hash) % 360;
      return `hsl(${h}, 70%, 60%)`;
    };
    
    // 格式化小时数显示
    const formatHours = (hours) => {
      const wholeHours = Math.floor(hours);
      const minutes = Math.round((hours - wholeHours) * 60);
      
      if (minutes === 0) {
        return `${wholeHours}小时`;
      } else if (wholeHours === 0) {
        return `${minutes}分钟`;
      } else {
        return `${wholeHours}小时${minutes}分钟`;
      }
    };
    
    // 格式化任务显示，将开始时间和结束时间格式化为 HH:MM - HH:MM
    const formatTaskTime = (task) => {
      if (task.startTime && task.endTime) {
        return `${task.startTime} - ${task.endTime}`;
      }
      return '全天';
    };
    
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
    
    // 优先级文本映射
    const getPriorityText = (priority) => {
      const map = {
        'high': '高优先级',
        'medium': '中优先级',
        'low': '低优先级'
      };
      return map[priority] || '普通优先级';
    };
    
    // 添加新任务，重定向到仪表盘的任务添加
    const addNewTask = () => {
      // 跳转到仪表盘页面
      router.push('/dashboard');
      // 设置一个标记，让仪表盘页面知道需要打开任务添加弹窗
      localStorage.setItem('openAddTaskModal', 'true');
    };
    
    // 日历相关方法
    // 获取某月的天数
    const getDaysInMonth = (year, month) => {
      return new Date(year, month + 1, 0).getDate();
    };
    
    // 获取某月第一天是星期几（0-6，0是星期日）
    const getFirstDayOfMonth = (year, month) => {
      return new Date(year, month, 1).getDay();
    };
    
    // 生成日历网格数据
    const generateCalendarDays = () => {
      const year = currentDisplayDate.value.getFullYear();
      const month = currentDisplayDate.value.getMonth();
      
      // 当月天数
      const daysInMonth = getDaysInMonth(year, month);
      
      // 当月第一天是星期几（0-6，0是星期日）
      let firstDayOfMonth = getFirstDayOfMonth(year, month);
      // 调整为星期一为一周的第一天
      firstDayOfMonth = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
      
      // 上个月的天数
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevMonthYear = month === 0 ? year - 1 : year;
      const daysInPrevMonth = getDaysInMonth(prevMonthYear, prevMonth);
      
      const days = [];
      
      // 上个月的日期
      for (let i = 0; i < firstDayOfMonth; i++) {
        days.push({
          day: daysInPrevMonth - firstDayOfMonth + i + 1,
          month: 'prev',
          date: new Date(prevMonthYear, prevMonth, daysInPrevMonth - firstDayOfMonth + i + 1)
        });
      }
      
      // 当月的日期
      const today = new Date();
      const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
      const currentDateNum = today.getDate();
      
      for (let i = 1; i <= daysInMonth; i++) {
        const date = new Date(year, month, i);
        days.push({
          day: i,
          month: 'current',
          date,
          current: isCurrentMonth && i === currentDateNum,
          hasEvent: false // 默认没有事件，稍后根据任务列表动态添加
        });
      }
      
      // 下个月的日期（补满6行）
      const remainingDays = 42 - days.length;
      const nextMonth = month === 11 ? 0 : month + 1;
      const nextMonthYear = month === 11 ? year + 1 : year;
      
      for (let i = 1; i <= remainingDays; i++) {
        days.push({
          day: i,
          month: 'next',
          date: new Date(nextMonthYear, nextMonth, i)
        });
      }
      
      calendarDays.value = days;
    };
    
    // 切换到上个月
    const goToPrevMonth = () => {
      const prevDate = new Date(currentDisplayDate.value);
      
      if (currentView.value === 'month') {
        // 月视图移动整月
        prevDate.setMonth(prevDate.getMonth() - 1);
      } else if (currentView.value === 'week') {
        // 周视图移动一周
        prevDate.setDate(prevDate.getDate() - 7);
      } else if (currentView.value === 'day') {
        // 日视图移动一天
        prevDate.setDate(prevDate.getDate() - 1);
      }
      
      currentDisplayDate.value = prevDate;
      
      // 根据当前视图重新生成日历
      if (currentView.value === 'month') {
        generateCalendarDays();
      } else if (currentView.value === 'week') {
        generateWeekView();
      } else if (currentView.value === 'day') {
        generateDayView();
      }
    };
    
    // 切换到下个月
    const goToNextMonth = () => {
      const nextDate = new Date(currentDisplayDate.value);
      
      if (currentView.value === 'month') {
        // 月视图移动整月
        nextDate.setMonth(nextDate.getMonth() + 1);
      } else if (currentView.value === 'week') {
        // 周视图移动一周
        nextDate.setDate(nextDate.getDate() + 7);
      } else if (currentView.value === 'day') {
        // 日视图移动一天
        nextDate.setDate(nextDate.getDate() + 1);
      }
      
      currentDisplayDate.value = nextDate;
      
      // 根据当前视图重新生成日历
      if (currentView.value === 'month') {
        generateCalendarDays();
      } else if (currentView.value === 'week') {
        generateWeekView();
      } else if (currentView.value === 'day') {
        generateDayView();
      }
    };
    
    // 检查日期是否被选中
    const isDateSelected = (date) => {
      if (!selectedDate.value) return false;
      return date.getFullYear() === selectedDate.value.getFullYear() &&
             date.getMonth() === selectedDate.value.getMonth() &&
             date.getDate() === selectedDate.value.getDate();
    };
    
    // 选择日期
    const selectDate = (date) => {
      selectedDate.value = date;
      
      // 如果选择的是上个月或下个月的日期，切换到对应月份
      const month = date.getMonth();
      const year = date.getFullYear();
      
      if (month !== currentDisplayDate.value.getMonth() || 
          year !== currentDisplayDate.value.getFullYear()) {
        currentDisplayDate.value = new Date(year, month, 1);
        generateCalendarDays();
      }
      
      // 根据所选日期筛选任务
      filterTasksByDate(date);
    };
    
    // 根据日期筛选任务
    const filterTasksByDate = (date) => {
      // 将日期格式化为YYYY-MM-DD
      const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      
      // 过滤出选定日期的任务
      todayTasks.value = tasks.value.filter(task => {
        return task.dueDate === formattedDate;
      });
    };
    
    // 切换视图（月/周/日）
    const changeView = (view) => {
      currentView.value = view;
      
      // 根据视图类型调整日历显示
      if (view === 'month') {
        // 月视图显示整个月
        generateCalendarDays();
      } else if (view === 'week') {
        // 周视图只显示当前周
        generateWeekView();
      } else if (view === 'day') {
        // 日视图只显示当天
        generateDayView();
      }
    };
    
    // 生成周视图
    const generateWeekView = () => {
      const date = new Date(currentDisplayDate.value);
      const dayOfWeek = date.getDay(); // 0-6, 0表示周日
      const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // 调整为周一为一周的第一天
      
      // 设置到本周一
      date.setDate(date.getDate() - daysFromMonday);
      
      const days = [];
      
      // 生成本周七天
      for (let i = 0; i < 7; i++) {
        const currentDate = new Date(date);
        currentDate.setDate(date.getDate() + i);
        
        const today = new Date();
        const isCurrent = currentDate.getFullYear() === today.getFullYear() &&
                          currentDate.getMonth() === today.getMonth() &&
                          currentDate.getDate() === today.getDate();
        
        days.push({
          day: currentDate.getDate(),
          month: 'current', // 在周视图中所有日期都视为当前月
          date: currentDate,
          current: isCurrent,
          hasEvent: false // 默认没有事件，稍后根据任务列表动态添加
        });
      }
      
      calendarDays.value = days;
      checkEventsForDates();
    };
    
    // 生成日视图
    const generateDayView = () => {
      const date = new Date(currentDisplayDate.value);
      const today = new Date();
      const isCurrent = date.getFullYear() === today.getFullYear() &&
                        date.getMonth() === today.getMonth() &&
                        date.getDate() === today.getDate();
      
      const days = [{
        day: date.getDate(),
        month: 'current',
        date: date,
        current: isCurrent,
        hasEvent: false // 默认没有事件，稍后根据任务列表动态添加
      }];
      
      calendarDays.value = days;
      checkEventsForDates();
      
      // 在日视图下，自动选择当前日期
      selectDate(date);
    };
    
    // 检查日期是否有事件
    const checkEventsForDates = () => {
      // 遍历所有任务，标记有事件的日期
      tasks.value.forEach(task => {
        if (task.dueDate) {
          const taskDate = new Date(task.dueDate);
          calendarDays.value.forEach(day => {
            if (day.month === 'current' && 
                day.date.getFullYear() === taskDate.getFullYear() &&
                day.date.getMonth() === taskDate.getMonth() &&
                day.date.getDate() === taskDate.getDate()) {
              day.hasEvent = true;
            }
          });
        }
      });
    };
    
    // 处理未来日程数据
    const processFutureTasks = () => {
      // 获取当前日期
      const today = new Date();
      const todayStr = timeService.formatDate(today);
      
      // 创建未来14天的日期
      const futureDates = [];
      for (let i = 1; i <= 14; i++) {
        const futureDate = new Date(today);
        futureDate.setDate(today.getDate() + i);
        futureDates.push(futureDate);
      }
      
      // 过滤出未来14天内的任务（不包括今天）
      const futureTasks = tasks.value.filter(task => {
        return task.dueDate > todayStr;
      });
      
      // 按日期分组
      const groupedTasks = {};
      
      // 创建未来14天的日期键
      futureDates.forEach(date => {
        const dateKey = timeService.formatDate(date);
        groupedTasks[dateKey] = {
          date,
          dateKey,
          tasks: []
        };
      });
      
      // 将任务分配到对应日期组
      futureTasks.forEach(task => {
        if (groupedTasks[task.dueDate]) {
          groupedTasks[task.dueDate].tasks.push(task);
        }
      });
      
      // 转换为数组格式并添加日期标签
      const result = Object.values(groupedTasks)
        .filter(group => group.tasks.length > 0) // 只保留有任务的日期
        .map(group => {
          const { date, dateKey, tasks } = group;
          
          // 创建日期标签
          const dateLabel = getDateLabel(date);
          const dateValue = formatDateValue(date);
          
          // 按时间排序任务
          const sortedTasks = [...tasks].sort((a, b) => {
            // 先按照开始时间排序
            if (a.startTime && b.startTime) {
              return a.startTime.localeCompare(b.startTime);
            }
            // 无开始时间的放在后面
            if (!a.startTime) return 1;
            if (!b.startTime) return -1;
            return 0;
          });
          
          return {
            dateKey,
            dateLabel,
            dateValue,
            tasks: sortedTasks
          };
        });
      
      futureTaskGroups.value = result;
    };
    
    // 获取日期标签（"明天"、"周五"等）
    const getDateLabel = (date) => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      
      const nextMonday = new Date(today);
      nextMonday.setDate(today.getDate() + (8 - today.getDay()) % 7);
      
      // 日期差值（天）
      const diffDays = Math.round((date - today) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        return '明天';
      } else if (diffDays === 2) {
        return '后天';
      } else if (diffDays < 7) {
        // 本周的其他天
        const weekdayName = timeService.getWeekdayName(date.getDay(), 'zh', false);
        return weekdayName;
      } else if (date < nextMonday) {
        // 下周的日子
        return '下' + timeService.getWeekdayName(date.getDay(), 'zh', false);
      } else {
        // 一周以后的日子
        return (date.getMonth() + 1) + '月' + date.getDate() + '日';
      }
    };
    
    // 格式化日期值（2023年6月22日）
    const formatDateValue = (date) => {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}年${month}月${day}日`;
    };
    
    // 获取任务类别样式类
    const getTaskCategoryClass = (task) => {
      // 根据任务标签或优先级返回对应的类名
      if (task.tag) {
        // 将任务标签转换为样式类名
        const tagMap = {
          '工作任务': 'work',
          '会议讨论': 'meeting',
          '学习成长': 'development',
          '重要事项': 'important'
        };
        
        return tagMap[task.tag] || 'default';
      }
      
      // 如果没有标签，根据优先级显示
      if (task.priority === 'high') {
        return 'important';
      } else if (task.priority === 'medium') {
        return 'meeting';
      } else {
        return 'default';
      }
    };
    
    // 获取任务类别名称
    const getTaskCategoryName = (task) => {
      // 优先返回任务标签
      if (task.tag) {
        return task.tag;
      }
      
      // 如果没有标签，返回优先级文本
      const priorityMap = {
        'high': '高优先级',
        'medium': '中优先级',
        'low': '低优先级'
      };
      
      return priorityMap[task.priority] || '普通任务';
    };
    
    // 在组件挂载时
    onMounted(async () => {
      // 确保窗口状态保持一致
      restoreWindowState();
      
      // 获取当前日期
      currentDate.value = timeService.getFullDateString();
      
      // 初始化当前显示日期为系统当前日期
      const systemDate = timeService.getDateObject();
      currentDisplayDate.value = systemDate;
      
      // 生成日历数据
      generateCalendarDays();
      
      // 获取任务列表
      await fetchTasks();
      
      // 检查日期是否有事件
      checkEventsForDates();
      
      // 注册日期变更监听，当日期变更时重新获取任务
      timeService.onDateChange(async () => {
        console.log('日期变更，重新获取日程数据');
        currentDate.value = timeService.getFullDateString();
        await fetchTasks();
        checkEventsForDates();
      });
    });
    
    // 监听任务变化，更新日历事件标记
    watch(tasks, () => {
      checkEventsForDates();
      processFutureTasks(); // 当任务变化时更新未来日程
    });
    
    return {
      darkMode,
      logout,
      tasks,
      todayTasks,
      currentDate,
      formatTaskTime,
      getPriorityText,
      addNewTask,
      // 日历相关
      calendarDays,
      formattedCurrentMonth,
      currentView,
      goToPrevMonth,
      goToNextMonth,
      selectDate,
      changeView,
      isDateSelected,
      timeDistribution,
      formatHours,
      futureTaskGroups,
      getTaskCategoryClass,
      getTaskCategoryName,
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
/* 以下是日程规划特有的样式 */

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.calendar-navigation {
  display: flex;
  align-items: center;
  gap: 10px;
}

.calendar-current-month {
  font-weight: 600;
  font-size: 15px;
}

.calendar-nav-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.calendar-nav-btn:hover {
  background: rgba(88, 76, 228, 0.2);
}

.calendar-actions {
  display: flex;
  gap: 5px;
}

.calendar-view-btn {
  padding: 5px 10px;
  border-radius: 5px;
  border: none;
  background: rgba(88, 76, 228, 0.1);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 12px;
}

.calendar-view-btn:hover {
  background: rgba(88, 76, 228, 0.2);
}

.calendar-view-btn.active {
  background: var(--primary-color);
  color: white;
}

.calendar-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 5px;
}

.weekday {
  text-align: center;
  font-size: 12px;
  color: var(--text-secondary);
  padding: 5px 0;
}

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-template-rows: repeat(6, 1fr);
  gap: 5px;
}

.calendar-week-view {
  grid-template-rows: repeat(1, 1fr);
  grid-template-columns: repeat(7, 1fr);
  height: 80px;
}

.calendar-day-view {
  grid-template-rows: 1fr;
  grid-template-columns: 1fr;
  height: 150px;
}

.calendar-day-view .day {
  height: 100%;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.day {
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.day:hover {
  background: rgba(88, 76, 228, 0.1);
}

.day.prev-month, .day.next-month {
  color: var(--text-secondary);
  opacity: 0.5;
}

.day.current {
  background: var(--primary-color);
  color: white;
}

.day.selected {
  background: rgba(88, 76, 228, 0.2);
  border: 2px solid var(--primary-color);
  color: var(--primary-color);
  font-weight: 600;
}

.day.has-event {
  position: relative;
}

.day.has-event::after {
  content: '';
  position: absolute;
  bottom: 3px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--primary-color);
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.schedule-item {
  display: flex;
  padding: 10px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  gap: 10px;
  transition: all 0.2s ease;
}

.schedule-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

.schedule-time {
  font-size: 12px;
  color: var(--primary-color);
  font-weight: 500;
  width: 80px;
}

.schedule-content {
  flex: 1;
}

.schedule-title {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 5px;
}

.schedule-location {
  display: flex;
  align-items: center;
  font-size: 12px;
  color: var(--text-secondary);
}

.schedule-location i {
  font-size: 12px;
  margin-right: 5px;
}

.time-distribution {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.time-distribution-item {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.time-label {
  font-size: 14px;
  font-weight: 500;
}

.time-bar-container {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 10px;
}

.time-bar {
  height: 10px;
  border-radius: 5px;
}

.time-value {
  font-size: 12px;
  color: var(--text-secondary);
}

.future-schedule {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.schedule-date-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.date-header {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.date-label {
  font-weight: 600;
  font-size: 14px;
}

.date-value {
  font-size: 12px;
  color: var(--text-secondary);
}

.date-schedule-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.date-schedule-item {
  display: flex;
  background: rgba(255, 255, 255, 0.6);
  padding: 12px;
  border-radius: 8px;
  gap: 12px;
  align-items: center;
  transition: all 0.2s ease;
}

.date-schedule-item:hover {
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
  transform: translateY(-2px);
}

.schedule-time-block {
  font-size: 12px;
  color: var(--primary-color);
  font-weight: 500;
  width: 90px;
}

.schedule-info {
  flex: 1;
}

.schedule-name {
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 3px;
}

.schedule-organizer {
  font-size: 12px;
  color: var(--text-secondary);
}

.schedule-category {
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
}

.schedule-category.work {
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
}

.schedule-category.meeting {
  background: rgba(255, 107, 107, 0.1);
  color: #FF6B6B;
}

.schedule-category.development {
  background: rgba(78, 205, 196, 0.1);
  color: #4ECDC4;
}

.schedule-category.important {
  background: rgba(255, 209, 102, 0.1);
  color: #FFD166;
}

.floating-button {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.3);
  cursor: pointer;
  transition: all 0.3s ease;
}

.floating-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 16px rgba(88, 76, 228, 0.4);
}

.floating-button i {
  font-size: 24px;
}

.title-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.add-schedule-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 6px;
  border: none;
  background: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-schedule-btn:hover {
  background: rgba(88, 76, 228, 0.2);
  transform: translateY(-1px);
}

.add-schedule-btn i {
  font-size: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 0;
  color: var(--text-tertiary);
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 10px;
  opacity: 0.5;
}

.empty-icon i {
  font-size: 48px;
}

.empty-text {
  font-size: 14px;
  opacity: 0.7;
}

/* 优先级指示器样式 */
.priority-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 5px;
  align-self: flex-end;
  margin-bottom: 5px;
}

.priority-indicator.high {
  background-color: #f34242;
  box-shadow: 0 0 5px rgba(243, 66, 66, 0.5);
}

.priority-indicator.medium {
  background-color: #f4a732;
  box-shadow: 0 0 5px rgba(244, 167, 50, 0.5);
}

.priority-indicator.low {
  background-color: #4caf50;
  box-shadow: 0 0 5px rgba(76, 175, 80, 0.5);
}

/* 移除不再使用的样式 */
.schedule-priority {
  display: none;
}
</style> 