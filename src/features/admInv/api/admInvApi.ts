import { http } from '@/features/login/api/axios-config';

/**
 * 用户邀请码管理API
 */
const invitationsApi = {
  /**
   * 获取邀请码列表
   * @param params 查询参数
   */
  getInvitationCodes(params: { page: number; pageSize: number; query?: string }) {
    console.log('前端发起请求获取邀请码列表，参数:', params);
    return http.get('/admin-invitations/codes', { params });
  }
};

export default invitationsApi; 