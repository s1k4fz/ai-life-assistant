import { createRouter, createWebHashHistory } from 'vue-router';

// 路由懒加载
const Login = () => import('../views/Login.vue');
const Dashboard = () => import('../views/Dashboard.vue');
const Schedule = () => import('../views/Schedule.vue');
const Notes = () => import('../views/Notes.vue');
const Contacts = () => import('../views/Contacts.vue');
const Bookshelf = () => import('../views/BookshelfView.vue');
const SelfProfile = () => import('../views/SelfProfile.vue');
const AiChat = () => import('../views/AiChat.vue');
const Insights = () => import('../views/Insights.vue');
const Settings = () => import('../views/Settings.vue');

// 路由配置
const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/schedule',
    name: 'Schedule',
    component: Schedule,
    meta: { requiresAuth: true }
  },
  {
    path: '/notes',
    name: 'Notes',
    component: Notes,
    meta: { requiresAuth: true }
  },
  {
    path: '/contacts',
    name: 'Contacts',
    component: Contacts,
    meta: { requiresAuth: true }
  },
  {
    path: '/bookshelf',
    name: 'Bookshelf',
    component: Bookshelf,
    meta: { requiresAuth: true }
  },
  {
    path: '/self-profile',
    name: 'SelfProfile',
    component: SelfProfile,
    meta: { requiresAuth: true }
  },
  {
    path: '/ai-chat',
    name: 'AiChat',
    component: AiChat,
    meta: { 
      requiresAuth: true,
      keepAlive: true  // 添加keepAlive标志，启用组件缓存
    }
  },
  {
    path: '/insights',
    name: 'Insights',
    component: Insights,
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: { requiresAuth: true }
  },
  // 404页面
  {
    path: '/:catchAll(.*)',
    redirect: '/dashboard'
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

// 全局导航守卫
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login');
  } else {
    next();
  }
});

export default router; 