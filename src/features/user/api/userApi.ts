import { http } from '@/features/login/api';
import { UserInfo } from '@/features/user/types';
// import { permission } from '@/features/login/utils';
import type {
  ChangePasswordRequest,
  UpdateProfileRequest,
  UserProfile
} from '../types';

/**
 * 用户相关API服务
 */
const userApi = {
  /**
   * 获取用户个人资料
   * @returns 用户个人资料
   */
  getUserProfile: async (): Promise<UserProfile> => {
    try {
      const response = await http.get('/api/user/profile');
      
      if (!response.data) {
        console.error('【用户API】响应中没有data字段:', response);
        throw new Error('获取用户资料失败: 响应格式错误');
      }
      
      if (!response.data.data) {
        console.error('【用户API】响应data中没有嵌套的data字段:', response.data);
        throw new Error('获取用户资料失败: 数据格式错误');
      }
      
      // 从响应中提取真正的用户资料数据
      const profileData = response.data.data;
      
      return profileData;
    } catch (error) {
      console.error('【用户API】获取用户资料失败:', error);
      throw error;
    }
  },
  
  /**
   * 更新用户个人资料
   * @param data 更新数据
   * @returns 更新后的用户个人资料
   */
  updateUserProfile: async (data: UpdateProfileRequest): Promise<UserProfile> => {
    try {
      const response = await http.put('/api/user/profile', data);
      
      // 确保返回data中的用户资料
      if (!response.data) {
        console.error('【用户API】更新用户资料失败: 响应中没有data字段');
        throw new Error('更新用户资料失败: 响应格式错误');
      }
      
      // 处理服务器响应数据
      if (response.data.success && response.data.data) {
        return response.data.data;
      } else if (response.data.success) {
        // 如果成功但没有返回数据，重新获取用户资料
        return userApi.getUserProfile();
      } else {
        throw new Error(response.data.message || '更新用户资料失败');
      }
    } catch (error) {
      console.error('【用户API】更新用户资料失败:', error);
      throw error;
    }
  },

  /**
   * 修改密码
   * @param data 密码修改数据
   * @returns 成功状态
   */
  changePassword: async (data: ChangePasswordRequest): Promise<{ success: boolean }> => {
    try {
      const response = await http.post('/api/user/change-password', data);
      return response.data;
    } catch (error) {
      console.error('Failed to change password:', error);
      throw error;
    }
  },

  /**
   * 获取当前用户信息
   * @returns Promise<UserInfo>
   */
  getCurrentUser: async (): Promise<UserInfo> => {
    try {
      const response = await http.get('/api/user/profile');
      
      // 保存用户角色到本地存储
      if (response.data && response.data.role) {
        // permission.setUserRole(response.data.role);
      }
      
      return response.data;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      throw error;
    }
  },

  /**
   * 更新用户头像
   */
  async updateAvatar(formData: FormData) {
    const { data } = await http.post('/api/user/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return data;
  },

  /**
   * 获取用户通知
   */
  async getUserNotifications(params: { page?: number; limit?: number } = {}) {
    const { data } = await http.get('/api/user/notifications', { params });
    return data;
  },

  /**
   * 标记通知为已读
   */
  async markNotificationAsRead(notificationId: string | number) {
    const { data } = await http.put(`/api/user/notifications/${notificationId}/read`);
    return data;
  }
};

export default userApi; 