import { http } from '@/features/login/api/axios-config';

/**
 * 管理员合作伙伴相关API
 */
export const admPartnerApi = {
  /**
   * 获取合作伙伴申请列表
   * @param params 分页参数和状态筛选
   * @returns Promise<{ applications: any[], total: number, page: number, pageSize: number }>
   */
  async getPartnerApplications(params: { page: number; pageSize: number; status?: string }): Promise<{ applications: any[], total: number, page: number, pageSize: number }> {
    try {
      const response = await http.get('/admin/partner/partner-applications', { params });
      return response.data;
    } catch (error) {
      console.error('获取合作伙伴申请列表失败:', error);
      throw error;
    }
  },
  
  /**
   * 获取单个合作伙伴申请详情
   * @param applicationId 申请ID
   * @returns Promise<{ application: any }>
   */
  async getPartnerApplication(applicationId: number): Promise<{ application: any }> {
    try {
      const response = await http.get(`/admin/partner/partner-applications/${applicationId}`);
      return response.data;
    } catch (error) {
      console.error('获取合作伙伴申请详情失败:', error);
      throw error;
    }
  },
  
  /**
   * 审核合作伙伴申请
   * @param applicationId 申请ID
   * @param status 审核状态 'approved' | 'rejected'
   * @param comment 审核评论
   * @returns Promise<{ success: boolean }>
   */
  async reviewPartnerApplication(applicationId: number, status: 'approved' | 'rejected', comment?: string): Promise<{ success: boolean }> {
    try {
      const response = await http.post(`/admin/partner/partner-applications/${applicationId}/review`, { 
        status, 
        comment 
      });
      return response.data;
    } catch (error) {
      console.error('审核合作伙伴申请失败:', error);
      throw error;
    }
  },
  
  /**
   * 获取合作伙伴列表
   * @param params 分页参数和状态筛选
   * @returns Promise<{ partners: any[], total: number, page: number, pageSize: number }>
   */
  async getPartners(params: { page: number; pageSize: number; active?: boolean }): Promise<{ partners: any[], total: number, page: number, pageSize: number }> {
    try {
      const response = await http.get('/admin/partner/partners', { params });
      return response.data;
    } catch (error) {
      console.error('获取合作伙伴列表失败:', error);
      throw error;
    }
  },
  
  /**
   * 更新合作伙伴状态
   * @param userId 用户ID
   * @param isActive 是否激活
   * @returns Promise<{ success: boolean }>
   */
  async updatePartnerStatus(userId: number, isActive: boolean): Promise<{ success: boolean }> {
    try {
      const response = await http.patch(`/admin/partner/partners/${userId}/status`, { isActive });
      return response.data;
    } catch (error) {
      console.error('更新合作伙伴状态失败:', error);
      throw error;
    }
  }
};

export default admPartnerApi; 