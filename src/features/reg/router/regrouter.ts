import { RouteRecordRaw } from 'vue-router';

/**
 * 注册模块路由配置
 */
const registerRoutes: Array<RouteRecordRaw> = [
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/RegisterView.vue'),
    meta: {
      title: '注册',
      requiresAuth: false,
      layout: 'register'
    }
  },
  {
    path: '/register/:inviteCode',
    name: 'RegisterWithCode',
    component: () => import('../views/RegisterView.vue'),
    meta: {
      title: '邀请注册',
      layout: 'register',
      requiresAuth: false
    }
  },
  {
    path: '/register/success',
    name: 'RegisterSuccess',
    component: () => import('../views/RegisterSuccessView.vue'),
    meta: {
      title: '注册成功',
      requiresAuth: false,
      layout: 'auth'
    }
  },
  // 测试路由，方便调试邀请码功能
  {
    path: '/register-test',
    name: 'RegisterTest',
    component: () => import('../views/RegisterTestView.vue'),
    meta: {
      title: '注册测试',
      requiresAuth: false
    }
  }
];

export default registerRoutes; 