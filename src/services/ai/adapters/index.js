/**
 * 适配器工厂
 * 负责创建和管理各种场景的适配器实例
 */

import { ChatAdapter } from './chatAdapter';
import { NoteAdapter } from './noteAdapter';

// 适配器实例缓存
const adapterInstances = {};

/**
 * 获取适配器实例
 * @param {string} scene - 场景名称 ('chat', 'notes', 等)
 * @returns {Object} 适配器实例
 */
export function getAdapter(scene) {
  // 如果实例已存在，直接返回
  if (adapterInstances[scene]) {
    return adapterInstances[scene];
  }
  
  // 根据场景名称创建对应适配器
  let adapter;
  switch (scene) {
    case 'chat':
      adapter = new ChatAdapter();
      break;
    case 'notes':
      adapter = new NoteAdapter();
      break;
    // 其他适配器将在后续实现
    // case 'schedule':
    //   adapter = new ScheduleAdapter();
    //   break;
    // case 'habits':
    //   adapter = new HabitAdapter();
    //   break;
    default:
      // 默认返回聊天适配器
      adapter = new ChatAdapter();
  }
  
  // 缓存适配器实例
  adapterInstances[scene] = adapter;
  
  return adapter;
} 