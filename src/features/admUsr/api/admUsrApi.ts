import { httpAdmin } from './admUsrHttp';
import { UserRole } from '@/features/login';

/**
 * 用户管理API
 */
const usersApi = {
  /**
   * 获取用户列表
   * @param params 查询参数
   */
  getUsers(params: { page: number; pageSize: number }) {
    return httpAdmin.get('/admin-users', { params });
  },
  
  /**
   * 删除用户
   * @param userId 用户ID
   */
  deleteUser(userId: number) {
    return httpAdmin.delete(`/admin-users/${userId}`);
  },
  
  /**
   * 更新用户角色
   * @param userId 用户ID
   * @param role 角色
   */
  updateUserRole(userId: number, role: UserRole) {
    return httpAdmin.put(`/admin-users/${userId}/role`, { role });
  },
  
  /**
   * 获取用户详情
   * @param userId 用户ID
   */
  getUserById(userId: number) {
    return httpAdmin.get(`/admin-users/${userId}`);
  },
  
  /**
   * 更新用户信息
   * @param userId 用户ID
   * @param userData 用户数据
   */
  updateUser(userId: number, userData: any) {
    return httpAdmin.put(`/admin-users/${userId}`, userData);
  },
  
  /**
   * 修复用户资料
   */
  fixProfiles() {
    return httpAdmin.post('/admin-users/fix-profiles');
  }
};

export default usersApi; 