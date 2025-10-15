import { RouteRecordRaw } from 'vue-router';

/**
 * 邀请模块路由配置
 */
const invitationRoutes: RouteRecordRaw[] = [
  {
    path: '/invitation',
    name: 'Invitation',
    component: () => import('../views/InvitationView.vue'),
    meta: {
      title: '邀请好友',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/invitation/records',
    name: 'InvitationRecords',
    component: () => import('../views/InvitationRecordsView.vue'),
    meta: {
      title: '邀请记录',
      requiresAuth: true,
      layout: 'default'
    }
  }
];

export default invitationRoutes; 