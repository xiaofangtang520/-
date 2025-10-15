import { http } from '@/features/login';
import type { NoticesResponse } from '../types';

/**
 * 系统通知API服务
 */
export const noticesApi = {
  /**
   * 获取系统通知列表
   * @param page 页码，默认1
   * @param limit 每页条数，默认10
   * @returns 通知列表数据
   */
  async getNotices(page: number = 1, limit: number = 10): Promise<NoticesResponse> {
    try {
      const response = await http.get('/system/notices', {
        params: { page, limit }
      });
      
      if (response.data.success) {
        return response.data.data;
      }
      
      console.error(`【通知API】请求失败，错误信息: ${response.data.message}`);
      throw new Error(response.data.message || '获取通知列表失败');
    } catch (error: any) {
      console.error(`【通知API】获取通知列表失败:`, error);
      console.error(`【通知API】错误详情:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        responseData: error.response?.data
      });
      throw error;
    }
  },

  /**
   * 标记通知为已读
   * @param id 通知ID
   */
  async markAsRead(id: string): Promise<void> {
    try {
      const response = await http.post(`/system/notices/${id}/read`);
      
      if (!response.data.success) {
        console.error(`【通知API】标记已读失败: ${response.data.message}`);
        throw new Error(response.data.message || '标记通知已读失败');
      }
    } catch (error: any) {
      console.error(`【通知API】标记通知已读失败:`, error);
      console.error(`【通知API】错误详情:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        responseData: error.response?.data
      });
      throw error;
    }
  },

  /**
   * 标记所有通知为已读
   */
  async markAllAsRead(): Promise<void> {
    try {
      const response = await http.post('/system/notices/read-all');
      
      if (!response.data.success) {
        console.error(`【通知API】标记所有已读失败: ${response.data.message}`);
        throw new Error(response.data.message || '标记所有通知已读失败');
      }
    } catch (error: any) {
      console.error(`【通知API】标记所有通知已读失败:`, error);
      console.error(`【通知API】错误详情:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        responseData: error.response?.data
      });
      throw error;
    }
  },
  
  /**
   * 获取未读通知数量
   */
  async getUnreadCount(): Promise<number> {
    try {
      const response = await http.get('/system/notices/unread/count');
      
      if (response.data.success) {
        const unreadCount = response.data.data || 0;
        return unreadCount;
      }
      console.error(`【通知API】获取未读数量失败: ${response.data.message}`);
      throw new Error(response.data.message || '获取未读通知数量失败');
    } catch (error: any) {
      console.error(`【通知API】获取未读通知数量失败:`, error);
      console.error(`【通知API】错误详情:`, {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        responseData: error.response?.data
      });
      return 0;
    }
  }
};
