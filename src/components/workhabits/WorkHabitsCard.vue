<template>
  <div class="work-habits-card">
    <div class="section-content">
      <!-- 工作时间设置 -->
      <div class="settings-section">
        <div class="section-title">
          <i class="material-icons-round">schedule</i>
          <span>工作时间设置</span>
        </div>
        
        <div class="setting-group">
          <div class="setting-label">我的工作时间</div>
          <TimeRangePicker 
            :start-value="workHabits.workingHours.start"
            :end-value="workHabits.workingHours.end"
            @change="updateWorkingHours"
          />
        </div>
        
        <div class="setting-group">
          <div class="setting-label">工作日</div>
          <WeekdaySelector 
            v-model="workHabits.workingHours.daysOfWeek"
            @change="updateWorkingDays"
          />
        </div>
      </div>
      
      <!-- 精力状态设置 -->
      <div class="settings-section">
        <div class="section-title">
          <i class="material-icons-round">bolt</i>
          <span>精力高峰时段</span>
          <button class="title-action-button" @click="showAddEnergyPeak = true">
            <i class="material-icons-round">add</i>
          </button>
        </div>
        
        <div v-if="showAddEnergyPeak" class="add-energy-peak">
          <div class="add-time-container">
            <div class="time-field">
              <TimeRangePicker 
                :start-value="newEnergyPeak.start"
                :end-value="newEnergyPeak.end"
                @update:startValue="newEnergyPeak.start = $event"
                @update:endValue="newEnergyPeak.end = $event"
              />
            </div>
            <div class="level-field">
              <EnergyLevelSelector v-model="newEnergyPeak.level" />
            </div>
          </div>
          <div class="add-actions">
            <button class="action-button cancel" @click="showAddEnergyPeak = false">
              取消
            </button>
            <button class="action-button confirm" @click="addEnergyPeak">
              添加
            </button>
          </div>
        </div>
        
        <div class="peaks-list">
          <div 
            v-for="peak in workHabits.energyPeaks" 
            :key="peak.id"
            class="peak-item"
          >
            <div class="peak-time">
              <i class="material-icons-round">schedule</i>
              <span>{{ peak.start }} - {{ peak.end }}</span>
            </div>
            <div class="peak-level">
              <div class="energy-level" :class="peak.level">
                <i class="material-icons-round">
                  {{ peak.level === 'high' ? 'bolt' : peak.level === 'medium' ? 'waves' : 'nights_stay' }}
                </i>
                <span>{{ peak.level === 'high' ? '高效' : peak.level === 'medium' ? '平均' : '低效' }}</span>
              </div>
            </div>
            <button class="delete-button" @click="removeEnergyPeak(peak.id)">
              <i class="material-icons-round">delete</i>
            </button>
          </div>
        </div>
      </div>
      
      <!-- 专注习惯设置 -->
      <div class="settings-section">
        <div class="section-title">
          <i class="material-icons-round">psychology</i>
          <span>专注习惯</span>
        </div>
        
        <div class="compact-settings">
          <div class="compact-setting-group">
            <div class="setting-label">专注工作时长</div>
            <div class="slider-container">
              <input 
                type="range" 
                v-model.number="workHabits.focusPreferences.duration" 
                min="15" 
                max="90" 
                step="5"
                @change="updateFocusPreferences"
              />
              <div class="slider-value">{{ workHabits.focusPreferences.duration }} 分钟</div>
            </div>
          </div>
          
          <div class="compact-setting-group">
            <div class="setting-label">休息时长</div>
            <div class="slider-container">
              <input 
                type="range" 
                v-model.number="workHabits.focusPreferences.breakTime" 
                min="5" 
                max="30" 
                step="5"
                @change="updateFocusPreferences"
              />
              <div class="slider-value">{{ workHabits.focusPreferences.breakTime }} 分钟</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import TimeRangePicker from './TimeRangePicker.vue';
import WeekdaySelector from './WeekdaySelector.vue';
import EnergyLevelSelector from './EnergyLevelSelector.vue';
import { getWorkHabits, updateWorkHabits, manualSaveToFile } from '@/services/workHabitsService';
import { v4 as uuidv4 } from 'uuid';

// 保存状态
const saveStatus = ref('idle'); // 'idle', 'saving', 'success', 'error'
// 重试计数
const retryCount = ref(0);
const maxRetries = 5;
// 保存方法索引
const saveMethodIndex = ref(0);
const saveMethods = [
  // 使用标准服务更新
  async () => await updateWorkHabits(workHabits),
  // 使用手动文件保存
  async () => await manualSaveToFile(workHabits),
  // 使用备用路径保存
  async () => {
    const backupPath = 'workHabits.json';
    return await window.electronAPI.writeJsonFile(backupPath, { workHabits: workHabits });
  }
];

// 状态
const workHabits = reactive({
  workingHours: {
    start: '09:00',
    end: '18:00',
    daysOfWeek: [1, 2, 3, 4, 5]
  },
  energyPeaks: [],
  focusPreferences: {
    duration: 45,
    breakTime: 10
  },
  meetingPreferences: {
    preferredTimes: [],
    avoidTimes: []
  }
});

// 保存防抖定时器
let saveTimeout = null;

// 新增精力时段状态
const showAddEnergyPeak = ref(false);
const newEnergyPeak = reactive({
  start: '09:00',
  end: '11:00',
  level: 'high'
});

// 初始化加载数据
onMounted(async () => {
  try {
    await loadWorkHabits();
  } catch (error) {
    console.error('初始化加载数据失败:', error);
  }
});

// 监听工作习惯数据变化，自动保存
watch(workHabits, () => {
  if (saveTimeout) clearTimeout(saveTimeout);
  
  // 设置状态为正在保存
  saveStatus.value = 'saving';
  
  saveTimeout = setTimeout(() => {
    // 重置重试计数和保存方法索引
    retryCount.value = 0;
    saveMethodIndex.value = 0;
    saveChanges();
  }, 500); // 500ms防抖
}, { deep: true });

// 加载工作习惯数据
const loadWorkHabits = async () => {
  try {
    const data = await getWorkHabits();
    
    // 更新本地状态
    Object.assign(workHabits.workingHours, data.workingHours);
    workHabits.energyPeaks = [...data.energyPeaks];
    Object.assign(workHabits.focusPreferences, data.focusPreferences);
    Object.assign(workHabits.meetingPreferences, data.meetingPreferences);
    console.log('工作习惯数据加载成功');
  } catch (error) {
    console.error('加载工作习惯数据失败:', error);
    saveStatus.value = 'error';
  }
};

// 强制保存 - 用户点击重试按钮触发
const forceSave = async () => {
  saveStatus.value = 'saving';
  retryCount.value = 0;
  saveMethodIndex.value = 0; // 重置为第一个保存方法
  
  try {
    return await trySaveWithAllMethods();
  } catch (error) {
    console.error('强制保存失败:', error);
    saveStatus.value = 'error';
    return false;
  }
};

// 更新工作时间
const updateWorkingHours = async ({ start, end }) => {
  workHabits.workingHours.start = start;
  workHabits.workingHours.end = end;
  // 已由watch自动触发保存
};

// 更新工作日
const updateWorkingDays = async (days) => {
  workHabits.workingHours.daysOfWeek = days;
  // 已由watch自动触发保存
};

// 添加精力高峰时段
const addEnergyPeak = async () => {
  const newPeak = {
    id: uuidv4(),
    start: newEnergyPeak.start,
    end: newEnergyPeak.end,
    level: newEnergyPeak.level
  };
  
  workHabits.energyPeaks.push(newPeak);
  showAddEnergyPeak.value = false;
  
  // 重置新增表单
  newEnergyPeak.start = '09:00';
  newEnergyPeak.end = '11:00';
  newEnergyPeak.level = 'high';
  
  // 已由watch自动触发保存
};

// 删除精力高峰时段
const removeEnergyPeak = async (id) => {
  const index = workHabits.energyPeaks.findIndex(peak => peak.id === id);
  if (index !== -1) {
    workHabits.energyPeaks.splice(index, 1);
    // 已由watch自动触发保存
  }
};

// 更新专注设置
const updateFocusPreferences = async () => {
  // 已由watch自动触发保存
};

// 尝试所有保存方法直到成功
const trySaveWithAllMethods = async () => {
  // 尝试所有保存方法
  while (saveMethodIndex.value < saveMethods.length) {
    const saveMethod = saveMethods[saveMethodIndex.value];
    try {
      console.log(`尝试保存方法 ${saveMethodIndex.value + 1}/${saveMethods.length}`);
      const result = await saveMethod();
      if (result) {
        console.log(`保存方法 ${saveMethodIndex.value + 1} 成功`);
        // 保存成功
        saveStatus.value = 'success';
        
        // 3秒后清除成功状态
        setTimeout(() => {
          if (saveStatus.value === 'success') {
            saveStatus.value = 'idle';
          }
        }, 3000);
        
        return true;
      }
      console.log(`保存方法 ${saveMethodIndex.value + 1} 失败，尝试下一个方法`);
    } catch (error) {
      console.error(`保存方法 ${saveMethodIndex.value + 1} 出错:`, error);
    }
    
    // 当前方法失败，尝试下一个方法
    saveMethodIndex.value++;
  }
  
  // 所有方法都失败了，显示错误
  console.error('所有保存方法都失败');
  saveStatus.value = 'error';
  
  // 自动重试整个流程
  if (retryCount.value < maxRetries) {
    retryCount.value++;
    saveMethodIndex.value = 0; // 重置为第一个保存方法
    console.log(`自动重试完整保存流程 (${retryCount.value}/${maxRetries})...`);
    
    setTimeout(() => {
      trySaveWithAllMethods();
    }, 1000);
  }
  
  return false;
};

// 保存所有更改
const saveChanges = async () => {
  saveStatus.value = 'saving';
  return await trySaveWithAllMethods();
};
</script>

<style scoped>
.work-habits-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow-y: auto;
  padding-right: 4px;
}

.work-habits-card::-webkit-scrollbar {
  width: 3px;
}

.work-habits-card::-webkit-scrollbar-track {
  background: transparent;
}

.work-habits-card::-webkit-scrollbar-thumb {
  background-color: var(--scrollbar-thumb-color, rgba(80, 80, 80, 0.5));
}

.section-content {
  flex: 1;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.settings-section {
  margin-bottom: 0;
  padding: 12px;
  background-color: var(--card-bg-secondary, #f9f9f9); /* 白昼模式背景 */
  border-radius: 8px;
  border: 1px solid var(--border-color-soft, #e0e0e0); /* 白昼模式边框 */
  transition: all 0.25s ease;
  box-shadow: none;
}

.settings-section:hover {
  background-color: var(--card-bg-secondary-hover, #f0f0f0); /* 白昼模式悬浮背景 */
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.05); /* 白昼模式阴影 */
  transform: translateY(-1px);
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-color-primary); /* 白昼模式文字颜色 */
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color-soft, #e0e0e0); /* 白昼模式边框 */
}

.section-title i {
  font-size: 16px;
  color: var(--primary-color); /* 白昼模式图标颜色 */
}

.section-title span {
  flex: 1;
}

.title-action-button {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background-color: var(--button-bg-secondary, rgba(88, 76, 228, 0.1)); /* 白昼模式按钮背景 */
  color: var(--primary-color); /* 白昼模式按钮文字/图标颜色 */
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: auto;
}

.title-action-button:hover {
  background-color: var(--button-bg-secondary-hover, rgba(88, 76, 228, 0.2)); /* 白昼模式按钮悬浮背景 */
}

.title-action-button i {
  font-size: 14px;
  color: var(--primary-color); /* 确保图标颜色也使用变量 */
}

.setting-group {
  margin-bottom: 12px;
}

.setting-group:last-child {
  margin-bottom: 0;
}

.setting-label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-color-secondary); /* 白昼模式文字颜色 */
  margin-bottom: 6px;
}

/* 精力高峰样式 */
.action-button {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-button.add {
  background-color: var(--button-bg-action-add, rgba(88, 76, 228, 0.15)); /* 白昼模式 */
  color: var(--button-text-action-add, var(--primary-color)); /* 白昼模式 */
  border: 1px solid var(--button-border-action-add, rgba(88, 76, 228, 0.3)); /* 白昼模式 */
}

.action-button.add:hover {
  background-color: var(--button-bg-action-add-hover, rgba(88, 76, 228, 0.25)); /* 白昼模式 */
}

.action-button.confirm {
  background-color: var(--button-bg-confirm, var(--primary-color)); /* 白昼模式 */
  border: 1px solid var(--button-border-confirm, var(--primary-color-dark)); /* 白昼模式 */
  color: var(--button-text-confirm, white); /* 白昼模式 */
}

.action-button.confirm:hover {
  background-color: var(--button-bg-confirm-hover, var(--primary-color-dark)); /* 白昼模式 */
}

.action-button.cancel {
  background-color: var(--button-bg-cancel, #e0e0e0); /* 白昼模式 */
  color: var(--button-text-cancel, var(--text-color-secondary)); /* 白昼模式 */
  border: 1px solid var(--button-border-cancel, #c0c0c0); /* 白昼模式 */
}

.action-button.cancel:hover {
  background-color: var(--button-bg-cancel-hover, #d0d0d0); /* 白昼模式 */
}

.action-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.action-button i {
  font-size: 14px;
}

.add-energy-peak {
  background-color: var(--card-bg-tertiary, #f0f0f0); /* 白昼模式 */
  border-radius: 8px;
  border: 1px solid var(--border-color-soft, #e0e0e0); /* 白昼模式 */
  padding: 10px;
  margin-bottom: 12px;
  animation: slideDown 0.2s ease;
}

.add-time-container {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
}

.time-field {
  flex: 1;
}

.level-field {
  margin-top: 6px;
}

.add-actions {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}

.peaks-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.peak-item {
  display: flex;
  align-items: center;
  padding: 8px 10px;
  background-color: var(--card-bg-tertiary-light, #f7f7f7); /* 白昼模式 */
  border-radius: 6px;
  border: 1px solid var(--border-color-extra-soft, #eaeaea); /* 白昼模式 */
  transition: all 0.2s ease;
}

.peak-item:hover {
  background-color: var(--card-bg-tertiary-light-hover, #eeeeee); /* 白昼模式 */
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04); /* 白昼模式 */
}

.peak-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 500;
  font-size: 12px;
  color: var(--text-color-primary); /* 白昼模式 */
  flex: 1;
}

.peak-time i {
  font-size: 14px;
  color: var(--text-color-secondary); /* 白昼模式 */
}

.peak-level {
  display: flex;
  align-items: center;
}

.energy-level {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 3px 6px;
  border-radius: 10px;
  font-size: 11px;
  color: white; /* 通常级别指示器的文字颜色保持白色以确保对比度 */
}

.energy-level.high {
  background-color: #F57C00;
}

.energy-level.medium {
  background-color: #4CAF50;
}

.energy-level.low {
  background-color: #5C6BC0;
}

.energy-level i {
  font-size: 12px;
}

.delete-button {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background-color: transparent;
  color: var(--icon-color-secondary, #9e9e9e); /* 白昼模式 */
  cursor: pointer;
  transition: all 0.2s ease;
  margin-left: 6px;
}

.delete-button:hover {
  background-color: var(--button-bg-delete-hover, rgba(255, 82, 82, 0.1)); /* 白昼模式 */
  color: var(--button-text-delete-hover, #ef5350); /* 白昼模式 */
}

.delete-button i {
  font-size: 16px;
}

/* 专注习惯样式优化 */
.compact-settings {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.compact-setting-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
  background-color: var(--card-bg-tertiary-light, #f7f7f7); /* 白昼模式 */
  border-radius: 6px;
  padding: 8px;
  transition: all 0.2s ease;
  border: 1px solid var(--border-color-extra-soft, #eaeaea); /* 白昼模式 */
}

.compact-setting-group:hover {
  background-color: var(--card-bg-tertiary-light-hover, #eeeeee); /* 白昼模式 */
}

/* 滑块样式 */
.slider-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slider-container input[type="range"] {
  flex: 1;
  -webkit-appearance: none;
  height: 3px;
  background: linear-gradient(to right, var(--primary-color-light, rgba(88, 76, 228, 0.6)), var(--accent-color-light, rgba(76, 175, 80, 0.5))); /* 白昼模式 */
  border-radius: 2px;
}

.slider-container input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--slider-thumb-bg, #ffffff); /* 白昼模式 */
  border: 2px solid var(--slider-thumb-border-color, var(--primary-color)); /* 白昼模式 */
  cursor: pointer;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

.slider-value {
  font-size: 12px;
  color: var(--text-color-primary); /* 白昼模式 */
  font-weight: 500;
  width: 60px;
  text-align: right;
}

/* 动画 */
@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 暗黑模式适配 */
:root.dark-mode .work-habits-card::-webkit-scrollbar-thumb {
  background-color: rgba(80, 80, 80, 0.5);
}

:root.dark-mode .settings-section {
  background-color: rgba(42, 42, 42, 0.9) !important;
  border: 1px solid rgba(60, 60, 60, 0.7) !important;
  box-shadow: none !important;
}

:root.dark-mode .settings-section:hover {
  background-color: rgba(48, 48, 48, 0.95) !important;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2) !important;
}

:root.dark-mode .section-title {
  border-bottom: 1px solid rgba(70, 70, 70, 0.5);
  color: rgba(230, 230, 230, 0.9);
}

:root.dark-mode .section-title i {
  color: rgba(160, 150, 255, 0.9);
}

:root.dark-mode .title-action-button {
  background-color: rgba(160, 150, 255, 0.1);
  color: rgba(160, 150, 255, 0.9);
}

:root.dark-mode .title-action-button:hover {
  background-color: rgba(160, 150, 255, 0.2);
}

:root.dark-mode .title-action-button i {
  color: rgba(160, 150, 255, 0.9);
}

:root.dark-mode .setting-label {
  color: rgba(220, 220, 220, 0.85);
}

/* .setting-group 在暗黑模式下不需要额外样式，移除之前的暗黑模式特定样式 */
/* :root.dark-mode .setting-group { ... } */


:root.dark-mode .action-button.add {
  background-color: rgba(160, 150, 255, 0.15);
  color: rgba(160, 150, 255, 0.9);
  border: 1px solid rgba(160, 150, 255, 0.3);
}

:root.dark-mode .action-button.add:hover {
  background-color: rgba(160, 150, 255, 0.25);
}

:root.dark-mode .action-button.confirm {
  background-color: rgba(130, 120, 235, 0.8);
  border: 1px solid rgba(140, 130, 245, 0.5);
  color: white;
}

:root.dark-mode .action-button.confirm:hover {
  background-color: rgba(140, 130, 245, 0.9);
}

:root.dark-mode .action-button.cancel {
  background-color: rgba(70, 70, 70, 0.4);
  color: rgba(220, 220, 220, 0.8);
  border: 1px solid rgba(80, 80, 80, 0.5);
}

:root.dark-mode .action-button.cancel:hover {
  background-color: rgba(80, 80, 80, 0.5);
}

:root.dark-mode .add-energy-peak {
  background-color: rgba(48, 48, 48, 0.8) !important;
  border: 1px solid rgba(70, 70, 70, 0.6) !important;
}

:root.dark-mode .peak-item {
  background-color: rgba(50, 50, 50, 0.6) !important;
  border: 1px solid rgba(65, 65, 65, 0.6) !important;
}

:root.dark-mode .peak-item:hover {
  background-color: rgba(55, 55, 55, 0.7) !important;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25) !important;
}

:root.dark-mode .peak-time {
  color: rgba(220, 220, 220, 0.9);
}

:root.dark-mode .peak-time i {
  color: rgba(200, 200, 200, 0.7);
}

:root.dark-mode .delete-button {
  color: rgba(200, 200, 200, 0.6);
}

:root.dark-mode .delete-button:hover {
  background-color: rgba(255, 82, 82, 0.1);
  color: rgba(255, 120, 120, 0.9);
}

:root.dark-mode .compact-setting-group {
  background-color: rgba(50, 50, 50, 0.6) !important;
  border: 1px solid rgba(65, 65, 65, 0.5) !important;
}

:root.dark-mode .compact-setting-group:hover {
  background-color: rgba(55, 55, 55, 0.7) !important;
}

:root.dark-mode .slider-container input[type="range"] {
  background: linear-gradient(to right, rgba(160, 150, 255, 0.6), rgba(78, 205, 196, 0.5));
}

:root.dark-mode .slider-container input[type="range"]::-webkit-slider-thumb {
  background: rgba(35, 35, 35, 0.9);
  border: 2px solid rgba(160, 150, 255, 0.7);
}

:root.dark-mode .slider-value {
  color: rgba(220, 220, 220, 0.9);
}

/* 确保暗黑模式生效的备用样式 */
:root[class*="dark"] .settings-section {
  background-color: rgba(42, 42, 42, 0.9) !important;
  border: 1px solid rgba(60, 60, 60, 0.7) !important;
}

:root[class*="dark"] .peak-item {
  background-color: rgba(50, 50, 50, 0.6) !important;
  border: 1px solid rgba(65, 65, 65, 0.6) !important;
}

:root[class*="dark"] .compact-setting-group {
  background-color: rgba(50, 50, 50, 0.6) !important;
  border: 1px solid rgba(65, 65, 65, 0.5) !important;
}
</style> 