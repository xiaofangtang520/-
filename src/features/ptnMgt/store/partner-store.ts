import { http } from '@/features/login/api/axios-config';
import { defineStore } from 'pinia';
import { Application, ApplicationQueryParams, createApplication, fetchApplications } from '../api/applicationApi';

// 简化的合作伙伴信息接口
export interface PartnerInfo {
  code: string;
  nickname: string;
}

// 用户信息接口
export interface UserData {
  id?: number | string;
  username?: string;
  [key: string]: any;
}

/**
 * 合作伙伴管理状态 - 完全独立的实现
 */
export const usePartnerStore = defineStore('partner-management', {
  state: () => ({
    partnerInfo: {
      code: 'P00000000',
      nickname: '用户'
    },
    applications: [] as Application[],
    loading: false,
    error: null as Error | null
  }),
  
  getters: {
    // 按类型过滤应用
    getApplicationsByType: (state) => (type: 'website' | 'mobile' | 'miniprogram') => {
      return state.applications.filter(app => app.appType === type);
    }
  },
  
  actions: {
    /**
     * 设置合作伙伴信息 - 允许从外部设置
     */
    setPartnerInfo(info: Partial<PartnerInfo>) {
      this.partnerInfo = { ...this.partnerInfo, ...info };
    },
    
    /**
     * 根据用户数据更新合作伙伴信息
     */
    updateFromUserData(userData: UserData) {
      if (userData) {
        // 设置昵称
        if (userData.username) {
          this.partnerInfo.nickname = userData.username;
        }
        
        // 生成合作伙伴编码
        if (userData.id !== undefined && userData.id !== null) {
          const userIdStr = typeof userData.id === 'number' ? 
            userData.id.toString() : String(userData.id);
          this.partnerInfo.code = `P${userIdStr.padStart(8, '0')}`;
        }
      }
    },
    
    /**
     * 获取当前用户信息
     * 使用user/current API获取
     */
    async fetchCurrentUserInfo() {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await http.get('/user/current');
        if (response.data && response.data.success) {
          const userData = response.data.data || {};
          this.updateFromUserData(userData);
          return userData;
        }
        return null;
      } catch (error) {
        console.error('【合作伙伴Store】获取用户信息失败:', error);
        this.error = error instanceof Error ? error : new Error('获取用户信息失败');
        return null;
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 加载应用列表
     * 使用applicationApi中的fetchApplications方法
     */
    async loadApplications(type?: 'website' | 'mobile' | 'miniprogram') {
      this.loading = true;
      this.error = null;
      
      try {
        // 使用API调用获取应用列表
        const params: ApplicationQueryParams | undefined = type ? { type } : undefined;
        const result = await fetchApplications(params);
        
        if (result && result.success) {
          this.applications = result.data || [];
        } else {
          this.applications = [];
        }
        
        return this.applications;
      } catch (error) {
        console.error('【合作伙伴Store】加载应用列表失败:', error);
        this.error = error instanceof Error ? error : new Error('加载应用列表失败');
        this.applications = [];
        return [];
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 创建新应用
     * 使用applicationApi中的createApplication方法
     */
    async createNewApplication(data: any) {
      this.loading = true;
      this.error = null;
      
      try {
        const result = await createApplication(data);
        
        if (result && result.success) {
          // 创建成功后刷新应用列表
          await this.loadApplications();
          return result.data;
        }
        return null;
      } catch (error) {
        console.error('【合作伙伴Store】创建应用失败:', error);
        this.error = error instanceof Error ? error : new Error('创建应用失败');
        return null;
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 重置状态
     */
    reset() {
      this.partnerInfo = {
        code: 'P00000000',
        nickname: '用户'
      };
      this.applications = [];
      this.loading = false;
      this.error = null;
    }
  }
}); 