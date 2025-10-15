import { RouteRecordRaw } from 'vue-router';

/**
 * 用户中心模块路由配置
 */
const userRoutes: RouteRecordRaw[] = [
  {
    path: '/user/profile',
    name: 'UserProfile',
    component: () => import('../views/UserProfileView.vue'),
    meta: {
      title: '个人资料',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/user/security',
    name: 'UserSecurity',
    component: () => import('../views/UserSecurityView.vue'),
    meta: {
      title: '账号安全',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/user/settings',
    name: 'UserSettings',
    component: () => import('../views/UserSettingsView.vue'),
    meta: {
      title: '用户设置',
      requiresAuth: true,
      layout: 'default'
    }
  }
];

export default userRoutes; 