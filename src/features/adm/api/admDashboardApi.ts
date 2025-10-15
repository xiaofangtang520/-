import { http } from '@/features/login/api/axios-config';

/**
 * 管理员仪表盘API
 */
const admDashboardApi = {
  /**
   * 获取系统统计数据
   */
  async getSystemStats() {
    try {
      // 首先尝试使用新API路径
      const response = await http.get('/admin/dashboard/stats');
      return response;
    } catch (error) {
      console.error('【管理员API】新API路径请求失败，尝试旧路径', error);
      try {
        // 如果新路径失败，尝试使用旧API路径
        const response = await http.get('/admin/stats');
        return response;
      } catch (secondError) {
        console.error('【管理员API】两种路径均请求失败:', {
          newApiError: error,
          oldApiError: secondError
        });
        throw secondError;
      }
    }
  },

  /**
   * 获取用户统计数据
   */
  async getUserStats() {
    try {
      const response = await http.get('/admin/dashboard/users');
      return response;
    } catch (error) {
      console.error('【管理员API】获取用户统计数据失败:', error);
      throw error;
    }
  },

  /**
   * 获取最近活动
   * @param params 查询参数
   */
  async getRecentActivities(params: { limit?: number } = {}) {
    try {
      const response = await http.get('/admin/dashboard/activities', { params });
      return response;
    } catch (error) {
      console.error('【管理员API】获取最近活动失败:', error);
      throw error;
    }
  },

  /**
   * 获取仪表盘完整数据（组合请求）
   */
  async getDashboardData() {
    try {
      const statsPromise = this.getSystemStats().catch(error => {
        console.error('【管理员API】获取系统统计失败，返回空数据', error);
        return { data: { totalUsers: 0, pastWeekRegister: 0, totalPartners: 0, pendingApplications: 0 } };
      });
      
      const usersPromise = this.getUserStats().catch(error => {
        console.error('【管理员API】获取用户统计失败，返回空数据', error);
        return { data: {} };
      });
      
      const activitiesPromise = this.getRecentActivities().catch(error => {
        console.error('【管理员API】获取最近活动失败，返回空数据', error);
        return { data: [] };
      });
      
      const [stats, users, activities] = await Promise.all([
        statsPromise,
        usersPromise,
        activitiesPromise
      ]);
      
      const result = {
        stats: stats.data || {},
        users: users.data || {},
        activities: activities.data || []
      };
      
      return result;
    } catch (error) {
      console.error('【管理员API】获取仪表盘数据失败:', error);
      // 返回空数据而不是抛出错误，避免UI完全崩溃
      return {
        stats: {},
        users: {},
        activities: []
      };
    }
  }
};

export default admDashboardApi; 