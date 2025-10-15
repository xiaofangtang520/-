import { RouteRecordRaw } from 'vue-router';

/**
 * 系统公告模块路由配置
 */
const noticesRoutes: RouteRecordRaw[] = [
  {
    path: '/notices',
    name: 'Notices',
    component: () => import('../views/NoticesView.vue'),
    meta: {
      title: '系统公告',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/notices/:id',
    name: 'NoticeDetail',
    component: () => import('../views/NoticeDetailView.vue'),
    meta: {
      title: '公告详情',
      requiresAuth: true,
      layout: 'default'
    }
  }
];

export default noticesRoutes; 