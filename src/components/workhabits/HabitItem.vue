<template>
  <div class="habit-item" :class="{ editing: isEditing }">
    <div v-if="!isEditing" class="habit-item-view">
      <div class="item-info">
        <div class="item-name">{{ item.name }}</div>
        <div class="item-detail">{{ getFrequencyText(item.frequency) }}</div>
      </div>
      <div class="item-actions">
        <div class="toggle-switch" @click.stop="toggleEnabled">
          <div class="toggle-track" :class="{ active: item.enabled }">
            <div class="toggle-thumb"></div>
          </div>
        </div>
        <button class="action-btn edit" @click.stop="startEditing">
          <i class="material-icons-round">edit</i>
        </button>
        <button class="action-btn delete" @click.stop="$emit('delete')">
          <i class="material-icons-round">delete</i>
        </button>
      </div>
    </div>
    
    <div v-else class="habit-item-edit">
      <div class="edit-field">
        <input 
          v-model="editedName" 
          type="text" 
          placeholder="习惯名称" 
          @keyup.enter="saveChanges"
        >
      </div>
      <div class="edit-field">
        <select v-model="editedFrequency">
          <option value="hourly">每小时</option>
          <option value="2hours">每2小时</option>
          <option value="30mins">每30分钟</option>
          <option value="3hours">每3小时</option>
          <option value="4hours">每4小时</option>
          <option value="morning">每天早上</option>
          <option value="noon">每天中午</option>
          <option value="afternoon">每天下午</option>
        </select>
      </div>
      <div class="edit-actions">
        <button class="action-btn cancel" @click.stop="cancelEditing">
          <i class="material-icons-round">close</i>
        </button>
        <button class="action-btn save" @click.stop="saveChanges">
          <i class="material-icons-round">check</i>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const props = defineProps({
  item: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['update', 'delete']);

const isEditing = ref(false);
const editedName = ref('');
const editedFrequency = ref('');

// 开始编辑
const startEditing = () => {
  editedName.value = props.item.name;
  editedFrequency.value = props.item.frequency;
  isEditing.value = true;
};

// 取消编辑
const cancelEditing = () => {
  isEditing.value = false;
};

// 保存更改
const saveChanges = () => {
  if (!editedName.value.trim()) {
    return; // 不保存空名称
  }
  
  const updatedItem = {
    ...props.item,
    name: editedName.value.trim(),
    frequency: editedFrequency.value
  };
  
  emit('update', updatedItem);
  isEditing.value = false;
};

// 切换启用状态
const toggleEnabled = () => {
  const updatedItem = {
    ...props.item,
    enabled: !props.item.enabled
  };
  
  emit('update', updatedItem);
};

// 获取频率的友好文本
const getFrequencyText = (frequency) => {
  const frequencyMap = {
    'hourly': '每小时',
    '2hours': '每2小时',
    '30mins': '每30分钟',
    '3hours': '每3小时',
    '4hours': '每4小时',
    'morning': '每天早上',
    'noon': '每天中午',
    'afternoon': '每天下午'
  };
  
  return frequencyMap[frequency] || frequency;
};
</script>

<style scoped>
.habit-item {
  background-color: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  border: 1px solid rgba(230, 230, 230, 0.7);
  padding: 12px;
  margin-bottom: 8px;
  transition: all 0.2s ease;
}

.habit-item:hover {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  transform: translateY(-2px);
}

.habit-item-view {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-info {
  flex: 1;
  min-width: 0;
}

.item-name {
  font-weight: 500;
  font-size: 14px;
  margin-bottom: 2px;
  color: var(--text-color);
}

.item-detail {
  font-size: 12px;
  color: var(--text-secondary);
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background-color: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background-color: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

.action-btn.edit:hover {
  color: #584CE4;
}

.action-btn.delete:hover {
  color: #FF5252;
}

.action-btn i {
  font-size: 18px;
}

/* 切换开关样式 */
.toggle-switch {
  padding: 2px;
  cursor: pointer;
}

.toggle-track {
  position: relative;
  width: 36px;
  height: 20px;
  background-color: rgba(0, 0, 0, 0.15);
  border-radius: 10px;
  transition: all 0.3s ease;
}

.toggle-track.active {
  background-color: #584CE4;
}

.toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  background-color: white;
  border-radius: 50%;
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.toggle-track.active .toggle-thumb {
  transform: translateX(16px);
}

/* 编辑模式样式 */
.habit-item.editing {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(88, 76, 228, 0.3);
}

.habit-item-edit {
  display: flex;
  gap: 10px;
  align-items: center;
}

.edit-field {
  flex: 1;
}

.edit-field input, .edit-field select {
  width: 100%;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.1);
  font-size: 13px;
  background-color: rgba(255, 255, 255, 0.9);
  color: var(--text-color);
  transition: all 0.2s ease;
}

.edit-field input:focus, .edit-field select:focus {
  outline: none;
  border-color: #584CE4;
  box-shadow: 0 0 0 2px rgba(88, 76, 228, 0.2);
}

.edit-actions {
  display: flex;
  gap: 6px;
}

.action-btn.save:hover {
  background-color: rgba(76, 175, 80, 0.2);
  color: #4CAF50;
}

.action-btn.cancel:hover {
  background-color: rgba(255, 82, 82, 0.2);
  color: #FF5252;
}

/* 暗黑模式适配 */
:deep(.dark-mode) .habit-item {
  background-color: rgba(42, 42, 42, 0.9);
  border: 1px solid rgba(60, 60, 60, 0.7);
}

:deep(.dark-mode) .habit-item:hover {
  background-color: rgba(48, 48, 48, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

:deep(.dark-mode) .action-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

:deep(.dark-mode) .edit-field input, 
:deep(.dark-mode) .edit-field select {
  background-color: rgba(30, 30, 30, 0.9);
  border-color: rgba(70, 70, 70, 0.7);
  color: var(--text-color);
}

:deep(.dark-mode) .habit-item.editing {
  background-color: rgba(48, 48, 48, 0.95);
  border-color: rgba(88, 76, 228, 0.5);
}
</style> 