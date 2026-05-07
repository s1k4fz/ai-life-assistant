<template>
  <div class="card weather-card-container theme-independent">
    <div class="card-title" style="opacity: 0; height: 0; margin: 0; padding: 0; overflow: hidden;">
      <span>天气卡片</span>
      <div class="icon" style="display: none;">
        <i class="material-icons-round" style="font-size: 16px;">cloud</i>
      </div>
    </div>
    <div class="weather-card">
      <div class="card-background" id="card-bg"></div>
      <div class="card-bg-overlay"></div>
      <div class="weather-info">
        <div class="time-section">
          <div class="time">
            <span id="current-time">00:00</span>
          </div>
          <div class="date" id="current-date">--月--日 --</div>
          <div class="location">--</div>
        </div>
        
        <div class="weather-section">
          <div class="weather-details">
            <div class="temperature" id="temperature">--</div>
            <div class="weather-desc" id="weather-desc">--</div>
          </div>
        </div>
        <div class="weather-icon" id="weather-icon">--</div>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, onUnmounted } from 'vue';
import weatherService from '@/services/weatherService';

export default {
  name: 'WeatherCard',
  setup() {
    // 组件加载时初始化天气卡片
    onMounted(() => {
      initWeatherCard();
      // 添加拖拽后恢复悬停效果的事件监听
      document.addEventListener('mouseup', checkDragEnd);
    });
    
    // 组件卸载时清理事件监听
    onUnmounted(() => {
      document.removeEventListener('mouseup', checkDragEnd);
    });
    
    // 检查拖拽结束并恢复悬停效果
    const checkDragEnd = () => {
      // 给浏览器一点时间完成拖拽操作
      setTimeout(() => {
        const weatherCard = document.querySelector('.weather-card-container');
        if (weatherCard) {
          // 确保卡片的hover效果仍然有效
          weatherCard.style.transition = 'all 0.3s ease, transform 0.2s ease';
          
          // 确保正确绑定了hover事件（通过重新应用样式）
          const cardStyle = document.createElement('style');
          cardStyle.textContent = `
            .weather-card-container.theme-independent .card-title:hover {
              opacity: 0.1;
              background-color: rgba(255, 255, 255, 0.2);
            }
            
            .card:hover {
              transform: translateY(-5px);
              box-shadow: 0 10px 20px rgba(88, 76, 228, 0.1);
              z-index: 2;
            }
          `;
          document.head.appendChild(cardStyle);
          
          // 移除后再添加，触发样式重新计算
          setTimeout(() => {
            document.head.removeChild(cardStyle);
          }, 100);
        }
      }, 200);
    };
    
    // 初始化天气卡片
    const initWeatherCard = () => {
      // 更新时间
      updateWeatherTime();
      // 每秒更新一次时间
      setInterval(updateWeatherTime, 1000);
      
      // 立即获取天气数据
      setWeather();
      // 不再设置5分钟定时更新，改为在日期变更时更新
    };
    
    // 更新天气卡片的时间
    const updateWeatherTime = () => {
      const now = new Date();
      
      // 更新时间
      const hours = now.getHours().toString().padStart(2, '0');
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const timeElem = document.getElementById('current-time');
      if (timeElem) {
        timeElem.textContent = `${hours}:${minutes}`;
      }
      
      // 更新日期
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const weekday = weekdays[now.getDay()];
      
      const dateElem = document.getElementById('current-date');
      if (dateElem) {
        dateElem.textContent = `${month}月${day}日 ${weekday}`;
      }
    };
    
    // 获取天气并设置显示
    const setWeather = async () => {
      // 设置初始加载状态背景
      const bgElem = document.getElementById('card-bg');
      if (bgElem) {
        bgElem.className = 'card-background';
        while (bgElem.firstChild) {
          bgElem.removeChild(bgElem.firstChild);
        }
      }
      
      // 获取天气数据
      const weatherData = await weatherService.fetchWeather();
      
      if (!weatherData) {
        // 如果API请求失败，依然显示占位符
        const tempElem = document.getElementById('temperature');
        const descElem = document.getElementById('weather-desc');
        const iconElem = document.getElementById('weather-icon');
        const locationElem = document.querySelector('.location');
        
        if (tempElem) tempElem.textContent = `--`;
        if (descElem) descElem.textContent = '--';
        if (iconElem) iconElem.textContent = '--';
        if (locationElem) locationElem.textContent = '--';
        return;
      }
      
      // 获取城市名称
      const city = weatherData.city || '--';
      
      // 获取天气类型
      const weaImg = weatherData.wea_img;
      const weatherType = weatherService.mapWeatherType(weaImg);
      let weatherDesc = weatherData.wea || weatherService.getWeatherDesc(weaImg);
      // 如果天气描述是"晴"，则显示为"晴天"
      if (weatherDesc === '晴') {
        weatherDesc = '晴天';
      }
      
      // 添加空气质量信息到天气描述
      const airLevel = weatherData.air_level || '';
      if (airLevel) {
        if (airLevel === '优' || airLevel === '良') {
          weatherDesc = `${weatherDesc} | 空气质量${airLevel}`;
        } else {
          weatherDesc = `${weatherDesc} | ${airLevel}`;
        }
      }
      
      const weatherIcon = weatherService.getWeatherIcon(weaImg);
      
      // 获取温度
      const temperature = weatherData.tem || '--';
      
      // 处理温度显示
      let displayTemp = temperature;
      if (temperature !== '--') {
        displayTemp = Math.round(parseFloat(temperature)).toString();
      }
      
      // 更新UI
      const tempElem = document.getElementById('temperature');
      const descElem = document.getElementById('weather-desc');
      const iconElem = document.getElementById('weather-icon');
      const locationElem = document.querySelector('.location');
      
      if (tempElem) tempElem.textContent = `${displayTemp}°C`;
      if (descElem) descElem.textContent = weatherDesc;
      if (iconElem) iconElem.textContent = weatherIcon;
      if (locationElem) locationElem.textContent = city;
      
      // 设置背景
      if (bgElem) {
        bgElem.className = 'card-background ' + weatherType;
        
        // 添加天气动画
        addWeatherAnimation(weatherType, bgElem);
      }
    };
    
    // 根据天气类型添加动画元素
    const addWeatherAnimation = (weatherType, bgElem) => {
      if (weatherType === 'sunny') {
        // 创建太阳
        const sun = document.createElement('div');
        sun.className = 'sun';
        bgElem.appendChild(sun);
        
        // 添加小云朵，增加视觉效果
        for (let i = 0; i < 3; i++) {
          const smallCloud = document.createElement('div');
          smallCloud.className = 'small-cloud';
          smallCloud.style.top = `${10 + i * 60}px`;
          smallCloud.style.width = `${40 + Math.random() * 30}px`;
          smallCloud.style.height = `${20 + Math.random() * 10}px`;
          const duration = 20 + Math.random() * 30;
          smallCloud.style.animationDuration = `${duration}s`;
          smallCloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(smallCloud);
        }
      } else if (weatherType === 'rainy') {
        // 添加雨滴
        for (let i = 0; i < 70; i++) {
          const drop = document.createElement('div');
          drop.className = 'rain-drop';
          drop.style.left = `${Math.random() * 100}%`;
          drop.style.animationDuration = `${Math.random() * 1 + 0.5}s`;
          drop.style.animationDelay = `${Math.random() * 0.5}s`;
          bgElem.appendChild(drop);
        }
        
        // 添加雨滴溅落效果
        for (let i = 0; i < 15; i++) {
          const splash = document.createElement('div');
          splash.className = 'rain-splash';
          splash.style.left = `${Math.random() * 90 + 5}%`;
          splash.style.animationDuration = `${Math.random() * 0.6 + 0.3}s`;
          splash.style.animationDelay = `${Math.random() * 0.5}s`;
          bgElem.appendChild(splash);
        }
      } else if (weatherType === 'cloudy') {
        // 添加更多云朵
        for (let i = 0; i < 5; i++) { // 从3增加到5
          const cloud = document.createElement('div');
          cloud.className = 'cloud';
          cloud.style.top = `${10 + i * 25}px`;
          cloud.style.width = `${50 + Math.random() * 50}px`;
          cloud.style.height = `${30 + Math.random() * 20}px`;
          const duration = 15 + Math.random() * 20;
          cloud.style.animationDuration = `${duration}s`;
          cloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(cloud);
        }
        
        // 添加暗色云朵
        for (let i = 0; i < 3; i++) {
          const darkCloud = document.createElement('div');
          darkCloud.className = 'cloud-dark';
          darkCloud.style.top = `${25 + i * 35}px`;
          darkCloud.style.width = `${60 + Math.random() * 40}px`;
          darkCloud.style.height = `${25 + Math.random() * 15}px`;
          const duration = 25 + Math.random() * 15;
          darkCloud.style.animationDuration = `${duration}s`;
          darkCloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(darkCloud);
        }
        
        // 添加亮色云朵
        for (let i = 0; i < 2; i++) {
          const lightCloud = document.createElement('div');
          lightCloud.className = 'cloud-light';
          lightCloud.style.top = `${40 + i * 40}px`;
          lightCloud.style.width = `${40 + Math.random() * 30}px`;
          lightCloud.style.height = `${20 + Math.random() * 10}px`;
          const duration = 18 + Math.random() * 12;
          lightCloud.style.animationDuration = `${duration}s`;
          lightCloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(lightCloud);
        }
      } else if (weatherType === 'snowy') {
        // 添加更多标准雪花
        for (let i = 0; i < 80; i++) { // 从60增加到80
          const snowflake = document.createElement('div');
          snowflake.className = 'snowflake';
          snowflake.style.left = `${Math.random() * 100}%`;
          // 随机雪花大小
          const size = Math.random() * 5 + 2;
          snowflake.style.width = `${size}px`;
          snowflake.style.height = `${size}px`;
          // 雪花下落速度比雨慢
          snowflake.style.animationDuration = `${Math.random() * 3 + 2}s`;
          snowflake.style.animationDelay = `${Math.random() * 0.5}s`;
          bgElem.appendChild(snowflake);
        }
        
        // 添加小雪花
        for (let i = 0; i < 40; i++) {
          const smallSnowflake = document.createElement('div');
          smallSnowflake.className = 'snowflake-small';
          smallSnowflake.style.left = `${Math.random() * 100}%`;
          smallSnowflake.style.animationDuration = `${Math.random() * 4 + 3}s`;
          smallSnowflake.style.animationDelay = `${Math.random() * 1}s`;
          bgElem.appendChild(smallSnowflake);
        }
        
        // 添加大雪花
        for (let i = 0; i < 15; i++) {
          const largeSnowflake = document.createElement('div');
          largeSnowflake.className = 'snowflake-large';
          largeSnowflake.style.left = `${Math.random() * 100}%`;
          largeSnowflake.style.animationDuration = `${Math.random() * 2.5 + 1.5}s`;
          largeSnowflake.style.animationDelay = `${Math.random() * 0.3}s`;
          bgElem.appendChild(largeSnowflake);
        }
      } else if (weatherType === 'thunder') {
        // 添加雨滴
        for (let i = 0; i < 40; i++) {
          const drop = document.createElement('div');
          drop.className = 'rain-drop';
          drop.style.left = `${Math.random() * 100}%`;
          drop.style.animationDuration = `${Math.random() * 1 + 0.5}s`;
          drop.style.animationDelay = `${Math.random() * 0.5}s`;
          bgElem.appendChild(drop);
        }
        
        // 添加闪电效果
        const lightning = document.createElement('div');
        lightning.className = 'lightning';
        bgElem.appendChild(lightning);
      } else if (weatherType === 'hail') {
        // 添加冰雹
        for (let i = 0; i < 50; i++) { // 从30增加到50个冰雹
          const hailStone = document.createElement('div');
          hailStone.className = 'hail-stone';
          hailStone.style.left = `${Math.random() * 100}%`;
          
          // 冰雹大小多样化
          const size = Math.random() * 6 + 2; // 增加尺寸范围
          hailStone.style.width = `${size}px`;
          hailStone.style.height = `${size}px`;
          
          // 冰雹下落速度多样化
          hailStone.style.animationDuration = `${Math.random() * 0.6 + 0.2}s`;
          hailStone.style.animationDelay = `${Math.random() * 0.4}s`;
          
          bgElem.appendChild(hailStone);
        }
      } else if (weatherType === 'overcast') {
        // 添加多层灰色云层
        for (let i = 0; i < 4; i++) {
          const darkCloud = document.createElement('div');
          darkCloud.className = 'cloud-dark';
          darkCloud.style.top = `${10 + i * 25}px`;
          darkCloud.style.width = `${100 + Math.random() * 80}px`;
          darkCloud.style.height = `${40 + Math.random() * 30}px`;
          const duration = 35 + Math.random() * 40;
          darkCloud.style.animationDuration = `${duration}s`;
          darkCloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(darkCloud);
        }
        
        // 添加一些浅色云层
        for (let i = 0; i < 5; i++) {
          const cloud = document.createElement('div');
          cloud.className = 'cloud';
          cloud.style.top = `${15 + i * 40}px`;
          cloud.style.width = `${80 + Math.random() * 60}px`;
          cloud.style.height = `${25 + Math.random() * 20}px`;
          const duration = 25 + Math.random() * 30;
          cloud.style.animationDuration = `${duration}s`;
          cloud.style.animationDelay = `-${Math.random() * duration}s`;
          bgElem.appendChild(cloud);
        }
      }
    };
    
    return {
      initWeatherCard,
      updateWeatherTime,
      setWeather,
      addWeatherAnimation
    };
  }
}
</script>

<style>
/* 天气卡片 */
.weather-card-container.theme-independent {
  padding: 0;
  overflow: hidden;
  height: 100%;
  /* 强制移除主题适配影响 */
  background: transparent !important;
  color: white !important;
}

/* 隐藏但保留天气卡片的card-title区域用于拖拽 */
.weather-card-container.theme-independent .card-title {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 30px !important;
  margin: 0 !important;
  padding: 5px !important;
  z-index: 10;
  cursor: grab;
  opacity: 0;
  overflow: hidden;
}

.weather-card-container.theme-independent .card-title:hover {
  opacity: 0.1;
  background-color: rgba(255, 255, 255, 0.2);
}

.weather-card-container.theme-independent .card-title:active {
  cursor: grabbing;
}

.weather-card {
  width: 100%;
  height: 100%;
  position: relative;
  color: white !important;
  overflow: hidden;
  text-align: left;
  background-color: transparent !important;
  border-radius: 16px;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
}

/* 确保所有文本内容保持白色 */
.weather-card .weather-info,
.weather-card .time-section,
.weather-card .date,
.weather-card .location,
.weather-card .weather-section,
.weather-card .temperature,
.weather-card .weather-desc,
.weather-card .weather-icon {
  color: white !important;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.card-background {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 0;
  transition: background 0.5s ease;
  /* 确保背景不受主题影响 */
  filter: none !important;
  opacity: 1 !important;
}

.card-bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 1;
}

.weather-info {
  position: relative;
  z-index: 2;
  padding: 20px;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.time-section {
  margin-bottom: 10px;
}

.time {
  font-size: 24px;
  font-weight: 600;
}

.date {
  font-size: 14px;
  font-weight: 500;
}

.location {
  font-size: 16px;
  font-weight: 500;
}

.weather-section {
  margin-top: 10px;
}

.weather-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-direction: column;
  align-items: flex-start;
}

.temperature {
  font-size: 36px;
  font-weight: 700;
}

.weather-desc {
  font-size: 18px;
  font-weight: 500;
  margin-top: 0;
  margin-left: 2px;
  white-space: nowrap; /* 防止文本换行 */
  width: auto; /* 自动宽度 */
  max-width: 150px; /* 最大宽度限制 */
  overflow: visible; /* 确保文本不被裁剪 */
  display: block; /* 块级显示 */
  clear: both; /* 清除浮动 */
}

.weather-icon {
  font-size: 48px;
  margin-left: 10px;
}

/* 晴天背景 */
.card-background.sunny {
  background: linear-gradient(to bottom, #4da0ff, #1e90ff);
  overflow: hidden;
}

.sunny .sun {
  position: absolute;
  top: 15px;
  left: 15px;
  width: 60px;  /* 增大太阳尺寸，从50px到60px */
  height: 60px; /* 增大太阳尺寸，从50px到60px */
  background: #ffeb3b;
  border-radius: 50%;
  box-shadow: 0 0 30px #ffeb3b; /* 增强阳光照射效果 */
  animation: sun-pulse 2s infinite alternate;
}

/* 添加太阳光芒效果 */
.sunny .sun::after {
  content: '';
  position: absolute;
  top: -15px;
  left: -15px;
  width: 90px;
  height: 90px;
  background: transparent;
  border-radius: 50%;
  box-shadow: 0 0 40px 10px rgba(255, 235, 59, 0.4);
  animation: sun-glow 3s infinite alternate;
}

/* 晴天添加一些小云朵 */
.sunny .small-cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 50px;
  opacity: 0.6;
  animation: float-cloud linear infinite;
}

@keyframes float-cloud {
  from { transform: translateX(-50px); }
  to { transform: translateX(280px); }
}

@keyframes sun-pulse {
  from { transform: scale(1); box-shadow: 0 0 20px #ffeb3b; }
  to { transform: scale(1.1); box-shadow: 0 0 40px #ffeb3b; }
}

@keyframes sun-glow {
  from { opacity: 0.4; }
  to { opacity: 0.8; }
}

/* 雨天背景 */
.card-background.rainy {
  background: #2c3e50;
  overflow: hidden;
}

.rainy .rain-drop {
  position: absolute;
  width: 2px;
  height: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 0 0 5px 5px;
  animation: rain-fall linear infinite;
}

/* 添加雨滴溅落效果 */
.rainy .rain-splash {
  position: absolute;
  bottom: 0;
  width: 6px;
  height: 2px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 50%;
  animation: splash-fade 0.6s linear infinite;
  opacity: 0;
}

@keyframes rain-fall {
  from { transform: translateY(0px); opacity: 0.6; }
  to { transform: translateY(250px); opacity: 0; }
}

@keyframes splash-fade {
  0% { transform: scale(0.1); opacity: 0.7; }
  50% { transform: scale(1.0); opacity: 0.5; }
  100% { transform: scale(1.5); opacity: 0; }
}

/* 多云背景 */
.card-background.cloudy {
  background: linear-gradient(to bottom, #5c6bc0, #3949ab);
  overflow: hidden;
}

.cloudy .cloud {
  position: absolute;
  background: white;
  border-radius: 50px;
  opacity: 0.8;
  animation: cloud-drift linear infinite;
}

/* 添加深色云和浅色云，增加层次感 */
.cloudy .cloud-dark {
  position: absolute;
  background: rgba(220, 220, 220, 0.9);
  border-radius: 50px;
  opacity: 0.6;
  animation: cloud-drift-slow linear infinite;
}

.cloudy .cloud-light {
  position: absolute;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 50px;
  opacity: 0.9;
  animation: cloud-drift-fast linear infinite;
}

@keyframes cloud-drift {
  from { transform: translateX(-100px); }
  to { transform: translateX(300px); }
}

@keyframes cloud-drift-slow {
  from { transform: translateX(-100px); }
  to { transform: translateX(300px); }
}

@keyframes cloud-drift-fast {
  from { transform: translateX(-100px); }
  to { transform: translateX(300px); }
}

/* 雪天背景 */
.card-background.snowy {
  background: #2c3e50;
  overflow: hidden;
}

.snowy .snowflake {
  position: absolute;
  width: 6px;
  height: 6px;
  background: white;
  border-radius: 50%;
  opacity: 0.9;
  animation: snow-fall linear infinite;
}

/* 添加大小不同的雪花 */
.snowy .snowflake-small {
  position: absolute;
  width: 3px;
  height: 3px;
  background: white;
  border-radius: 50%;
  opacity: 0.7;
  animation: snow-fall-slow linear infinite;
}

.snowy .snowflake-large {
  position: absolute;
  width: 8px;
  height: 8px;
  background: white;
  border-radius: 50%;
  opacity: 0.9;
  animation: snow-fall-fast linear infinite;
}

/* 雪花飘落动画效果 */
@keyframes snow-fall {
  0% { 
    transform: translateY(0px) translateX(0px); 
    opacity: 0.8; 
  }
  100% { 
    transform: translateY(250px) translateX(20px); 
    opacity: 0.3; 
  }
}

@keyframes snow-fall-slow {
  0% { 
    transform: translateY(0px) translateX(0px); 
    opacity: 0.6; 
  }
  100% { 
    transform: translateY(250px) translateX(30px); 
    opacity: 0.2; 
  }
}

@keyframes snow-fall-fast {
  0% { 
    transform: translateY(0px) translateX(0px); 
    opacity: 0.9; 
  }
  100% { 
    transform: translateY(250px) translateX(10px); 
    opacity: 0.4; 
  }
}

/* 冰雹背景 */
.card-background.hail {
  background: #2c3e50;
  overflow: hidden;
}

.hail .hail-stone {
  position: absolute;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  animation: hail-fall linear infinite;
  box-shadow: 0 0 3px rgba(255, 255, 255, 0.5); /* 添加光晕效果 */
}

@keyframes hail-fall {
  0% { 
    transform: translateY(-10px) rotate(0deg); 
    opacity: 0.9;
  }
  100% { 
    transform: translateY(240px) rotate(360deg); 
    opacity: 0.7;
  }
}

/* 雷雨天背景 */
.card-background.thunder {
  background: #2c3e50;
  overflow: hidden;
}

.thunder .rain-drop {
  position: absolute;
  width: 2px;
  height: 15px;
  background: rgba(255, 255, 255, 0.6);
  border-radius: 0 0 5px 5px;
  animation: rain-fall linear infinite;
}

.thunder .lightning {
  position: absolute;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0);
  animation: lightning 7s infinite;
  opacity: 0;
}

@keyframes lightning {
  0% { opacity: 0; background: rgba(255, 255, 255, 0); }
  48% { opacity: 0; background: rgba(255, 255, 255, 0); }
  49% { opacity: 0.7; background: rgba(255, 255, 255, 0.2); }
  50% { opacity: 0; background: rgba(255, 255, 255, 0); }
  51% { opacity: 0.5; background: rgba(255, 255, 255, 0.1); }
  52% { opacity: 0; background: rgba(255, 255, 255, 0); }
  100% { opacity: 0; background: rgba(255, 255, 255, 0); }
}

/* 沙尘暴背景 */
.card-background.sandstorm {
  background: linear-gradient(to bottom, #d2b48c, #b8860b);
  overflow: hidden;
}

.sandstorm .sand-particle {
  position: absolute;
  background: rgba(222, 184, 135, 0.7);
  border-radius: 2px;
  animation: sand-drift linear infinite;
}

@keyframes sand-drift {
  0% { 
    transform: translate(-10px, 0px); 
    opacity: 0.3;
  }
  50% {
    opacity: 0.7;
  }
  100% { 
    transform: translate(220px, 10px); 
    opacity: 0.3;
  }
}

/* 雾天背景 */
.card-background.foggy {
  background: linear-gradient(to bottom, #b0bec5, #78909c);
  overflow: hidden;
}

.foggy .fog-cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 50px;
  filter: blur(15px);
  animation: fog-move linear infinite;
}

@keyframes fog-move {
  0% { 
    transform: translateX(-50px);
    opacity: 0.3;
  }
  50% {
    opacity: 0.5;
  }
  100% { 
    transform: translateX(250px);
    opacity: 0.3;
  }
}

/* 阴天背景 */
.card-background.overcast {
  background: #2c3e50;
  overflow: hidden;
}

.overcast .cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 50px;
  opacity: 0.8;
  animation: overcast-cloud-drift linear infinite;
}

.overcast .cloud-dark {
  position: absolute;
  background: rgba(66, 66, 66, 0.5);
  border-radius: 50px;
  opacity: 0.7;
  animation: overcast-cloud-drift linear infinite;
}

@keyframes overcast-cloud-drift {
  from { transform: translateX(-100px); }
  to { transform: translateX(300px); }
}

.weather-info {
  padding: 0;
  position: relative;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
  z-index: 2;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.5);
}

.time-section {
  position: absolute;
  top: 15px;
  right: 15px;
  text-align: right;
}

.time {
  font-size: 42px;
  font-weight: bold;
  line-height: 1;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
}

.date {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 8px;
}

.weather-section {
  position: absolute;
  bottom: 15px;
  left: 15px;
}

.weather-icon {
  font-size: 42px;
  position: absolute;
  bottom: 15px;
  right: 15px;
}

.weather-details {
  float: left;
}

.temperature {
  font-size: 32px;
  font-weight: bold;
  line-height: 1.2;
  margin-bottom: 5px;
}

.weather-desc {
  font-size: 18px;
  font-weight: 500;
  margin-top: 0;
  margin-left: 2px;
  white-space: nowrap; /* 防止文本换行 */
  width: auto; /* 自动宽度 */
  max-width: 150px; /* 最大宽度限制 */
  overflow: visible; /* 确保文本不被裁剪 */
  display: block; /* 块级显示 */
  clear: both; /* 清除浮动 */
}

.location {
  font-size: 12px;
  opacity: 0.9;
  background-color: rgba(255, 255, 255, 0.2);
  padding: 2px 6px;
  border-radius: 10px;
  margin-top: 6px;
  display: inline-block;
}

.card-bg-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0) 50%);
  z-index: 1;
}

/* 强制天气卡片卡片永远不显示滚动条 */
.weather-card-container.theme-independent .card-content,
.weather-card-container.theme-independent:hover .card-content {
  overflow-y: hidden !important;
  overflow: hidden !important;
}

/* 天气卡片独立于暗黑模式的设置 */
.dark-mode .weather-card-container.theme-independent {
  background-color: transparent !important;
  color: white !important;
}

.dark-mode .weather-card-container.theme-independent .card-title,
.dark-mode .weather-card-container.theme-independent .card-content {
  color: white !important;
}

.dark-mode .weather-card-container.theme-independent .card-background {
  /* 确保暗黑模式下背景不受影响 */
  opacity: 1 !important;
}

/* 天气卡片的拖拽状态样式 */
.sortable-ghost.weather-card-container {
  opacity: 0.4 !important;
  transform: scale(0.95) !important;
  box-shadow: 0 0 30px rgba(88, 76, 228, 0.25) !important;
  z-index: 10 !important;
  background-color: rgba(0, 0, 0, 0.1) !important;
}

.sortable-chosen.weather-card-container {
  z-index: 10 !important;
  box-shadow: 0 15px 30px rgba(88, 76, 228, 0.2) !important;
}

.sortable-drag.weather-card-container {
  opacity: 0.9 !important;
  transform: scale(1.05) rotate(1deg) !important;
  box-shadow: 0 20px 40px rgba(88, 76, 228, 0.3) !important;
  z-index: 11 !important;
}
</style> 