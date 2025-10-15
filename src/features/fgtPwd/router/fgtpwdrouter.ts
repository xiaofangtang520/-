import { RouteRecordRaw } from 'vue-router';

/**
 * 忘记密码模块路由配置
 */
const forgotPasswordRoutes: RouteRecordRaw[] = [
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('../views/ForgotPasswordView.vue'),
    meta: {
      title: '忘记密码',
      requiresAuth: false,
      layout: 'auth'
    }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('../views/ResetPasswordView.vue'),
    meta: {
      title: '重置密码',
      requiresAuth: false,
      layout: 'auth'
    }
  },
  {
    path: '/reset-password/success',
    name: 'ResetPasswordSuccess',
    component: () => import('../views/ResetPasswordSuccessView.vue'),
    meta: {
      title: '密码重置成功',
      requiresAuth: false,
      layout: 'auth'
    }
  }
];

export default forgotPasswordRoutes; 