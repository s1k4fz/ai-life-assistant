<template>
  <div class="window-controls-container">
    <div class="window-controls">
      <button class="control-btn minimize" @click="minimize" title="最小化">
        <i class="material-icons-round">remove</i>
      </button>
      <button class="control-btn maximize" @click="toggleMaximize" title="最大化">
        <i class="material-icons-round">{{ isMaximized ? 'filter_none' : 'crop_square' }}</i>
      </button>
      <button class="control-btn close" @click="close" title="关闭">
        <i class="material-icons-round">close</i>
      </button>
    </div>
  </div>
</template>

<script>
import { ref, onMounted } from 'vue';

export default {
  name: 'WindowControls',
  setup() {
    const isMaximized = ref(false);
    
    // 在组件挂载时检查窗口状态
    onMounted(() => {
      if (window.electronAPI) {
        window.electronAPI.isMaximized().then((maximized) => {
          isMaximized.value = maximized;
        });
        
        // 监听窗口状态变化
        window.electronAPI.onWindowStateChange((event, maximized) => {
          isMaximized.value = maximized;
        });
      }
    });
    
    // 最小化窗口
    const minimize = () => {
      if (window.electronAPI) {
        window.electronAPI.minimizeWindow();
      }
    };
    
    // 切换最大化状态
    const toggleMaximize = () => {
      if (window.electronAPI) {
        if (isMaximized.value) {
          window.electronAPI.restoreWindow();
        } else {
          window.electronAPI.maximizeWindow();
        }
        isMaximized.value = !isMaximized.value;
      }
    };
    
    // 关闭窗口
    const close = () => {
      if (window.electronAPI) {
        window.electronAPI.closeWindow();
      }
    };
    
    return {
      isMaximized,
      minimize,
      toggleMaximize,
      close
    };
  }
};
</script>

<style scoped>
.window-controls-container {
  position: fixed;
  top: 24px;
  right: 20px;
  z-index: 9999;
}

.window-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 10px;
  background-color: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-radius: 20px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.8);
  transition: all 0.3s ease;
}

.window-controls:hover {
  background-color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.control-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  background-color: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  color: var(--text-secondary);
}

.control-btn:hover {
  transform: scale(1.05);
}

.control-btn:active {
  transform: scale(0.95);
}

.control-btn i {
  font-size: 16px;
  transition: all 0.2s ease;
}

.minimize:hover {
  background-color: rgba(88, 76, 228, 0.1);
  color: var(--primary-color);
}

.maximize:hover {
  background-color: rgba(0, 120, 212, 0.1);
  color: #0078D4;
}

.close:hover {
  background-color: rgba(255, 0, 0, 0.1);
  color: #FF0000;
}

.close:hover i {
  transform: rotate(90deg);
}

/* 添加细腻的波纹效果 */
.control-btn::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: currentColor;
  opacity: 0;
  transform: scale(0);
  transition: transform 0.4s ease, opacity 0.3s ease;
}

.control-btn:active::after {
  transform: scale(1.5);
  opacity: 0.2;
  transition: 0s;
}
</style> 