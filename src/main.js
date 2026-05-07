import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';

// 导入Tailwind CSS
import './assets/tailwind.css';

// 创建Vue应用实例
const app = createApp(App);

// 注册Vuex状态管理和路由
app.use(store)
   .use(router);

// 全局错误处理
app.config.errorHandler = (err, vm, info) => {
  console.error('Vue 错误:', err);
  console.error('错误信息:', info);
};

// 挂载应用
app.mount('#app'); 