import { http } from '@/features/login/api';
import { UserRole } from '@/features/login';

/**
 * 管理员相关API
 */
export const admUserApi = {
  /**
   * 获取用户列表
   * @param params 分页参数
   * @returns Promise<{ users: any[], total: number }>
   */
  async getUsers(params: { page: number; pageSize: number }): Promise<{ users: any[], total: number }> {
    try {
      const response = await http.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      console.error('获取用户列表失败:', error);
      throw error;
    }
  },
  
  /**
   * 获取系统统计数据
   * @returns Promise<any>
   */
  async getSystemStats(): Promise<any> {
    try {
      const response = await http.get('/admin/stats');
      return response.data;
    } catch (error) {
      console.error('获取系统统计数据失败:', error);
      throw error;
    }
  },
  
  /**
   * 删除用户
   * @param userId 用户ID
   * @returns Promise<{ success: boolean }>
   */
  async deleteUser(userId: number): Promise<{ success: boolean }> {
    try {
      const response = await http.delete(`/admin/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error('删除用户失败:', error);
      throw error;
    }
  },
  
  /**
   * 更新用户角色
   * @param userId 用户ID
   * @param role 新角色
   * @returns Promise<{ success: boolean }>
   */
  async updateUserRole(userId: number, role: UserRole): Promise<{ success: boolean }> {
    try {
      const response = await http.put(`/admin/users/${userId}/role`, { role });
      return response.data;
    } catch (error) {
      console.error('更新用户角色失败:', error);
      throw error;
    }
  }
};

export default admUserApi; 