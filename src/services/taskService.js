import { v4 as uuidv4 } from 'uuid';
import timeService from './timeService';

// 获取今天的日期，格式为 YYYY-MM-DD (使用timeService)
const getTodayDate = () => {
  return timeService.getDateString();
};

// 判断任务是否过期
const isTaskExpired = (task) => {
  // 使用dueDate字段判断过期
  if (!task.dueDate) return false;
  
  const todayStr = getTodayDate();
  
  // 直接比较日期字符串，避免时区问题
  return task.dueDate < todayStr;
};

// 读取任务数据
const getTasks = async () => {
  try {
    // 通过electronAPI读取JSON文件
    const tasksData = await window.electronAPI.readJsonFile('src/data/tasks.json');
    return tasksData.tasks || [];
  } catch (error) {
    console.error('读取任务失败:', error);
    return [];
  }
};

// 保存任务数据
const saveTasks = async (tasks) => {
  try {
    // 通过electronAPI写入JSON文件
    await window.electronAPI.writeJsonFile('src/data/tasks.json', { tasks });
    return true;
  } catch (error) {
    console.error('保存任务失败:', error);
    return false;
  }
};

// 获取所有任务（包括今日、过期和未来的任务）
const getAllTasks = async () => {
  return await getTasks();
};

// 获取今日任务 - 修改为返回所有任务，由前端负责过滤
const getTodayTasks = async () => {
  // 返回所有任务，不再按日期过滤
  return await getAllTasks();
};

// 添加新任务
const addTask = async (task) => {
  const tasks = await getTasks();
  // 生成唯一ID
  const newTask = {
    id: uuidv4(),
    ...task,
    date: task.date || getTodayDate(), // 如果没有指定日期，则使用今天的日期(通过getTodayDate使用timeService)
    completed: task.completed || false  // 默认为未完成
  };
  
  tasks.push(newTask);
  await saveTasks(tasks);
  return newTask;
};

// 更新任务
const updateTask = async (taskId, updatedUiData) => {
  const tasks = await getTasks();
  const taskIndex = tasks.findIndex(task => task.id === taskId);

  if (taskIndex === -1) {
    throw new Error('任务不存在');
  }

  const originalTask = tasks[taskIndex]; // State from storage
  // Start with UI data as the base for the new state.
  // Ensure all fields from updatedUiData are preserved, including user's changes to priority, tag, title etc.
  const finalTaskState = { ...originalTask, ...updatedUiData };


  const now = new Date();

  // 1. Handle completedAt based on the transition
  if (finalTaskState.completed) {
    if (!originalTask.completed) { // Just completed
      finalTaskState.completedAt = now.toISOString();
    } else if (originalTask.completedAt) {
      // If it was already completed and UI data doesn't have completedAt (or it's the same), retain original.
      // This line ensures that if updatedUiData (and thus finalTaskState initially)
      // lost completedAt for an already completed task, we restore it from original.
      // However, if updatedUiData *did* provide a completedAt, it's already in finalTaskState.
      if (!finalTaskState.completedAt) {
        finalTaskState.completedAt = originalTask.completedAt;
      }
    }
  } else { // Not completed
    finalTaskState.completedAt = null; // Explicitly clear if not completed
  }

  // 2. Handle modificationHistory
  // Initialize with a copy of the original history or an empty array.
  let newModificationHistory = originalTask.modificationHistory ? [...originalTask.modificationHistory] : [];
  // Check if dueDate or dueTime actually changed compared to originalTask.
  const dueDateChanged = JSON.stringify(originalTask.dueDate) !== JSON.stringify(updatedUiData.dueDate);
  const dueTimeChanged = JSON.stringify(originalTask.dueTime) !== JSON.stringify(updatedUiData.dueTime);

  if ((updatedUiData.dueDate !== undefined && dueDateChanged) || (updatedUiData.dueTime !== undefined && dueTimeChanged)) {
    newModificationHistory.push({
      timestamp: now.toISOString(),
      field: (updatedUiData.dueDate !== undefined && dueDateChanged) ? 'dueDate' : 'dueTime',
      oldValue: (updatedUiData.dueDate !== undefined && dueDateChanged) ? originalTask.dueDate : originalTask.dueTime,
      newValue: (updatedUiData.dueDate !== undefined && dueDateChanged) ? updatedUiData.dueDate : updatedUiData.dueTime,
    });
  }
  finalTaskState.modificationHistory = newModificationHistory;

  // 3. Handle postponeCount
  // Initialize with original count or 0.
  let newPostponeCount = originalTask.postponeCount || 0;
  if (
    updatedUiData.dueDate !== undefined &&
    originalTask.dueDate && // originalTask.dueDate must exist to compare
    new Date(updatedUiData.dueDate) > new Date(originalTask.dueDate)
  ) {
    newPostponeCount += 1;
  }
  finalTaskState.postponeCount = newPostponeCount;

  // Ensure ID is preserved from original task, not potentially overwritten by updatedUiData.
  finalTaskState.id = originalTask.id;

  tasks[taskIndex] = finalTaskState;
  await saveTasks(tasks);
  return tasks[taskIndex];
};

// 删除任务
const deleteTask = async (taskId) => {
  const tasks = await getTasks();
  const filteredTasks = tasks.filter(task => task.id !== taskId);
  
  if (tasks.length === filteredTasks.length) {
    throw new Error('任务不存在');
  }
  
  await saveTasks(filteredTasks);
  return true;
};

// 切换任务完成状态
const toggleTaskCompletion = async (taskId) => {
  const tasks = await getTasks();
  const taskIndex = tasks.findIndex(task => task.id === taskId);
  
  if (taskIndex === -1) {
    throw new Error('任务不存在');
  }
  
  // 切换完成状态
  tasks[taskIndex].completed = !tasks[taskIndex].completed;
  
  await saveTasks(tasks);
  return tasks[taskIndex];
};

export default {
  getTasks,
  getTodayTasks,
  addTask,
  updateTask,
  deleteTask,
  toggleTaskCompletion
}; 