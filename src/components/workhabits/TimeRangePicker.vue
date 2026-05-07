<template>
  <div class="time-range-picker">
    <div class="time-picker">
      <select v-model="startTime" @change="updateValue">
        <option v-for="time in timeOptions" :key="time" :value="time">{{ time }}</option>
      </select>
    </div>
    <div class="time-separator">至</div>
    <div class="time-picker">
      <select v-model="endTime" @change="updateValue">
        <option v-for="time in timeOptions" :key="time" :value="time">{{ time }}</option>
      </select>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  startValue: {
    type: String,
    default: '09:00'
  },
  endValue: {
    type: String,
    default: '18:00'
  }
});

const emit = defineEmits(['update:startValue', 'update:endValue', 'change']);

const startTime = ref(props.startValue);
const endTime = ref(props.endValue);

// 生成时间选项（24小时制，每30分钟一个选项）
const timeOptions = [];
for (let hour = 0; hour < 24; hour++) {
  for (let minute of ['00', '30']) {
    timeOptions.push(`${hour.toString().padStart(2, '0')}:${minute}`);
  }
}

// 监听prop变化
watch(() => props.startValue, (newVal) => {
  startTime.value = newVal;
});

watch(() => props.endValue, (newVal) => {
  endTime.value = newVal;
});

// 更新值并触发事件
const updateValue = () => {
  emit('update:startValue', startTime.value);
  emit('update:endValue', endTime.value);
  emit('change', { start: startTime.value, end: endTime.value });
};

onMounted(() => {
  // 确保初始值在选项中
  if (!timeOptions.includes(startTime.value)) {
    startTime.value = '09:00';
  }
  if (!timeOptions.includes(endTime.value)) {
    endTime.value = '18:00';
  }
});
</script>

<style scoped>
.time-range-picker {
  display: flex;
  align-items: center;
  gap: 8px;
}

.time-picker {
  flex: 1;
}

.time-picker select {
  width: 100%;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  background-color: rgba(255, 255, 255, 0.8);
  font-size: 13px;
  color: var(--text-color);
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='M6 9l6 6 6-6'/%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 12px;
  transition: all 0.2s ease;
}

.time-picker select:focus {
  outline: none;
  border-color: #584CE4;
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.time-separator {
  color: var(--text-secondary);
  font-size: 13px;
}

:root.dark-mode .time-picker select {
  background-color: rgba(128, 128, 128, 0.15) !important;
  border: 1px solid rgba(130, 130, 130, 0.3) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='rgba(255, 255, 255, 0.7)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='M6 9l6 6 6-6'/%3e%3c/svg%3e");
}

:root.dark-mode .time-picker select:focus {
  border-color: rgba(145, 135, 255, 0.8) !important;
  box-shadow: 0 0 0 2px rgba(145, 135, 255, 0.3) !important;
}

:root.dark-mode .time-separator {
  color: rgba(255, 255, 255, 0.6);
}

/* 备用选择器确保暗黑模式正确应用 */
:root[class*="dark"] .time-picker select {
  background-color: rgba(128, 128, 128, 0.15) !important;
  border: 1px solid rgba(130, 130, 130, 0.3) !important;
  color: rgba(255, 255, 255, 0.9) !important;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='rgba(255, 255, 255, 0.7)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpath d='M6 9l6 6 6-6'/%3e%3c/svg%3e");
}

:root[class*="dark"] .time-picker select:focus {
  border-color: rgba(145, 135, 255, 0.8) !important;
  box-shadow: 0 0 0 2px rgba(145, 135, 255, 0.3) !important;
}

:root[class*="dark"] .time-separator {
  color: rgba(255, 255, 255, 0.6);
}
</style> 