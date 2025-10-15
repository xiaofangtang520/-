import { RouteRecordRaw } from 'vue-router';

/**
 * 合作伙伴状态模块路由配置
 */
const partnerStatusRoutes: RouteRecordRaw[] = [
  {
    path: '/partner/status',
    name: 'PartnerStatus',
    component: () => import('../views/PartnerStatusView.vue'),
    meta: {
      title: '合作伙伴状态',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/partner/rejected',
    name: 'PartnerRejected',
    component: () => import('../views/PartnerRejectedView.vue'),
    meta: {
      title: '申请被拒绝',
      requiresAuth: true,
      layout: 'default'
    }
  }
];

export default partnerStatusRoutes; 