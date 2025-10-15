import { RouteRecordRaw } from 'vue-router';
import { UserRole } from '@/features/login';

// 邀请码管理路由
const invitationManagementRoutes: Array<RouteRecordRaw> = [
  {
    path: '/admin/invitations',
    name: 'InvitationManagement',
    component: () => import('../views/admInvCodesView.vue'),
    meta: {
      title: '用户邀请码管理',
      requiresAuth: true,
      requiredRole: UserRole.ADMIN,
      layout: 'admin'
    }
  }
];

export default invitationManagementRoutes; 