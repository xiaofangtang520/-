import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';
import { invitationApi } from '../api/invitation-api';
import type { InvitationState } from '../types';

/**
 * 邀请记录状态管理
 */
export const useInvitationStore = defineStore('invitation', {
  state: (): InvitationState => ({
    records: [],
    invitationCode: '',
    loading: false,
    error: null,
    total: 0,
    page: 1,
    pageSize: 10
  }),

  getters: {
    /**
     * 是否有邀请码
     */
    hasInvitationCode: (state) => !!state.invitationCode,

    /**
     * 已邀请人数（从记录中计算）
     */
    invitedUsers: (state) => state.records.filter(record => record.status === 'registered').length
  },

  actions: {
    /**
     * 加载邀请记录列表
     * @param params 查询参数
     */
    async loadInvitationRecords(params?: { page?: number; limit?: number; status?: 'all' | 'registered' | 'pending' | 'expired' }) {
      this.loading = true;
      this.error = null;
      
      const queryParams = {
        page: params?.page || this.page,
        limit: params?.limit || this.pageSize,
        status: params?.status || 'all'
      };
      
      try {
        const response = await invitationApi.getInvitationRecords(queryParams);
        
        if (response.success) {
          this.records = response.records || [];
          this.total = response.total || 0;
          this.page = response.page || 1;
          this.pageSize = response.pageSize || 10;
        } else {
          throw new Error('加载邀请记录失败');
        }
        
        return this.records;
      } catch (error: any) {
        console.error('【邀请Store】加载邀请记录失败:', error);
        const errorMessage = error.message || '加载邀请记录失败';
        this.error = errorMessage;
        ElMessage.error(errorMessage);
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 加载用户邀请码
     */
    async loadUserInvitationCode() {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await invitationApi.getUserInvitationCode();
        
        if (response.success && response.invitationCode) {
          this.invitationCode = response.invitationCode.invitation_code || '';
        } else {
          console.error('【邀请Store】无邀请码或接口返回错误');
          this.invitationCode = '';
        }
        
        return this.invitationCode;
      } catch (error: any) {
        console.error('【邀请Store】获取邀请码出错:', error);
        const errorMessage = error.message || '获取邀请码失败';
        this.error = errorMessage;
        ElMessage.error(errorMessage);
        this.invitationCode = '';
        return '';
      } finally {
        this.loading = false;
      }
    }
  }
});

export default useInvitationStore; 