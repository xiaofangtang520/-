import { http } from '@/features/login/api/axios-config';

/**
 * 管理员邀请码相关API
 */
export const admInvitationApi = {
  /**
   * 获取邀请码列表
   * @param params 分页参数
   * @returns Promise<{ invitationCodes: any[], total: number }>
   */
  async getInvitationCodes(params: { page: number; pageSize: number }): Promise<{ invitationCodes: any[], total: number }> {
    try {
      const response = await http.get('/admin/invitation/codes', { params });
      return response.data;
    } catch (error) {
      console.error('获取邀请码列表失败:', error);
      throw error;
    }
  },
  
  /**
   * 生成邀请码
   * @param count 生成数量
   * @returns Promise<{ codes: string[] }>
   */
  async generateInvitationCodes(count: number = 1): Promise<{ codes: string[] }> {
    try {
      const response = await http.post('/admin/invitation/codes/generate', { count });
      return response.data;
    } catch (error) {
      console.error('生成邀请码失败:', error);
      throw error;
    }
  },
  
  /**
   * 分配邀请码
   * @param codeId 邀请码ID
   * @param userId 用户ID
   * @returns Promise<{ success: boolean }>
   */
  async assignInvitationCode(codeId: number, userId: number): Promise<{ success: boolean }> {
    try {
      const response = await http.put(`/admin/invitation/codes/${codeId}/assign`, { userId });
      return response.data;
    } catch (error) {
      console.error('分配邀请码失败:', error);
      throw error;
    }
  },
  
  /**
   * 删除邀请码
   * @param codeId 邀请码ID
   * @returns Promise<{ success: boolean }>
   */
  async deleteInvitationCode(codeId: number): Promise<{ success: boolean }> {
    try {
      const response = await http.delete(`/admin/invitation/codes/${codeId}`);
      return response.data;
    } catch (error) {
      console.error('删除邀请码失败:', error);
      throw error;
    }
  },
  
  /**
   * 处理邀请码申请
   * @param requestId 申请ID
   * @param approved 是否批准
   * @param count 批准数量（如果批准）
   * @returns Promise<{ success: boolean }>
   */
  async processCodeRequest(requestId: number, approved: boolean, count?: number): Promise<{ success: boolean }> {
    try {
      const response = await http.put(`/admin/invitation/code-requests/${requestId}`, { 
        approved,
        count: approved ? count : undefined
      });
      return response.data;
    } catch (error) {
      console.error('处理邀请码申请失败:', error);
      throw error;
    }
  }
};

export default admInvitationApi; 