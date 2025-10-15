import { http } from '@/features/login/api/axios-config';
import { InvitationCode, InvitationRecord } from '../types';

/**
 * 邀请相关API
 */
export const invitationApi = {
  /**
   * 获取邀请记录列表
   * @param params 查询参数
   * @returns 邀请记录列表
   */
  getInvitationRecords: async (params?: { page?: number; limit?: number; status?: 'all' | 'registered' | 'pending' | 'expired' }): Promise<{ success: boolean; records: InvitationRecord[]; total: number; page: number; pageSize: number }> => {
    try {
      const response = await http.get<{ success: boolean; records: InvitationRecord[]; total: number; page: number; pageSize: number }>('/invitation/records', { params });
      return response.data;
    } catch (error) {
      console.error('【邀请API】获取邀请记录失败:', error);
      throw error;
    }
  },

  /**
   * 获取用户邀请码
   * @returns 用户邀请码信息
   */
  getUserInvitationCode: async (): Promise<{ success: boolean; invitationCode: InvitationCode }> => {
    try {
      const response = await http.get<{ success: boolean; invitationCode: InvitationCode }>('/invitation/code');
      return response.data;
    } catch (error) {
      console.error('【邀请API】获取用户邀请码失败:', error);
      throw error;
    }
  }
};

export default invitationApi; 