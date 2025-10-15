import { RouteRecordRaw } from 'vue-router';
import { UserRole } from '@/features/login';

// 合作伙伴管理路由
const partnerManagementRoutes: Array<RouteRecordRaw> = [
  {
    path: '/admin/partners',
    name: 'PartnersManagement',
    component: () => import('../views/admPtnView.vue'),
    meta: {
      title: '合作伙伴管理',
      requiresAuth: true,
      requiredRole: UserRole.ADMIN,
      layout: 'admin'
    }
  }
];

export default partnerManagementRoutes; 