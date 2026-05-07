<template>
  <!-- 未来安排卡片 -->
  <div class="card">
    <div class="card-title">
      <span>未来安排</span>
      <div class="icon">
        <i class="material-icons-round" style="font-size: 16px;">event_note</i>
      </div>
    </div>
    <div class="card-content">
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载未来安排...</p>
      </div>
      <div v-else-if="errorState" class="error-state">
        <i class="material-icons-round">error_outline</i>
        <p>加载未来安排失败</p>
        <button @click="fetchUpcomingTasks" class="retry-button">重试</button>
      </div>
      <div v-else-if="upcomingTasks.length === 0" class="empty-state">
        <i class="material-icons-round">event_available</i>
        <p>太棒了！未来几天没有待办事项。</p>
      </div>
      <div v-else class="arrangements-list">
        <div v-for="task in upcomingTasks" :key="task.id" class="arrangement-item">
          <div class="arrangement-title">{{ task.title }}</div>
          <div class="arrangement-details">
            <span class="arrangement-time">
              <i class="material-icons-round">event</i>
              {{ formatDisplayDate(task.dueDate) }}
            </span>
            <span v-if="task.startTime" class="arrangement-specific-time">
              <i class="material-icons-round">schedule</i>
              {{ task.startTime }}{{ task.endTime ? ' - ' + task.endTime : '' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import taskService from '@/services/taskService';
import timeService from '@/services/timeService';

const upcomingTasks = ref([]);
const isLoading = ref(true);
const errorState = ref(false);

const fetchUpcomingTasks = async () => {
  isLoading.value = true;
  errorState.value = false;
  try {
    const allTasks = await taskService.getTasks();
    const today = new Date(timeService.getDateString()); // Get today as a Date object for easier comparison
    today.setHours(0, 0, 0, 0); // Normalize today to the start of the day
    
    // 创建明天的日期对象，用于只显示未来日期的任务
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    upcomingTasks.value = allTasks
      .filter(task => {
        if (!task.dueDate || task.completed) return false;
        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0,0,0,0); // Normalize dueDate to the start of the day
        return dueDate >= tomorrow; // 只显示明天及以后的任务
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  } catch (e) {
    console.error("Failed to fetch upcoming tasks:", e);
    errorState.value = true;
  } finally {
    isLoading.value = false;
  }
};

const formatDisplayDate = (dateString) => {
  if (!dateString) return '未指定日期';
  const date = new Date(dateString);
  const today = new Date(timeService.getDateString());
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  date.setHours(0,0,0,0); // Normalize for comparison

  if (date.getTime() === tomorrow.getTime()) {
    return '明天';
  }
  
  // 计算日期差
  const diffTime = date.getTime() - today.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 2) {
    return '后天';
  }
  
  // 对于更远的日期
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const year = date.getFullYear();
  const currentYear = today.getFullYear();

  if (year === currentYear) {
      return `${month}月${day}日 (${timeService.getWeekdayName(date.getDay(), 'zhShort')})`;
  } else {
      return `${year}年${month}月${day}日 (${timeService.getWeekdayName(date.getDay(), 'zhShort')})`;
  }
};

onMounted(() => {
  fetchUpcomingTasks();
});

</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
}

.card-content {
  flex-grow: 1;
  overflow-y: auto;
  padding: 5px 10px; /* Consistent padding */
}

.arrangements-list {
  padding-top: 5px;
}

.arrangement-item {
  padding: 12px 10px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.6); /* 白色背景，参考Schedule.vue中的"今日日程"卡片 */
  margin-bottom: 10px;
  transition: all 0.2s ease;
}

.arrangement-item:hover {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4px 12px rgba(88, 76, 228, 0.1);
}

/* 暗黑模式样式，不使用:deep选择器 */
.app-container.dark-mode .arrangement-item {
  background-color: rgba(65, 65, 75, 0.5); /* 更浅的灰色背景，带蓝紫偏色，更易区分 */
  border: 1px solid rgba(255, 255, 255, 0.05);
}

.app-container.dark-mode .arrangement-item:hover {
  background-color: rgba(70, 70, 85, 0.7); /* 悬浮时略微加深并带有紫色调 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.arrangement-item:last-child {
  margin-bottom: 0;
}

.arrangement-title {
  font-weight: 600;
  font-size: 14px; /* Slightly larger title */
  color: var(--text-color-primary);
  margin-bottom: 6px;
}

/* 暗黑模式下的标题文字改为白色 */
.app-container.dark-mode .arrangement-title {
  color: #ffffff;
}

.arrangement-details {
  display: flex;
  align-items: center;
  flex-wrap: wrap; /* Allow wrapping for multiple details */
  gap: 4px 10px; /* Row gap and column gap */
}

.arrangement-time,
.arrangement-specific-time {
  font-size: 12px;
  color: var(--text-color-secondary);
  display: flex;
  align-items: center;
}

/* 暗黑模式下的详情文字改为浅灰色 */
.app-container.dark-mode .arrangement-time,
.app-container.dark-mode .arrangement-specific-time {
  color: rgba(255, 255, 255, 0.7);
}

.arrangement-time i,
.arrangement-specific-time i {
  font-size: 14px; /* Icon size */
  margin-right: 4px;
  opacity: 0.8;
}

/* 暗黑模式下的图标稍微提高亮度 */
.app-container.dark-mode .arrangement-time i,
.app-container.dark-mode .arrangement-specific-time i {
  opacity: 0.9;
  color: rgba(255, 255, 255, 0.9);
}

/* Loading, Empty, Error States */
.loading-state,
.empty-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 20px;
  height: 100%; /* Fill card content area */
  color: var(--text-color-secondary);
}

.loading-state p,
.empty-state p,
.error-state p {
  font-size: 14px;
  margin-top: 8px;
}

.empty-state i,
.error-state i {
  font-size: 36px;
  opacity: 0.7;
  margin-bottom: 8px;
}

/* 暗黑模式下的空状态和错误状态 */
.app-container.dark-mode .empty-state i,
.app-container.dark-mode .error-state i {
  opacity: 0.5; /* 在暗黑模式下降低图标不透明度 */
}

/* 暗黑模式下的空状态和错误状态文字 */
.app-container.dark-mode .empty-state p,
.app-container.dark-mode .error-state p,
.app-container.dark-mode .loading-state p {
  color: rgba(255, 255, 255, 0.7); /* 暗黑模式下的文字颜色 */
}

.loading-spinner {
  border: 3px solid rgba(var(--primary-color-rgb, 88, 76, 228), 0.2);
  border-left-color: var(--primary-color, #584CE4);
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retry-button {
  margin-top: 15px;
  padding: 8px 16px;
  font-size: 13px;
  border-radius: 6px;
  cursor: pointer;
  background-color: rgba(var(--primary-color-rgb, 88, 76, 228), 0.1);
  color: var(--primary-color, #584CE4);
  border: none;
  transition: background-color 0.2s ease;
}

.retry-button:hover {
  background-color: rgba(var(--primary-color-rgb, 88, 76, 228), 0.15);
}

/* 暗黑模式下的按钮样式 */
.app-container.dark-mode .retry-button {
  background-color: rgba(var(--primary-color-rgb, 88, 76, 228), 0.2);
  color: #a299f6; /* 暗黑模式下稍微亮一点的紫色 */
}

.app-container.dark-mode .retry-button:hover {
  background-color: rgba(var(--primary-color-rgb, 88, 76, 228), 0.3);
}
</style> 