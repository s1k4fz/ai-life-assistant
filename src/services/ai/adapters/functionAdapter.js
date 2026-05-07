/**
 * AI智能体函数执行适配器
 * 接收AI智能体的函数调用请求，执行相应的服务功能
 */

import HabitService from '@/services/HabitService';
import NoteService from '@/services/noteService';
import TaskService from '@/services/taskService';
import TimeService from '@/services/timeService';
import WeatherService from '@/services/weatherService';
import { getWorkHabits } from '@/services/workHabitsService';

/**
 * 执行函数调用
 * @param {string} functionName - 要调用的函数名称
 * @param {object} parameters - 函数参数
 * @returns {Promise<any>} - 函数执行结果
 */
export async function executeFunction(functionName, parameters = {}) {
  console.log(`执行函数: ${functionName}，参数:`, parameters);

  try {
    // 习惯相关函数
    if (functionName === 'get_all_habits') {
      // HabitService.getAllHabits已是异步方法，直接返回Promise结果
      const habits = await HabitService.getAllHabits();
      console.log('获取习惯列表成功:', habits?.length || 0);
      return habits;
    }
    
    if (functionName === 'add_habit') {
      return await HabitService.addHabit(parameters);
    }
    
    if (functionName === 'complete_habit') {
      // 确保ID为数字类型
      const habitId = parseInt(parameters.id, 10);
      if (isNaN(habitId)) {
        console.error('无效的习惯ID:', parameters.id);
        return { error: `无效的习惯ID: ${parameters.id}` };
      }
      
      console.log('标记习惯完成:', habitId);
      const result = await HabitService.completeHabit(habitId);
      
      if (!result) {
        return { error: '标记习惯完成失败，习惯可能不存在或已经完成' };
      }
      
      console.log('习惯标记完成成功:', result.name);
      return result;
    }
    
    // 笔记相关函数
    if (functionName === 'get_recent_notes') {
      const limit = parameters.limit || 5;
      const notes = await NoteService.getRecentNotes(limit);
      console.log('获取笔记列表成功:', notes?.length || 0);
      return notes.length > 0 
        ? notes
        : { message: '当前没有笔记记录', notes: [] };
    }
    
    if (functionName === 'get_note_by_title') {
      const title = parameters.title;
      if (!title) {
        console.error('获取笔记时未提供标题');
        return { error: '未提供笔记标题' };
      }
      
      console.log(`尝试获取标题为"${title}"的笔记`);
      
      try {
        const note = await NoteService.getNoteByTitle(title);
        console.log('根据标题获取笔记结果:', note ? `成功,ID:${note.id},内容长度:${note.content?.length || 0}` : '未找到');
        
        if (note) {
          // 为确保笔记能正确传递，创建一个干净的副本
          const cleanNote = {
            id: note.id,
            title: note.title,
            content: note.content || '',
            tags: Array.isArray(note.tags) ? [...note.tags] : [],
            createdAt: note.createdAt,
            updatedAt: note.updatedAt
          };
          
          console.log(`成功获取笔记"${title}",内容长度:${cleanNote.content.length}`);
          return cleanNote;
        } else {
          console.warn(`未找到标题为"${title}"的笔记`);
          return { message: `未找到标题为"${title}"的笔记`, note: null };
        }
      } catch (error) {
        console.error(`获取笔记"${title}"失败:`, error);
        return { error: `获取笔记失败: ${error.message || '未知错误'}`, note: null };
      }
    }
    
    if (functionName === 'add_note') {
      return await NoteService.addNote(parameters);
    }
    
    if (functionName === 'search_notes') {
      return await NoteService.searchNotes(parameters.query);
    }
    
    // 任务相关函数
    if (functionName === 'get_today_tasks') {
      return await TaskService.getTodayTasks();
    }
    
    if (functionName === 'add_task') {
      return await TaskService.addTask(parameters);
    }
    
    if (functionName === 'toggle_task_completion') {
      return await TaskService.toggleTaskCompletion(parameters.id);
    }
    
    // 工具函数
    if (functionName === 'get_current_time') {
      return TimeService.getCurrentTime(parameters.format);
    }
    
    if (functionName === 'get_weather') {
      // 即使没有location参数也能正常工作，保留forceUpdate参数
      const forceUpdate = parameters.forceUpdate === true;
      // 如果提供了location参数则传递，否则传null让weatherService使用默认城市
      return await WeatherService.getWeather(forceUpdate, parameters.location || null);
    }
    
    // 新增：获取用户工作习惯
    if (functionName === 'get_user_work_habits') {
      const habits = await getWorkHabits();
      console.log('获取用户工作习惯成功:', habits);
      return habits || { message: '未能获取到用户工作习惯数据。' };
    }
    
    // 如果找不到匹配的函数
    throw new Error(`未找到函数: ${functionName}`);
  } catch (error) {
    console.error(`执行函数 ${functionName} 失败:`, error);
    return { error: `执行函数失败: ${error.message || '未知错误'}` };
  }
} 