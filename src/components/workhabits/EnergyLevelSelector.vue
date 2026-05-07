<template>
  <div class="energy-level-selector">
    <div 
      v-for="level in energyLevels" 
      :key="level.value"
      :class="['energy-level-item', { selected: modelValue === level.value }]"
      @click="$emit('update:modelValue', level.value)"
    >
      <div class="energy-icon" :class="level.value">
        <i class="material-icons-round">{{ level.icon }}</i>
      </div>
      <div class="energy-label">{{ level.label }}</div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: String,
    default: 'medium'
  }
});

defineEmits(['update:modelValue']);

const energyLevels = [
  { value: 'high', label: '高效', icon: 'bolt' },
  { value: 'medium', label: '平均', icon: 'waves' },
  { value: 'low', label: '低效', icon: 'nights_stay' }
];
</script>

<style scoped>
.energy-level-selector {
  display: flex;
  gap: 10px;
  margin-top: 4px;
}

.energy-level-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px;
  border-radius: 8px;
  background-color: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.2s ease;
  width: 70px;
}

.energy-level-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.08);
}

.energy-level-item.selected {
  background-color: rgba(88, 76, 228, 0.08);
  border-color: rgba(88, 76, 228, 0.3);
}

.energy-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  color: white;
}

.energy-icon.high {
  background-color: #F57C00;
}

.energy-icon.medium {
  background-color: #4CAF50;
}

.energy-icon.low {
  background-color: #5C6BC0;
}

.energy-label {
  font-size: 12px;
  color: var(--text-color);
  font-weight: 500;
}

:deep(.dark-mode) .energy-level-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

:deep(.dark-mode) .energy-level-item.selected {
  background-color: rgba(88, 76, 228, 0.15);
  border-color: rgba(88, 76, 228, 0.5);
}
</style> 