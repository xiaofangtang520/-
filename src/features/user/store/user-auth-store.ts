import { defineStore } from 'pinia';
import { ElMessage } from 'element-plus';
import userApi from '../api/user-api';
import { UserInfo, UserProfile, UpdateProfileRequest } from '../types';

// 用户偏好设置接口
interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  notifications?: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
  };
  displayMode?: 'compact' | 'comfortable';
  [key: string]: any;
}

// 用户状态接口
interface UserState {
  profile: UserProfile | null;
  loading: {
    profile: boolean;
    updateProfile: boolean;
    updateAvatar: boolean;
    notifications: boolean;
  };
  error: string | null;
  preferences: UserPreferences;
  notifications: any[];
  unreadNotificationsCount: number;
}

/**
 * 用户认证状态管理
 */
export const useUserAuthStore = defineStore('userAuth', {
  state: (): UserState => ({
    profile: null,
    loading: {
      profile: false,
      updateProfile: false,
      updateAvatar: false,
      notifications: false,
    },
    error: null,
    preferences: {
      theme: 'system',
      language: 'zh-CN',
      notifications: {
        email: true,
        push: true,
        sms: false,
      },
      displayMode: 'comfortable',
    },
    notifications: [],
    unreadNotificationsCount: 0,
  }),

  getters: {
    /**
     * 获取用户全名
     */
    fullName: (state) => {
      if (!state.profile) return '';
      
      const { username } = state.profile;
      return username || '';
    },
    
    /**
     * 获取用户角色
     */
    userRole: (state) => state.profile?.role,
    
    /**
     * 获取用户头像
     */
    userAvatar: (state) => state.profile?.avatar || '/src/assets/images/default-avatar.png',
    
    /**
     * 获取加载状态
     */
    isLoading: (state) => Object.values(state.loading).some(status => status),
    
    /**
     * 获取用户ID
     */
    userId: (state) => state.profile?.id,
    
    /**
     * 获取用户偏好设置
     */
    userPreferences: (state) => state.preferences,
  },

  actions: {
    /**
     * 设置用户资料
     */
    setUserProfile(profile: UserProfile | null) {
      this.profile = profile;
    },
    
    /**
     * 加载用户信息
     */
    async loadUserInfo() {
      this.loading.profile = true;
      this.error = null;
      
      try {
        const profile = await userApi.getUserProfile();
        this.profile = profile;
      } catch (error: any) {
        this.error = error.message || '获取用户信息失败';
        if (this.error) {
          ElMessage.error(this.error);
        }
      } finally {
        this.loading.profile = false;
      }
    },
    
    /**
     * 更新用户资料
     */
    async updateUserProfile(data: UpdateProfileRequest) {
      this.loading.updateProfile = true;
      this.error = null;
      
      try {
        const updatedProfile = await userApi.updateUserProfile(data);
        this.profile = updatedProfile;
        ElMessage.success('个人资料更新成功');
        return true;
      } catch (error: any) {
        this.error = error.message || '更新个人资料失败';
        if (this.error) {
          ElMessage.error(this.error);
        }
        return false;
      } finally {
        this.loading.updateProfile = false;
      }
    },
    
    /**
     * 更新用户头像
     */
    async updateUserAvatar(formData: FormData) {
      this.loading.updateAvatar = true;
      this.error = null;
      
      try {
        const result = await userApi.updateAvatar(formData);
        
        if (result.success && this.profile) {
          this.profile.avatar = result.data.avatarUrl;
          ElMessage.success('头像更新成功');
        }
        
        return result.success;
      } catch (error: any) {
        this.error = error.message || '更新头像失败';
        if (this.error) {
          ElMessage.error(this.error);
        }
        return false;
      } finally {
        this.loading.updateAvatar = false;
      }
    },
    
    /**
     * 加载用户通知
     */
    async loadUserNotifications(params = { page: 1, limit: 10 }) {
      this.loading.notifications = true;
      
      try {
        const result = await userApi.getUserNotifications(params);
        
        if (result.success) {
          this.notifications = result.data.items || [];
          this.unreadNotificationsCount = result.data.unreadCount || 0;
        }
        
        return result;
      } catch (error: any) {
        console.error('加载通知失败:', error);
        return { success: false, message: error.message };
      } finally {
        this.loading.notifications = false;
      }
    },
    
    /**
     * 标记通知为已读
     */
    async markNotificationAsRead(notificationId: string | number) {
      try {
        const result = await userApi.markNotificationAsRead(notificationId);
        
        if (result.success) {
          // 更新通知列表中的已读状态
          const notification = this.notifications.find(n => n.id === notificationId);
          if (notification) {
            notification.read = true;
          }
          
          // 更新未读通知计数
          if (this.unreadNotificationsCount > 0) {
            this.unreadNotificationsCount--;
          }
        }
        
        return result;
      } catch (error: any) {
        console.error('标记通知已读失败:', error);
        return { success: false, message: error.message };
      }
    },
    
    /**
     * 更新用户偏好设置
     */
    updatePreferences(preferences: Partial<UserPreferences>) {
      this.preferences = { ...this.preferences, ...preferences };
      
      // 这里可以实现将偏好设置保存到本地存储或后端的逻辑
      localStorage.setItem('userPreferences', JSON.stringify(this.preferences));
    },
    
    /**
     * 清除用户状态
     */
    clearUserState() {
      this.profile = null;
      this.error = null;
      this.notifications = [];
      this.unreadNotificationsCount = 0;
      
      // 保留用户偏好设置
      // this.preferences = { theme: 'system', language: 'zh-CN' };
    }
  }
}); 