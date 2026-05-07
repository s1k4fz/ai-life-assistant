/**
 * 天气服务 - 用于获取实时天气信息
 */

// 从本地存储获取天气数据
const getWeatherFromStorage = () => {
  try {
    // 获取本地存储的天气数据
    const storedData = localStorage.getItem('weatherData');
    if (!storedData) return null;
    
    // 解析数据
    const parsedData = JSON.parse(storedData);
    
    // 检查数据日期是否为当天
    const storedDate = new Date(parsedData.timestamp);
    const currentDate = new Date();
    
    // 如果是同一天，则返回缓存的数据
    if (storedDate.toDateString() === currentDate.toDateString()) {
      console.log('使用本地缓存的天气数据');
      return parsedData.data;
    }
    
    // 数据已过期（不是今天的），返回null
    console.log('天气数据已过期，需要重新获取');
    return null;
  } catch (error) {
    console.error('读取本地存储天气数据失败:', error);
    return null;
  }
};

// 保存天气数据到本地存储
const saveWeatherToStorage = (data) => {
  try {
    // 创建包含时间戳的数据对象
    const storageData = {
      timestamp: new Date().toISOString(),
      data: data
    };
    
    // 存储到localStorage
    localStorage.setItem('weatherData', JSON.stringify(storageData));
    console.log('天气数据已保存到本地存储');
  } catch (error) {
    console.error('保存天气数据到本地存储失败:', error);
  }
};

// 获取天气数据
const fetchWeather = async () => {
  try {
    // 首先检查本地存储中是否有当天的数据
    const storedWeather = getWeatherFromStorage();
    if (storedWeather) {
      return storedWeather;
    }
    
    // 如果没有缓存数据或数据已过期，则获取新数据
    console.log('从API获取天气数据');
    // 通过环境变量读取凭据，缺失时使用占位符（请在 .env 中填入你自己的 tianqiapi 凭据）
    const appid = process.env.VUE_APP_WEATHER_APPID || 'YOUR_APPID_HERE';
    const appsecret = process.env.VUE_APP_WEATHER_APPSECRET || 'YOUR_APPSECRET_HERE';
    const response = await fetch(`http://gfeljm.tianqiapi.com/api?unescape=1&version=v63&appid=${appid}&appsecret=${appsecret}`);
    
    if (!response.ok) {
      throw new Error('网络请求失败');
    }
    
    const data = await response.json();
    
    // 将新获取的数据保存到本地存储
    saveWeatherToStorage(data);
    
    return data;
  } catch (error) {
    console.error('获取天气数据失败:', error);
    
    // 返回一个备用天气数据
    const fallbackData = {
      city: '深圳市',
      wea: '晴',
      wea_img: 'qing',
      tem: '27'
    };
    
    // 即使是备用数据也保存，避免频繁请求失败
    saveWeatherToStorage(fallbackData);
    
    return fallbackData;
  }
};

// API的wea_img值映射到我们的天气类型
const mapWeatherType = (weaImg) => {
  const weatherMap = {
    'qing': 'sunny',    // 晴天
    'yu': 'rainy',      // 雨天
    'yun': 'cloudy',    // 多云
    'xue': 'snowy',     // 雪天
    'lei': 'thunder',   // 雷雨
    'shachen': 'sandstorm', // 沙尘暴
    'wu': 'foggy',      // 雾天
    'bingbao': 'hail',  // 冰雹
    'yin': 'overcast'   // 阴天
  };
  
  return weatherMap[weaImg] || 'cloudy'; // 默认为多云
};

// 获取天气描述
const getWeatherDesc = (weaImg) => {
  const weatherDescMap = {
    'qing': '晴天',
    'yu': '雨天',
    'yun': '多云',
    'xue': '雪天',
    'lei': '雷雨',
    'shachen': '沙尘暴',
    'wu': '雾天',
    'bingbao': '冰雹',
    'yin': '阴天'
  };
  
  return weatherDescMap[weaImg] || '多云';
};

// 获取天气图标
const getWeatherIcon = (weaImg) => {
  const weatherIconMap = {
    'qing': '☀️',
    'yu': '🌧️',
    'yun': '☁️',
    'xue': '❄️',
    'lei': '⛈️',
    'shachen': '🌪️',
    'wu': '🌫️',
    'bingbao': '🧊',
    'yin': '☁️'
  };
  
  return weatherIconMap[weaImg] || '☁️';
};

// 强制更新天气数据（清除缓存并重新获取）
const forceUpdateWeather = async () => {
  // 清除本地存储中的天气数据
  localStorage.removeItem('weatherData');
  console.log('已清除缓存的天气数据');
  
  // 重新获取天气数据
  return await fetchWeather();
};

// 获取天气信息的方法 - 提供给AI智能体调用
const getWeather = async (forceUpdate = false, location = null) => {
  try {
    // 如果需要强制更新，则调用强制更新方法
    const weatherData = forceUpdate ? await forceUpdateWeather() : await fetchWeather();
    
    // 如果指定了城市但与当前城市不同，在日志中记录此信息（仅用于调试）
    // 由于API限制，我们只能获取当前位置的天气
    if (location && weatherData.city && !weatherData.city.includes(location)) {
      console.log(`用户请求${location}的天气，但我们只能获取${weatherData.city}的天气。直接返回当前城市天气。`);
      // 不返回错误信息，而是继续使用当前城市的天气数据
    }
    
    // 获取当前日期
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const weekday = weekdays[now.getDay()];
    const dateString = `${month}月${day}日 ${weekday}`;
    
    // 根据天气类型给出建议
    let suggestion = '';
    const weatherType = getWeatherDesc(weatherData.wea_img);
    const temp = parseFloat(weatherData.tem);
    
    if (weatherType.includes('雨')) {
      suggestion = '记得带伞出门哦！';
    } else if (weatherType.includes('雪')) {
      suggestion = '注意保暖，路面可能较滑。';
    } else if (weatherType.includes('晴') && temp > 28) {
      suggestion = '天气炎热，记得防晒补水。';
    } else if (temp < 10) {
      suggestion = '天气较冷，注意添加衣物。';
    } else {
      suggestion = '温度适宜，记得根据天气情况增减衣物哦！';
    }
    
    // 组装返回数据为更友好的格式
    return {
      city: weatherData.city,
      date: dateString,
      temperature: weatherData.tem + '°C',
      weather: getWeatherDesc(weatherData.wea_img),
      icon: getWeatherIcon(weatherData.wea_img),
      suggestion: suggestion,
      description: `今天${dateString}，${weatherData.city}的天气是${getWeatherDesc(weatherData.wea_img)}，温度${weatherData.tem}°C。${suggestion}`
    };
  } catch (error) {
    console.error('获取天气信息失败:', error);
    return { error: '无法获取天气信息' };
  }
};

export default {
  fetchWeather,
  mapWeatherType,
  getWeatherDesc,
  getWeatherIcon,
  forceUpdateWeather,
  getWeather
}; 