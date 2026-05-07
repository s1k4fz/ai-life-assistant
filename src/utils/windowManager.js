/**
 * 全局窗口管理器
 * 用于集中控制窗口大小和状态，避免在页面间切换时丢失窗口状态
 */

// 保存窗口的最后状态
let lastWindowState = {
  isMaximized: false,  // 是否最大化
  width: 707,          // 默认宽度
  height: 500          // 默认高度
};

/**
 * 设置窗口大小（只在登录页面和登出时使用）
 * @param {number} width - 窗口宽度
 * @param {number} height - 窗口高度
 * @param {boolean} force - 是否强制改变大小，忽略最大化状态
 */
export const setWindowSize = (width, height, force = false) => {
  if (!window.electronAPI) return;
  
  // 如果当前是最大化状态且不强制改变，则跳过
  window.electronAPI.isMaximized().then(isMaximized => {
    lastWindowState.isMaximized = isMaximized;
    
    if (isMaximized && !force) {
      // 窗口已经最大化，不改变大小
      return;
    }
    
    // 只有当窗口未最大化，或者强制改变大小时才改变窗口大小
    window.electronAPI.resizeWindow(width, height);
    
    // 更新记录的窗口大小
    lastWindowState.width = width;
    lastWindowState.height = height;
  });
};

/**
 * 初始化窗口状态监听
 * 在App.vue中调用一次即可
 */
export const initWindowStateListener = () => {
  if (!window.electronAPI) return;
  
  // 监听窗口状态变化
  window.electronAPI.onWindowStateChange((event, isMaximized) => {
    lastWindowState.isMaximized = isMaximized;
  });
  
  // 初始化窗口状态
  window.electronAPI.isMaximized().then(isMaximized => {
    lastWindowState.isMaximized = isMaximized;
  });
};

/**
 * 为登录页面设置窗口大小
 */
export const setLoginWindowSize = () => {
  setWindowSize(707, 500, true); // 登录页面始终使用特定尺寸
};

/**
 * 为主应用页面设置窗口大小
 * 当从登录页进入主页面时调用
 */
export const setMainAppWindowSize = () => {
  setWindowSize(952, 600);
};

/**
 * 恢复窗口最大化状态
 * 当从一个页面切换到另一个页面时可能调用
 */
export const restoreWindowState = () => {
  if (!window.electronAPI) return;
  
  // 检查保存的窗口状态，必要时恢复最大化
  window.electronAPI.isMaximized().then(isCurrentlyMaximized => {
    if (lastWindowState.isMaximized && !isCurrentlyMaximized) {
      window.electronAPI.maximizeWindow();
    }
  });
};

/**
 * 处理登出逻辑
 * @param {Function} callback - 登出后的回调函数
 */
export const handleLogout = async (callback) => {
  if (!window.electronAPI) {
    if (callback) await callback();
    return;
  }
  
  try {
    // 检查是否最大化
    const isMaximized = await window.electronAPI.isMaximized();
    
    // 如果当前最大化，先恢复窗口
    if (isMaximized) {
      window.electronAPI.restoreWindow();
    }
    
    // 调整窗口大小到登录页面尺寸
    window.electronAPI.resizeWindow(707, 500);
    
    // 执行登出回调
    if (callback) {
      setTimeout(async () => {
        await callback();
      }, 100);
    }
  } catch (error) {
    console.error('窗口调整或登出失败:', error);
    if (callback) await callback();
  }
};

export default {
  setWindowSize,
  initWindowStateListener,
  setLoginWindowSize,
  setMainAppWindowSize,
  restoreWindowState,
  handleLogout
}; 