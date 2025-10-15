import { RouteRecordRaw } from 'vue-router';

/**
 * 合作伙伴申请模块路由配置
 */
const partnerApplicationRoutes: RouteRecordRaw[] = [
  {
    path: '/partner/apply',
    name: 'PartnerApplication',
    component: () => import('../views/PartnerApplicationView.vue'),
    meta: {
      title: '申请成为合作伙伴',
      requiresAuth: true,
      layout: 'default'
    }
  },
  {
    path: '/partner/apply/success',
    name: 'PartnerApplicationSuccess',
    component: () => import('../views/PartnerApplicationSuccessView.vue'),
    meta: {
      title: '申请提交成功',
      requiresAuth: true,
      layout: 'default'
    }
  }
];

export default partnerApplicationRoutes; 