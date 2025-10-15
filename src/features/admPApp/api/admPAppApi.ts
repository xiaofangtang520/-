import { http } from '@/features/login/api/http-base';

/**
 * 合作伙伴申请管理API
 */
const applicationsApi = {
  /**
   * 获取合作伙伴申请列表
   * @param params 查询参数
   */
  async getPartnerApplications(params: { page: number; pageSize: number; status?: string }) {
    console.log('【API】请求合作伙伴申请列表，参数:', params);
    try {
      // 注意：后端接口使用limit而不是pageSize
      const queryParams = {
        page: params.page,
        limit: params.pageSize,
        status: params.status
      };
      
      const response = await http.get('/admin-partner-applications', { params: queryParams });
      console.log('【API】获取合作伙伴申请列表响应:', response.data);
      return response.data;
    } catch (error) {
      console.error('【API】获取合作伙伴申请列表失败:', error);
      throw error;
    }
  },

  /**
   * 审核合作伙伴申请
   * @param applicationId 申请ID
   * @param status 状态（approved/rejected）
   * @param comment 审核意见
   */
  async reviewPartnerApplication(applicationId: number, status: string, comment?: string) {
    console.log(`【API】审核申请 ID:${applicationId}, 状态:${status}`);
    try {
      const response = await http.post(`/admin-partner-applications/${applicationId}/review`, {
        status,
        comment
      });
      console.log('【API】审核申请响应:', response.data);
      return response.data;
    } catch (error) {
      console.error('【API】审核申请失败:', error);
      throw error;
    }
  },

  /**
   * 获取申请详情
   * @param applicationId 申请ID
   */
  async getApplicationDetail(applicationId: number) {
    console.log(`【API】获取申请详情 ID:${applicationId}`);
    try {
      const response = await http.get(`/admin-partner-applications/${applicationId}`);
      console.log('【API】获取申请详情响应:', response.data);
      return response.data;
    } catch (error) {
      console.error('【API】获取申请详情失败:', error);
      throw error;
    }
  }
};

export default applicationsApi; 