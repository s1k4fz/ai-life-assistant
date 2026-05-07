import { onMounted, onBeforeMount } from 'vue';
import { ElectronStore, syncUserAvatar } from '@/services/ElectronStore';

/**
 * 用户头像管理的组合式函数
 * 用于在页面加载时自动同步用户头像
 */
export function useUserAvatar() {
  
  /**
   * 初始化用户头像
   * 在组件挂载时自动从存储中加载并同步头像
   */
  const initUserAvatar = () => {
    // 在组件挂载前预先加载头像
    onBeforeMount(() => {
      const savedAvatar = ElectronStore.get('userAvatar');
      if (savedAvatar) {
        // 设置一个全局CSS变量以便立即应用到所有头像
        document.documentElement.style.setProperty('--user-avatar-url', `url('${savedAvatar}')`);
      }
    });
    
    onMounted(() => {
      // 从本地存储获取头像
      const savedAvatar = ElectronStore.get('userAvatar');
      
      // 如果存在头像，则同步到所有头像元素
      if (savedAvatar) {
        // 立即同步
        syncUserAvatar(savedAvatar);
      }
    });
  };
  
  return {
    initUserAvatar
  };
} 