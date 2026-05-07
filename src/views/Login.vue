<template>
  <div class="login-page">
    <div class="content-wrapper">
      <!-- 品牌展示区 -->
      <div class="branding">
        <div class="branding-content">
          <div class="assistant-label fade-in">AI assistant</div>
          <h1 class="headline fade-in" style="animation-delay: 0.2s;">个性化智能<br>日程助理</h1>
          <p class="subheadline fade-in" style="animation-delay: 0.3s;">通过人工智能分析，为您打造专属日程规划，提升每一天的效率与品质。</p>
          
          <div class="feature-list">
            <div class="feature fade-in" style="animation-delay: 0.4s;">
              <div class="feature-check">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.2L4.8 12L3.4 13.4L9 19L21 7L19.6 5.6L9 16.2Z" fill="#4c8bf5"/>
                </svg>
              </div>
              <div class="feature-text">智能分析您的工作与学习习惯</div>
            </div>
            <div class="feature fade-in" style="animation-delay: 0.5s;">
              <div class="feature-check">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.2L4.8 12L3.4 13.4L9 19L21 7L19.6 5.6L9 16.2Z" fill="#4c8bf5"/>
                </svg>
              </div>
              <div class="feature-text">个性化时间管理建议</div>
            </div>
            <div class="feature fade-in" style="animation-delay: 0.6s;">
              <div class="feature-check">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 16.2L4.8 12L3.4 13.4L9 19L21 7L19.6 5.6L9 16.2Z" fill="#4c8bf5"/>
                </svg>
              </div>
              <div class="feature-text">全方位记录生活与工作</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 登录区域 -->
      <div class="login-area">
        <div class="login-panel">
          <div class="login-header slide-up">
            <h2 class="login-title">欢迎回来</h2>
          </div>

          <form class="login-form" @submit.prevent="handleLogin">
            <div class="form-group slide-up" style="animation-delay: 0.2s;">
              <label class="form-label" for="username">用户名</label>
              <input type="text" id="username" class="form-control" v-model="username" placeholder="请输入您的用户名/邮箱" required>
            </div>

            <div class="form-group slide-up" style="animation-delay: 0.3s;">
              <label class="form-label" for="password">密码</label>
              <input type="password" id="password" class="form-control" v-model="password" placeholder="请输入您的密码" required>
            </div>

            <div class="form-options slide-up" style="animation-delay: 0.4s;">
              <div class="checkbox-wrapper">
                <input type="checkbox" id="remember" v-model="rememberMe">
                <label for="remember">记住我</label>
              </div>
              <a href="#" class="forgot-password" @click.prevent="forgotPassword">忘记密码？</a>
            </div>

            <button type="submit" class="btn-login slide-up" style="animation-delay: 0.5s;" :disabled="isLoading">
              {{ isLoading ? '登录中...' : '登录' }}
            </button>
            
            <div class="divider slide-up" style="animation-delay: 0.6s;">或</div>
            
            <div class="signup-prompt slide-up" style="animation-delay: 0.7s;">
              还没有账号？<a href="#" class="signup-link" @click.prevent="toggleRegister">立即注册</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import { setLoginWindowSize, setMainAppWindowSize } from '@/utils/windowManager';

export default {
  name: 'LoginView',
  setup() {
    const store = useStore();
    const router = useRouter();
    
    const username = ref('');
    const password = ref('');
    const rememberMe = ref(false);
    const loginError = ref('');
    const isLoading = ref(false);
    
    // 登录成功后的动画完成标志
    const loginSuccess = ref(false);
    const showLogo = ref(true);
    
    // 计算属性：是否允许登录按钮点击
    const canLogin = computed(() => {
      return username.value.trim() !== '' && password.value.trim() !== '';
    });
    
    // 登录处理函数
    const handleLogin = async () => {
      if (!canLogin.value) return;
      
      isLoading.value = true;
      
      try {
        // 模拟API登录请求
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // 保存登录状态
        const userData = {
          username: username.value,
          password: password.value
        };
        
        // 调用store的login action
        await store.dispatch('login', userData);
        
        // 登录成功
        loginSuccess.value = true;
        
        // 动画结束后路由跳转
        setTimeout(() => {
          // 使用窗口管理器设置主应用窗口大小
          setMainAppWindowSize();
          
          // 等待一点时间，确保窗口大小调整完成
          setTimeout(() => {
            router.push('/dashboard');
          }, 200);
        }, 1000);
      } catch (error) {
        console.error('登录失败:', error);
        loginError.value = '登录失败，请检查用户名和密码';
      } finally {
        // 重置加载状态
        isLoading.value = false;
      }
    };
    
    onMounted(() => {
      // 确保登录页面总是使用小窗口
      setLoginWindowSize();
    });
    
    const toggleRegister = () => {
      // 在实际应用中可以跳转到注册页面
      alert('注册功能尚未实现');
    };
    
    const forgotPassword = () => {
      // 在实际应用中可以跳转到找回密码页面
      alert('密码找回功能尚未实现');
    };
    
    return {
      username,
      password,
      rememberMe,
      loginError,
      isLoading,
      loginSuccess,
      showLogo,
      canLogin,
      handleLogin,
      toggleRegister,
      forgotPassword
    };
  }
};
</script>

<style scoped>
.login-page {
  width: 100%;
  height: 100vh;
  position: relative;
  background-color: transparent;
  -webkit-app-region: drag; /* 使整个窗口可拖动 */
  transition: opacity 0.3s ease-in-out;
  border-radius: 12px; /* 将圆角调小，从24px改为12px */
  overflow: hidden; /* 防止内容溢出圆角 */
}

.content-wrapper {
  display: flex;
  width: 100%;
  height: 100%;
  position: relative;
}

.branding {
  width: 100%;
  height: 100%;
  padding: 0;
  display: flex;
  background: linear-gradient(135deg, #f0f7ff, #e6f0ff); /* 稍微调整渐变背景 */
  color: #333;
  -webkit-app-region: drag; /* 区域可拖动 */
  position: relative;
}

.branding-content {
  padding: 40px;
  width: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.assistant-label {
  color: #4c8bf5;
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 20px;
}

.headline {
  font-size: 34px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 16px;
  color: #333;
}

.subheadline {
  font-size: 15px;
  line-height: 1.6;
  color: #666;
  margin-bottom: 30px;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.feature {
  display: flex;
  align-items: center;
}

.feature-check {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e6f0ff;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
  flex-shrink: 0;
}

.feature-text {
  font-size: 14px;
  color: #555;
}

.login-area {
  position: absolute;
  top: 0;
  right: 0;
  width: 350px;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  -webkit-app-region: no-drag; /* 表单区域不可拖动，便于输入 */
}

.login-panel {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(15px);
  -webkit-backdrop-filter: blur(15px);
  border-radius: 15px 0 0 15px; /* 只保留左侧圆角 */
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.08);
  padding: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-header {
  margin-bottom: 30px;
  padding: 0 40px;
}

.login-title {
  font-size: 26px;
  font-weight: 600;
  color: #333;
  margin-bottom: 8px;
}

.login-form {
  padding: 0 40px;
}

.form-group {
  margin-bottom: 18px;
  position: relative;
}

.form-label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
  color: #666;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s ease;
  background: white;
  color: #000 !important; /* 强制设置文字为黑色 */
}

.form-control:focus {
  outline: none;
  border-color: #4c8bf5;
  box-shadow: 0 0 0 3px rgba(76, 139, 245, 0.1);
  color: #000 !important; /* 确保聚焦时文字也为黑色 */
}

.form-control::placeholder {
  color: #bbb;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.checkbox-wrapper {
  display: flex;
  align-items: center;
}

.checkbox-wrapper input {
  margin-right: 8px;
  width: 16px;
  height: 16px;
  accent-color: #4c8bf5;
}

.checkbox-wrapper label {
  font-size: 14px;
  color: #666;
}

.forgot-password {
  font-size: 14px;
  color: #4c8bf5;
  text-decoration: none;
  transition: all 0.2s ease;
}

.forgot-password:hover {
  text-decoration: underline;
}

.btn-login {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #4c8bf5;
  color: white;
  width: 100%;
  margin-bottom: 20px;
}

.btn-login:hover {
  background: #3d7ae4;
}

.btn-login:active {
  transform: translateY(1px);
}

.btn-login:disabled {
  background: #a0bbef;
  cursor: not-allowed;
  transform: none;
}

.divider {
  display: flex;
  align-items: center;
  margin: 16px 0;
  color: #ccc;
  font-size: 14px;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #eee;
}

.divider::before {
  margin-right: 10px;
}

.divider::after {
  margin-left: 10px;
}

.signup-prompt {
  text-align: center;
  font-size: 14px;
  color: #666;
}

.signup-link {
  color: #4c8bf5;
  text-decoration: none;
  font-weight: 600;
  margin-left: 5px;
}

.signup-link:hover {
  text-decoration: underline;
}

/* 触发动画的类 */
.fade-in {
  animation: fadeIn 0.8s ease forwards;
  opacity: 0;
}

.slide-up {
  animation: slideUp 0.8s ease forwards;
  opacity: 0;
  transform: translateY(10px);
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 响应式设计 */
@media (max-width: 700px) {
  .branding-content {
    width: 100%;
    padding: 30px;
  }
  
  .login-area {
    width: 100%;
    position: relative;
    background: rgba(255, 255, 255, 0.9);
  }
  
  .login-panel {
    width: 100%;
    max-width: none;
    border-radius: 0;
  }
  
  .content-wrapper {
    flex-direction: column;
  }
}

/* 添加淡出动画效果 */
.fade-out {
  opacity: 0;
}
</style> 