import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';
import userApi from '../api/user-api';
import type {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UserState
} from '../types';

/**
 * 用户中心状态管理
 */
export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    profile: null,
    loading: false,
    error: null
  }),
  
  getters: {
    // 获取用户名
    username: (state) => state.profile?.username || '',
    
    // 获取邮箱
    email: (state) => state.profile?.email || '',
    
    // 判断是否正在加载
    isLoading: (state) => state.loading,
    
    // 判断是否有错误
    hasError: (state) => !!state.error
  },
  
  actions: {
    /**
     * 初始化用户数据
     */
    initialize() {
      // 可以添加用户数据的初始化逻辑
      // 例如检查是否已登录，如果已登录则加载用户资料
      const isLoggedIn = localStorage.getItem('token');
      
      if (isLoggedIn) {
        // 预加载用户资料
        this.loadUserProfile().catch(() => {
          // 静默处理错误，避免阻塞应用启动
          console.error('Failed to preload user profile');
        });
      }
    },
    
    /**
     * 设置加载状态
     */
    setLoading(loading: boolean) {
      this.loading = loading;
    },
    
    /**
     * 设置错误信息
     */
    setError(error: string | null) {
      this.error = error;
    },
    
    /**
     * 加载用户详细资料
     */
    async loadUserProfile() {
      this.setLoading(true);
      this.setError(null);
      
      try {
        const profile = await userApi.getUserProfile();
        this.profile = profile;
        this.setLoading(false);
        return profile;
      } catch (error) {
        console.error('【用户Store】加载用户资料失败:', error);
        this.setError('加载用户资料失败，请稍后重试');
        this.setLoading(false);
        throw error;
      }
    },
    
    /**
     * 更新用户资料
     */
    async updateProfile(data: UpdateProfileRequest) {
      this.setLoading(true);
      this.setError(null);
      
      try {
        const profile = await userApi.updateUserProfile(data);
        this.profile = profile;
        ElMessage.success('个人资料更新成功');
        return profile;
      } catch (error) {
        const message = error instanceof Error ? error.message : '更新用户资料失败';
        this.setError(message);
        ElMessage.error(message);
        throw error;
      } finally {
        this.setLoading(false);
      }
    },
    
    /**
     * 修改密码
     */
    async changePassword(data: ChangePasswordRequest) {
      this.setLoading(true);
      this.setError(null);
      
      try {
        const result = await userApi.changePassword(data);
        
        if (result.success) {
          ElMessage.success('密码修改成功，请使用新密码登录');
        } else {
          throw new Error('密码修改失败');
        }
        
        return result;
      } catch (error) {
        const message = error instanceof Error ? error.message : '修改密码失败';
        this.setError(message);
        ElMessage.error(message);
        throw error;
      } finally {
        this.setLoading(false);
      }
    }
  }
}); 