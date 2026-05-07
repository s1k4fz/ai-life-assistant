/**
 * 简易Electron-Store适配器
 * 提供基本的数据存储和获取功能
 * 在渲染进程中使用localStorage作为后备存储方案
 */

// 创建一个简单的存储适配器
const ElectronStore = {
  /**
   * 获取存储的数据
   * @param {string} key - 存储键名
   * @param {any} defaultValue - 默认值（如果键不存在）
   * @returns {any} 存储的值或默认值
   */
  get(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(key);
      if (value === null) {
        return defaultValue;
      }
      return JSON.parse(value);
    } catch (error) {
      console.error(`Error getting data for key "${key}":`, error);
      return defaultValue;
    }
  },

  /**
   * 设置存储数据
   * @param {string} key - 存储键名
   * @param {any} value - 要存储的值
   */
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting data for key "${key}":`, error);
    }
  },

  /**
   * 删除存储数据
   * @param {string} key - 要删除的键名
   */
  delete(key) {
    try {
      localStorage.setItem(key, null);
    } catch (error) {
      console.error(`Error deleting data for key "${key}":`, error);
    }
  },

  /**
   * 检查键是否存在
   * @param {string} key - 要检查的键名
   * @returns {boolean} 键是否存在
   */
  has(key) {
    return localStorage.getItem(key) !== null;
  },

  /**
   * 清除所有存储数据
   */
  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  }
};

/**
 * 同步所有页面上的用户头像
 * 更新页面上所有使用默认头像的img元素
 * @param {string} avatarSrc - 新的头像图片源
 */
function syncUserAvatar(avatarSrc) {
  if (!avatarSrc) return;
  
  // 立即更新全局CSS变量
  document.documentElement.style.setProperty('--user-avatar-url', `url('${avatarSrc}')`);
  
  // 查找所有侧边栏中的用户头像元素
  const avatarElements = document.querySelectorAll('img[data-is-user-avatar="true"]');
  
  // 更新所有找到的头像元素
  avatarElements.forEach(img => {
    img.src = avatarSrc;
  });
}

// 导出单例
export { ElectronStore, syncUserAvatar }; 