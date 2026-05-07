/**
 * 时间服务 - 提供全局统一的时间管理
 * 所有与时间相关的功能都应该使用这个服务来获取时间，确保全局时间一致性
 */

// 全局时间对象，包含当前时间的各种格式
const currentTimeData = {
  // 原始Date对象
  dateObj: new Date(),
  
  // 基本时间组件
  year: 0,
  month: 0, // 0-11
  date: 0,
  day: 0, // 0-6 (星期日-星期六)
  hours: 0,
  minutes: 0,
  seconds: 0,
  
  // 格式化字符串
  timeString: '00:00', // HH:MM
  dateString: '', // YYYY-MM-DD
  fullDateString: '', // YYYY年MM月DD日 星期X
  
  // 上次更新的时间戳
  lastUpdate: 0
};

// 各种语言的星期表示
const weekdayNames = {
  zh: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
  zhShort: ['日', '一', '二', '三', '四', '五', '六'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  enShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};

// 更新时间数据
const updateTimeData = () => {
  const now = new Date();
  currentTimeData.dateObj = now;
  
  // 更新基本时间组件
  currentTimeData.year = now.getFullYear();
  currentTimeData.month = now.getMonth();
  currentTimeData.date = now.getDate();
  currentTimeData.day = now.getDay();
  currentTimeData.hours = now.getHours();
  currentTimeData.minutes = now.getMinutes();
  currentTimeData.seconds = now.getSeconds();
  
  // 更新格式化字符串
  const formattedHours = currentTimeData.hours.toString().padStart(2, '0');
  const formattedMinutes = currentTimeData.minutes.toString().padStart(2, '0');
  const formattedMonth = (currentTimeData.month + 1).toString().padStart(2, '0');
  const formattedDate = currentTimeData.date.toString().padStart(2, '0');
  
  currentTimeData.timeString = `${formattedHours}:${formattedMinutes}`;
  currentTimeData.dateString = `${currentTimeData.year}-${formattedMonth}-${formattedDate}`;
  currentTimeData.fullDateString = `${currentTimeData.year}年${formattedMonth}月${formattedDate}日 ${weekdayNames.zh[currentTimeData.day]}`;
  
  // 更新时间戳
  currentTimeData.lastUpdate = now.getTime();
  
  return currentTimeData;
};

// 初始更新
updateTimeData();

// 启动定时更新 (每秒更新一次)
setInterval(updateTimeData, 1000);

// 注册日期变更检测回调函数
let dateChangeCallbacks = [];

// 添加日期变更监听器
const onDateChange = (callback) => {
  if (typeof callback === 'function' && !dateChangeCallbacks.includes(callback)) {
    dateChangeCallbacks.push(callback);
    return true;
  }
  return false;
};

// 移除日期变更监听器
const offDateChange = (callback) => {
  const index = dateChangeCallbacks.indexOf(callback);
  if (index !== -1) {
    dateChangeCallbacks.splice(index, 1);
    return true;
  }
  return false;
};

// 上一个小时值，用于检测日期变更
let previousHour = currentTimeData.hours;

// 检测日期变更
setInterval(() => {
  const currentHour = currentTimeData.hours;
  
  // 检测从23点到0点的变化，表示日期已变更
  if (previousHour === 23 && currentHour === 0) {
    console.log('时间服务检测到日期变更');
    // 触发所有注册的回调
    dateChangeCallbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('日期变更回调执行出错:', error);
      }
    });
  }
  
  previousHour = currentHour;
}, 10000); // 每10秒检查一次，足够检测日期变更

// 使用自定义格式获取当前时间字符串
const getFormattedTime = (format = 'HH:MM') => {
  const { hours, minutes, seconds, year, month, date, day } = currentTimeData;
  
  const tokens = {
    'YYYY': year.toString(),
    'MM': (month + 1).toString().padStart(2, '0'),
    'DD': date.toString().padStart(2, '0'),
    'HH': hours.toString().padStart(2, '0'),
    'mm': minutes.toString().padStart(2, '0'),
    'ss': seconds.toString().padStart(2, '0'),
    'M': (month + 1).toString(),
    'D': date.toString(),
    'H': hours.toString(),
    'm': minutes.toString(),
    's': seconds.toString(),
    'WD': weekdayNames.zh[day],
    'wd': weekdayNames.zhShort[day]
  };
  
  let result = format;
  for (const [token, value] of Object.entries(tokens)) {
    result = result.replace(token, value);
  }
  
  return result;
};

// 格式化日期为 YYYY-MM-DD 格式
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// 导出时间服务API
export default {
  // 获取当前时间数据
  getCurrentTime: () => currentTimeData,
  
  // 获取格式化的时间
  getFormattedTime,
  
  // 日期变更监听
  onDateChange,
  offDateChange,
  
  // 获取特定格式的时间
  getTimeString: () => currentTimeData.timeString,
  getDateString: () => currentTimeData.dateString,
  getFullDateString: () => currentTimeData.fullDateString,
  
  // 获取原始Date对象
  getDateObject: () => new Date(currentTimeData.dateObj),
  
  // 可能需要的工具方法
  isToday: (dateString) => {
    return dateString === currentTimeData.dateString;
  },
  
  // 获取星期几名称
  getWeekdayName: (day, locale = 'zh', short = false) => {
    const key = short ? `${locale}Short` : locale;
    return weekdayNames[key] ? weekdayNames[key][day] : weekdayNames.zh[day];
  },
  
  formatDate
}; 