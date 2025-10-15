import { http } from '../../login/api/loginHttpBase';
import type { SystemNotice, UserStats } from '../types';

/**
 * 首页相关API服务
 */
export const dashboardApi = {
  /**
   * 获取系统公告
   * @returns Promise<SystemNotice[]>
   */
  getSystemNotices(): Promise<SystemNotice[]> {
    return http.get('/api/system/notices').then(response => {
      console.log('获取系统公告响应:', response);
      // 适应新的API响应格式：response.data.data.notices
      if (response.data && response.data.success && response.data.data) {
        return response.data.data.notices || [];
      }
      return [];
    }).catch(error => {
      console.error('获取系统公告失败:', error);
      return [];
    });
  },
  
  /**
   * 获取用户统计数据
   * @returns Promise<UserStats>
   */
  getUserStats(): Promise<UserStats> {
    return http.get('/api/user/stats').then(response => {
      console.log('获取用户统计数据响应:', response);
      if (response.data?.data) {
        return response.data.data;
      }
      // 提供默认值以满足UserStats类型要求
      return {
        invitationCount: 0,
        registeredDays: 0,
        lastLoginTime: '-'
      };
    }).catch(error => {
      console.error('获取用户统计数据失败:', error);
      // 返回默认对象而不是空对象，防止影响整个页面加载
      return {
        invitationCount: 0,
        registeredDays: 0,
        lastLoginTime: '-'
      };
    });
  },
  
  /**
   * 标记公告为已读
   * @param id 公告ID
   * @returns Promise<void>
   */
  markNoticeAsRead(id: string): Promise<void> {
    return http.post(`/api/system/notices/${id}/read`).then(response => {
      console.log('标记公告已读响应:', response);
      return response.data;
    });
  },
  
  /**
   * 获取首页数据（组合请求）
   * @returns Promise<{notices: SystemNotice[], stats: UserStats}>
   */
  async getDashboardData(): Promise<{notices: SystemNotice[], stats: UserStats}> {
    try {
      // 使用Promise.allSettled而不是Promise.all，这样一个请求失败不会影响另一个
      const results = await Promise.allSettled([
        this.getSystemNotices(),
        this.getUserStats()
      ]);
      
      const notices = results[0].status === 'fulfilled' ? results[0].value : [];
      // 提供默认值以满足UserStats类型要求
      const stats = results[1].status === 'fulfilled' ? results[1].value : {
        invitationCount: 0,
        registeredDays: 0,
        lastLoginTime: '-'
      };
      
      return { notices, stats };
    } catch (error) {
      console.error('获取首页数据失败:', error);
      // 提供默认值以满足UserStats类型要求
      return { 
        notices: [], 
        stats: {
          invitationCount: 0,
          registeredDays: 0,
          lastLoginTime: '-'
        }
      };
    }
  }
}; 