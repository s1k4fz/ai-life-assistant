/**
 * 窗口状态管理的可组合函数
 * 已经迁移到utils/windowManager.js
 * 这个文件仅保留用于兼容性目的
 */
import { handleLogout as doLogout } from '@/utils/windowManager';

/**
 * 窗口状态管理的可组合函数
 * 这是一个兼容性包装器，实际逻辑已经迁移
 */
export function useWindowState() {
  /**
   * 登出时的窗口处理
   * 包装windowManager里的函数
   */
  const handleLogout = async (logoutFn) => {
    await doLogout(logoutFn);
  };
  
  return {
    handleLogout
  };
} 