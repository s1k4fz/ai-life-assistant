<template>
  <!-- 近期效率一览卡片 (新版本) -->
  <div class="card card-large">
    <div class="card-title">
      <span>近期效率一览</span>
      <div class="icon">
        <i class="material-icons-round" style="font-size: 16px;">calendar_view_month</i>
      </div>
    </div>
    <div class="card-content">
      <div v-if="isLoading" class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载效率数据...</p>
      </div>
      <!-- Always render the overview, generateEfficiencyGrid will handle empty state visually -->
      <div v-else class="efficiency-overview">
        <!-- 效率图表部分 -->
        <div id="efficiencyGridContainer"></div>
        
        <!-- 统计数据部分 (ensure overallStats is reactive and defaults to N/A or 0) -->
        <div class="efficiency-stats">
          <div class="efficiency-stat">
            <div class="efficiency-value">{{ overallStats.average !== null ? Math.round(overallStats.average * 100) + '%' : '0%' }}</div>
            <div class="efficiency-label">平均效率</div>
          </div>
          <div class="efficiency-stat">
            <div class="efficiency-value">{{ overallStats.highEfficiencyDays !== null ? overallStats.highEfficiencyDays : 0 }}</div>
            <div class="efficiency-label">高效天数</div>
          </div>
          <div class="efficiency-stat">
            <div class="efficiency-value">
              {{ overallStats.monthOverMonthChange !== null ? (overallStats.monthOverMonthChange >= 0 ? '+' : '-') + Math.abs(Math.round(overallStats.monthOverMonthChange * 100)) + '%' : 'N/A' }}
            </div>
            <div class="efficiency-label">月环比</div>
          </div>
        </div>
      </div>
      <!-- Custom Tooltip Element -->
      <div ref="customTooltip" class="custom-tooltip"></div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, nextTick } from 'vue';
import taskService from '@/services/taskService'; // 导入任务服务
import timeService from '@/services/timeService'; // 导入时间服务

const isLoading = ref(true);
const dailyEfficiencies = ref([]); // 格式: [{ date: 'YYYY-MM-DD', efficiency: 0.0-1.0, completedCount: X, dueCount: Y }, ...]
const overallStats = ref({ 
  average: 0, // Default to 0 instead of null for display
  highEfficiencyDays: 0, // Default to 0
  monthOverMonthChange: null // Month-over-month can remain null if not calculable
});
const customTooltip = ref(null); // Ref for the custom tooltip

const DAYS_TO_DISPLAY = 126; // 大约18周
const HIGH_EFFICIENCY_THRESHOLD = 0.7; // 高效日阈值

// Helper to generate an empty efficiency array for DAYS_TO_DISPLAY
const generateEmptyEfficiencies = (days) => {
  const efficiencies = [];
  const today = new Date(timeService.getDateString());
  for (let i = 0; i < days; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - (days - 1 - i)); // Iterate from past to present
    const dateStr = timeService.formatDate(targetDate);
    efficiencies.push({
      date: dateStr,
      efficiency: 0,
      dueCount: 0,
      completedCount: 0,
    });
  }
  return efficiencies;
};

const calculateDailyEfficiencies = (tasks, daysToDisplay) => {
  const efficienciesMap = new Map();
  const today = new Date(timeService.getDateString());

  // Initialize map with all days in the range with zero efficiency
  // Order: oldestDate -> today
  for (let i = daysToDisplay - 1; i >= 0; i--) { 
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - i);
    const dateStr = timeService.formatDate(targetDate);
    efficienciesMap.set(dateStr, {
      date: dateStr,
      efficiency: 0,
      dueCount: 0,
      completedCount: 0,
    });
  }

  tasks.forEach(task => {
    if (task.dueDate && efficienciesMap.has(task.dueDate)) {
      const dayData = efficienciesMap.get(task.dueDate);
      dayData.dueCount++;
      if (task.completed) {
        dayData.completedCount++;
      }
      // Recalculate efficiency for the day immediately after updating counts
      if (dayData.dueCount > 0) {
        dayData.efficiency = dayData.completedCount / dayData.dueCount;
      } else {
        dayData.efficiency = 0; // Ensure efficiency is 0 if dueCount is 0
      }
    }
  });

  // Convert map values to array, maintaining the insertion order (oldest to today)
  // The order of keys in a Map is guaranteed to be insertion order.
  return Array.from(efficienciesMap.values());
};

// 计算总体统计数据
const calculateOverallStats = (dailyData) => {
  if (!dailyData || dailyData.length === 0) {
    return { average: 0, highEfficiencyDays: 0, monthOverMonthChange: null };
  }

  // 平均效率 (只考虑有到期任务的天数)
  const daysWithDueTasks = dailyData.filter(day => day.dueCount > 0);
  const totalEfficiencySum = daysWithDueTasks.reduce((sum, day) => sum + day.efficiency, 0);
  const average = daysWithDueTasks.length > 0 ? totalEfficiencySum / daysWithDueTasks.length : 0;

  // 高效天数
  const highEfficiencyDays = dailyData.filter(day => day.efficiency >= HIGH_EFFICIENCY_THRESHOLD).length;

  // 月环比 (过去30天 vs 更早30天)
  let currentMonthAvgEfficiency = 0;
  let prevMonthAvgEfficiency = 0;
  let currentMonthDaysWithDue = 0;
  let prevMonthDaysWithDue = 0;

  const dataLength = dailyData.length;

  // Calculate for the last 30 days (current period)
  const currentPeriodData = dailyData.slice(Math.max(0, dataLength - 30));
  currentPeriodData.forEach(d => {
      if(d.dueCount > 0){
          currentMonthAvgEfficiency += d.efficiency;
          currentMonthDaysWithDue++;
      }
  });
  if(currentMonthDaysWithDue > 0) currentMonthAvgEfficiency /= currentMonthDaysWithDue; else currentMonthAvgEfficiency = 0;

  // Calculate for the 30 days before the current period (previous period)
  if (dataLength >= 60) {
    const previousPeriodData = dailyData.slice(Math.max(0, dataLength - 60), Math.max(0, dataLength - 30));
    previousPeriodData.forEach(d => {
        if(d.dueCount > 0){
            prevMonthAvgEfficiency += d.efficiency;
            prevMonthDaysWithDue++;
        }
    });
    if(prevMonthDaysWithDue > 0) prevMonthAvgEfficiency /= prevMonthDaysWithDue; else prevMonthAvgEfficiency = 0;
  }
  
  let monthOverMonthChange = null;
  if (currentMonthDaysWithDue > 0 && prevMonthDaysWithDue > 0 && prevMonthAvgEfficiency !== 0) {
    monthOverMonthChange = (currentMonthAvgEfficiency - prevMonthAvgEfficiency) / prevMonthAvgEfficiency;
  } else if (currentMonthDaysWithDue > 0 && prevMonthDaysWithDue === 0 && currentMonthAvgEfficiency > 0) {
    // If current period has positive efficiency and previous has none, could be seen as 100% or significant increase
    // For now, let's keep it null to avoid misrepresentation of infinite growth from 0.
  }

  return {
    average: average,
    highEfficiencyDays: highEfficiencyDays,
    monthOverMonthChange: monthOverMonthChange,
  };
};

// 生成效率图表 (现在使用真实数据)
const generateEfficiencyGrid = (efficiencyDataForGrid) => {
  const container = document.getElementById('efficiencyGridContainer');
  if (!container) {
    console.error('EfficiencyCard: Cannot find #efficiencyGridContainer');
    return;
  }
  container.innerHTML = ''; 
  
  const gridDiv = document.createElement('div');
  gridDiv.className = 'efficiency-grid';

  const displayData = efficiencyDataForGrid;
  
  if (displayData.length < DAYS_TO_DISPLAY) {
    const todayRaw = new Date(timeService.getDateString());
    const neededPadding = DAYS_TO_DISPLAY - displayData.length;
    for (let i = 0; i < neededPadding; i++) {
        const tempDate = new Date(todayRaw);
        tempDate.setDate(todayRaw.getDate() - (displayData.length + i)); 
        displayData.unshift({ date: timeService.formatDate(tempDate), efficiency: 0, dueCount:0, completedCount:0 });
    }
  }

  displayData.forEach((dayData, index) => {
    const cell = document.createElement('div');
    cell.className = 'efficiency-cell';
    
    const efficiencyValue = dayData.efficiency;
    let level = 0;
    if (efficiencyValue >= 0.8) level = 4;      
    else if (efficiencyValue >= 0.6) level = 3; 
    else if (efficiencyValue >= 0.4) level = 2; 
    else if (efficiencyValue >= 0.2) level = 1; 
    else if (efficiencyValue > 0) level = 0;    
    else level = -1; // Represents 0% efficiency or no applicable data for efficiency calc

    let cellBgColor;
    const date = new Date(dayData.date);
    // Ensure date is valid before formatting
    const formattedDate = date && !isNaN(date) 
      ? new Intl.DateTimeFormat('zh-CN', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'long'
        }).format(date)
      : dayData.date; // Fallback to original date string if date is invalid
    
    let cellTitleText = `${formattedDate}: 无到期任务`;

    if (dayData.dueCount > 0) {
      // Day had tasks due, color by efficiency level using GitHub-like green shades
      switch (level) {
        case -1: cellBgColor = '#ebedf0'; break; // 0% efficiency - very light gray
        case 0:  cellBgColor = '#c6e48b'; break; // >0-19% - lightest green
        case 1:  cellBgColor = '#7bc96f'; break; // 20-39% - light green
        case 2:  cellBgColor = '#49af5d'; break; // 40-59% - medium green
        case 3:  cellBgColor = '#2e8b57'; break; // 60-79% - dark green
        case 4:  cellBgColor = '#196127'; break; // 80-100% - darkest green
        default: cellBgColor = '#ebedf0'; // Fallback for safety, should not be hit
      }
      cellTitleText = `${formattedDate}: ${Math.round(efficiencyValue * 100)}% 效率 (${dayData.completedCount}/${dayData.dueCount} 项)`;
    } else if (dayData.completedCount > 0) { 
      // No tasks due, but other tasks were completed - light green shade
      cellBgColor = '#e6ffed';
      cellTitleText = `${formattedDate}: 完成 ${dayData.completedCount} 项其他任务`;
    } else {
      // No tasks due, and no other tasks completed - truly inactive day for the grid
      cellBgColor = '#e0e0e0'; // 在白昼模式下使用更深的灰色
    }
    
    cell.style.backgroundColor = cellBgColor;
    // cell.setAttribute('title', cellTitleText); // Removed: Using custom tooltip
    
    // Add data attributes for possible future enhancements
    cell.dataset.date = dayData.date;
    cell.dataset.efficiency = String(efficiencyValue);
    cell.dataset.completed = String(dayData.completedCount);
    cell.dataset.due = String(dayData.dueCount);
    
    cell.addEventListener('mouseenter', (event) => {
      if (customTooltip.value) {
        customTooltip.value.innerHTML = cellTitleText;
        customTooltip.value.style.display = 'block';
        // 立即定位到鼠标位置，避免首次悬停无位置
        let x = event.pageX + 10;
        let y = event.pageY + 10;
        const tooltipRect = customTooltip.value.getBoundingClientRect();
        if (x + tooltipRect.width > window.innerWidth) {
          x = event.pageX - tooltipRect.width - 10;
        }
        if (y + tooltipRect.height > window.innerHeight) {
          y = event.pageY - tooltipRect.height - 10;
        }
        if (x < 0) x = 0;
        if (y < 0) y = 0;
        customTooltip.value.style.left = x + 'px';
        customTooltip.value.style.top = y + 'px';
      }
    });

    cell.addEventListener('mousemove', (event) => {
      if (customTooltip.value && customTooltip.value.style.display === 'block') {
        let x = event.pageX + 10; // Offset from cursor
        let y = event.pageY + 10;

        // Boundary checks to keep tooltip within viewport
        const tooltipRect = customTooltip.value.getBoundingClientRect();
        if (x + tooltipRect.width > window.innerWidth) {
          x = event.pageX - tooltipRect.width - 10;
        }
        if (y + tooltipRect.height > window.innerHeight) {
          y = event.pageY - tooltipRect.height - 10;
        }
        // Ensure tooltip doesn't go off the top/left of screen either
        if (x < 0) x = 0;
        if (y < 0) y = 0;
        
        customTooltip.value.style.left = x + 'px';
        customTooltip.value.style.top = y + 'px';
      }
    });

    cell.addEventListener('mouseleave', () => {
      if (customTooltip.value) {
        customTooltip.value.style.display = 'none';
      }
    });
    
    cell.style.opacity = '0'; // Initial state for animation
    cell.style.transform = 'scale(0.8)';
    cell.style.transition = 'all 0.2s ease';
    
    setTimeout(() => {
      cell.style.opacity = '1'; // Animate to full visibility
      cell.style.transform = 'scale(1)';
    }, index * 1.5);
    
    gridDiv.appendChild(cell);
  });
  
  // 直接添加网格，不再添加月份和星期标识
  container.appendChild(gridDiv);
};

onMounted(async () => {
  isLoading.value = true;
  try {
    const tasks = await taskService.getTasks(); 
    let calculatedEfficiencies = calculateDailyEfficiencies(tasks, DAYS_TO_DISPLAY);
    
    dailyEfficiencies.value = calculatedEfficiencies;
    overallStats.value = calculateOverallStats(calculatedEfficiencies); 
    
  } catch (error) {
    console.error("EfficiencyCard: Error fetching or processing efficiency data:", error);
    dailyEfficiencies.value = generateEmptyEfficiencies(DAYS_TO_DISPLAY); // Fallback to empty grid
    overallStats.value = { average: 0, highEfficiencyDays: 0, monthOverMonthChange: null };
  } finally {
    isLoading.value = false;
    await nextTick(); // Ensure DOM is updated after isLoading changes

    // 将 tooltip 节点移到 body，避免受卡片 overflow/transform 影响
    if (customTooltip.value && customTooltip.value.parentNode !== document.body) {
      document.body.appendChild(customTooltip.value);
    }

    generateEfficiencyGrid(dailyEfficiencies.value); // Call here
  }
});

</script>

<style scoped>
/* Basic card structure styles copied from Dashboard.vue for context, can be inherited or passed as props if part of a larger system */
.card {
  background-color: var(--card-bg-color, #F0F2F5); /* Use CSS var or default */
  border-radius: var(--card-radius, 16px);
  padding: 14px;
  box-shadow: none;
  transition: all 0.3s ease, transform 0.2s ease;
  animation: fadeIn 0.5s ease forwards;
  opacity: 0;
  height: calc(46.3vh);
  display: flex;
  flex-direction: column;
  grid-column: span 2; /* Default small card */
  overflow: hidden;
  user-select: none;
  position: relative;
  z-index: 1;
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(88, 76, 228, 0.1);
  z-index: 2;
}

.card-large {
  grid-column: span 4; /* In a 6-column grid, large card spans 4 */
}

.card-title {
  font-size: 15px;
  font-weight: 600;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: grab; /* Assuming it's still draggable, adjust if not */
  padding: 5px;
  margin: -5px;
  margin-bottom: 15px;
  border-radius: 8px;
  user-select: none;
  position: relative;
}

.card-title:hover {
  background-color: rgba(88, 76, 228, 0.08);
}

.card-title:active {
  cursor: grabbing;
}

.card-title .icon {
  width: 24px;
  height: 24px;
  background-color: rgba(88, 76, 228, 0.1);
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-color, #584CE4);
}

.card-title .icon i {
  font-size: 16px;
}

.card-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 5px;
  margin-top: 8px;
  position: relative; /* Added for positioning context if tooltip were absolute */
}

.card-content.no-scroll {
  overflow-y: hidden !important;
}

.card-content::-webkit-scrollbar {
  width: 3px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.card-content::-webkit-scrollbar-thumb {
  background: rgba(88, 76, 228, 0.15);
  border-radius: 3px;
}

.card:hover .card-content::-webkit-scrollbar-thumb {
  background: rgba(88, 76, 228, 0.3);
}

.card-content::-webkit-scrollbar-thumb:hover {
  background: rgba(88, 76, 228, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
/* End of basic card styles */

/* Styles specific to Efficiency Card */
.efficiency-overview {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 3px 0 0;
}

#efficiencyGridContainer {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  margin-bottom: 5px;
  margin-top: -5px;
}

.efficiency-grid {
  display: grid;
  grid-template-columns: repeat(18, 1fr);
  grid-template-rows: repeat(7, 1fr);
  gap: 3px;
  height: calc(100% - 10px);
  margin: 5px auto;
  position: relative;
  width: 100%;
  padding: 5px;
}

.efficiency-cell {
  border-radius: 2px;
  transition: transform 0.2s ease, background-color 0.2s ease; 
  aspect-ratio: 1/1;
  min-width: 7px;
  min-height: 7px;
  cursor: pointer;
}

.efficiency-cell:hover {
  transform: scale(1.15);
  z-index: 10;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.2);
}

/* 移除不再需要的样式 */
.efficiency-month-labels, .efficiency-day-labels {
  display: none;
}

.efficiency-stats {
  display: flex;
  justify-content: space-around;
  margin-top: auto;
  padding: 0 20px;
  margin-bottom: 10px;
}

.efficiency-stat {
  text-align: center;
}

.efficiency-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--primary-color, #584CE4);
}

.efficiency-label {
  font-size: 10px;
  color: var(--text-secondary, #777);
  margin-top: 2px;
}

.loading-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary, #777);
  padding: 20px;
}

.loading-spinner {
  border: 4px solid rgba(var(--primary-color-rgb, 88, 76, 228), 0.1);
  border-left-color: var(--primary-color, #584CE4);
  border-radius: 50%;
  width: 36px;
  height: 36px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Custom Tooltip Styles */
.custom-tooltip {
  position: fixed; /* Positioned relative to the viewport */
  display: none;
  background-color: rgba(40, 40, 40, 0.9); /* Dark, slightly transparent background */
  color: #ffffff; /* White text */
  padding: 8px 12px;
  border-radius: 6px; /* Softer corners */
  font-size: 13px;
  line-height: 1.4;
  z-index: 10000; /* Ensure it's on top of everything */
  pointer-events: none; /* Tooltip itself should not capture mouse events */
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2); /* Subtle shadow for depth */
  white-space: nowrap; /* Keep content on a single line */
  /* transition: opacity 0.05s linear; Optional: for subtle fade-in/out if desired, but can feel less responsive */
}

</style> 