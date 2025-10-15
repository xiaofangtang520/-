import { http } from '@/features/login/api/axios-config';

/**
 * 合作伙伴管理API
 */
const partnersApi = {
  /**
   * 获取合作伙伴列表
   * @param params 查询参数
   */
  async getPartners(params: { page: number; pageSize: number; active?: boolean }) {
    const response = await http.get('/admin-partners', { params });
    return response.data;
  },

  /**
   * 更新合作伙伴状态
   * @param userId 用户ID
   * @param isActive 是否激活
   */
  updatePartnerStatus(userId: number, isActive: boolean) {
    return http.patch(`/admin-partners/${userId}/status`, {
      is_active: isActive
    });
  },

  /**
   * 获取合作伙伴详情
   * @param partnerId 合作伙伴ID
   */
  getPartnerById(partnerId: number) {
    return http.get(`/admin-partners/${partnerId}`);
  },

  /**
   * 更新合作伙伴等级
   * @param userId 用户ID
   * @param level 等级
   */
  updatePartnerLevel(userId: number, level: string) {
    return http.patch(`/admin-partners/${userId}/level`, {
      level
    });
  }
};

export default partnersApi; 