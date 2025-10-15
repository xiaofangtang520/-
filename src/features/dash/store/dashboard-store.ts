import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';
import { dashboardApi } from '../api';
import type { DashboardState } from '../types';

export const useDashboardStore = defineStore('dashboard', {
  state: (): DashboardState => ({
    notices: [],
    userStats: null,
    loading: false,
    error: null
  }),
  
  getters: {
    // 未读公告数量
    unreadNoticeCount: (state) => {
      return state.notices?.filter(notice => !notice.isRead)?.length || 0;
    },
    
    // 获取排序后的公告（未读优先，然后按时间倒序）
    sortedNotices: (state) => {
      // 确保notices是数组才进行排序操作
      if (!state.notices || !Array.isArray(state.notices)) {
        return [];
      }
      
      return [...state.notices].sort((a, b) => {
        // 优先按照已读状态排序（未读在前）
        if ((a.isRead && b.isRead) || (!a.isRead && !b.isRead)) {
          // 如果已读状态相同，则按照时间倒序
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return a.isRead ? 1 : -1; // 未读的在前面
      });
    },
    
    // 检查加载状态
    isLoading: (state) => state.loading,
    
    // 是否存在错误
    hasError: (state) => !!state.error
  },
  
  actions: {
    /**
     * 初始化首页数据
     */
    initialize() {
      // 可以添加首页数据的初始化逻辑
      // 例如检查是否需要自动加载数据
      const shouldAutoLoad = localStorage.getItem('autoLoadDashboardData') === 'true';
      
      if (shouldAutoLoad) {
        this.loadDashboardData();
      }
    },
    
    /**
     * 加载首页数据
     */
    async loadDashboardData() {
      this.loading = true;
      this.error = null;
      
      try {
        const data = await dashboardApi.getDashboardData();
        this.notices = data.notices || [];
        this.userStats = data.stats;
      } catch (err) {
        console.error('加载首页数据失败', err);
        this.error = "数据加载失败，请刷新重试";
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 重新加载系统公告
     */
    async reloadNotices() {
      try {
        const notices = await dashboardApi.getSystemNotices();
        this.notices = notices || [];
        this.error = null;
        return notices;
      } catch (err) {
        console.error('重新加载公告失败', err);
        ElMessage.error('重新加载公告失败，请稍后再试');
        throw err;
      }
    },
    
    /**
     * 标记公告为已读
     * @param id 公告ID
     */
    async markNoticeAsRead(id: string) {
      try {
        await dashboardApi.markNoticeAsRead(id);
        
        // 更新本地状态
        const notice = this.notices.find(n => n.id === id);
        if (notice) {
          notice.isRead = true;
        }
      } catch (err) {
        console.error('标记公告已读失败', err);
        ElMessage.error('标记公告已读失败');
      }
    },
    
    /**
     * 标记所有公告为已读
     */
    async markAllNoticesAsRead() {
      try {
        // 确保notices是数组
        if (!this.notices || !Array.isArray(this.notices)) {
          return;
        }
        
        // 获取所有未读公告
        const unreadNotices = this.notices.filter(n => !n.isRead);
        
        // 并行发送所有标记请求
        await Promise.all(
          unreadNotices.map(notice => dashboardApi.markNoticeAsRead(notice.id))
        );
        
        // 更新本地状态
        this.notices.forEach(notice => {
          notice.isRead = true;
        });
        
        ElMessage.success('已将所有公告标记为已读');
      } catch (err) {
        console.error('标记所有公告已读失败', err);
        ElMessage.error('标记所有公告已读失败');
      }
    }
  }
}); 