import { RouteRecordRaw } from 'vue-router';

/**
 * 合作伙伴管理模块路由配置
 */
const partnerManagementRoutes: RouteRecordRaw[] = [
  {
    path: '/partner-management',
    name: 'PartnerManagement',
    redirect: '/partner-management/applications',
    meta: {
      title: '合作伙伴中心',
      requiresAuth: true,
      requiresPartner: true,
      layout: 'default'
    }
  },
  {
    path: '/partner-management/applications',
    name: 'PartnerManagementApplications',
    component: () => import('../views/ApplicationsView.vue'),
    meta: {
      title: '申请管理',
      requiresAuth: true,
      requiresPartner: true,
      layout: 'default'
    }
  },
  {
    path: '/partner-management/settings',
    name: 'PartnerManagementSettings',
    component: () => import('../views/SettingsView.vue'),
    meta: {
      title: '合作伙伴设置',
      requiresAuth: true,
      requiresPartner: true,
      layout: 'default'
    }
  }
];

export default partnerManagementRoutes; 