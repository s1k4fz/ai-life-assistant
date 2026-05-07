<template>
  <div class="weekday-selector">
    <div 
      v-for="day in days" 
      :key="day.value" 
      :class="['weekday-item', { selected: selectedDays.includes(day.value) }]"
      @click="toggleDay(day.value)"
    >
      {{ day.label }}
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [1, 2, 3, 4, 5]
  }
});

const emit = defineEmits(['update:modelValue', 'change']);

const selectedDays = ref([...props.modelValue]);

const days = [
  { label: '一', value: 1 },
  { label: '二', value: 2 },
  { label: '三', value: 3 },
  { label: '四', value: 4 },
  { label: '五', value: 5 },
  { label: '六', value: 6 },
  { label: '日', value: 0 }
];

// 监听props变化
watch(() => props.modelValue, (newVal) => {
  selectedDays.value = [...newVal];
});

// 切换日期选择状态
const toggleDay = (day) => {
  const index = selectedDays.value.indexOf(day);
  if (index === -1) {
    selectedDays.value.push(day);
  } else {
    selectedDays.value.splice(index, 1);
  }
  
  // 按照周一至周日排序
  selectedDays.value.sort((a, b) => {
    if (a === 0) return 1; // 周日放最后
    if (b === 0) return -1;
    return a - b;
  });
  
  emit('update:modelValue', selectedDays.value);
  emit('change', selectedDays.value);
};
</script>

<style scoped>
.weekday-selector {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.weekday-item {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.8);
  border: 1px solid rgba(0, 0, 0, 0.1);
  font-size: 13px;
  color: var(--text-color);
  cursor: pointer;
  transition: all 0.2s ease;
}

.weekday-item:hover {
  border-color: rgba(88, 76, 228, 0.5);
  transform: translateY(-2px);
}

.weekday-item.selected {
  background-color: rgba(88, 76, 228, 0.1);
  border-color: rgba(88, 76, 228, 0.5);
  color: #584CE4;
  font-weight: 500;
}

:root.dark-mode .weekday-item {
  background-color: rgba(128, 128, 128, 0.15) !important;
  border: 1px solid rgba(130, 130, 130, 0.3) !important;
  color: rgba(255, 255, 255, 0.9);
}

:root.dark-mode .weekday-item:hover {
  border-color: rgba(145, 135, 255, 0.6) !important;
  background-color: rgba(128, 128, 128, 0.25) !important;
}

:root.dark-mode .weekday-item.selected {
  background-color: rgba(145, 135, 255, 0.2) !important;
  border-color: rgba(145, 135, 255, 0.6) !important;
  color: rgba(145, 135, 255, 0.9) !important;
}

/* 备用选择器确保暗黑模式正确应用 */
:root[class*="dark"] .weekday-item {
  background-color: rgba(128, 128, 128, 0.15) !important;
  border: 1px solid rgba(130, 130, 130, 0.3) !important;
  color: rgba(255, 255, 255, 0.9);
}

:root[class*="dark"] .weekday-item.selected {
  background-color: rgba(145, 135, 255, 0.2) !important;
  border-color: rgba(145, 135, 255, 0.6) !important;
  color: rgba(145, 135, 255, 0.9) !important;
}
</style> 