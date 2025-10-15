import { RouteRecordRaw } from 'vue-router';
import { UserRole } from '@/features/login';

// 合作伙伴申请管理路由
const partnerApplicationsRoutes: Array<RouteRecordRaw> = [
  {
    path: '/admin/partner-applications',
    name: 'PartnerApplicationsManagement',
    component: () => import('../views/admPAppView.vue'),
    meta: {
      title: '合作伙伴申请管理',
      requiresAuth: true,
      requiredRole: UserRole.ADMIN,
      layout: 'admin'
    }
  }
];

export default partnerApplicationsRoutes; 