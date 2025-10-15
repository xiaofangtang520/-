import { defineStore } from 'pinia';
import { notcApi as noticesApi } from '../api';
import type { NoticesResponse, NoticesState, SystemNotice } from '../types';

export const useNoticesStore = defineStore('notices', {
  state: (): NoticesState => ({
    notices: [],
    loading: false,
    error: null,
    total: 0,
    hasUnread: false
  }),

  getters: {
    // 排序后的通知
    sortedNotices: (state): SystemNotice[] => {
      return [...state.notices].sort((a, b) => {
        // 未读优先
        if (a.isRead !== b.isRead) {
          return a.isRead ? 1 : -1;
        }
        // 时间倒序
        return new Date(b.createTime).getTime() - new Date(a.createTime).getTime();
      });
    },

    // 未读通知数量
    unreadCount: (state): number => {
      return state.notices.filter(notice => !notice.isRead).length;
    }
  },

  actions: {
    /**
     * 加载系统公告，支持分页
     * @param page 页码
     * @param limit 每页条数
     * @returns 通知列表及分页信息
     */
    async loadNotices(page: number = 1, limit: number = 10): Promise<NoticesResponse> {
      this.loading = true;
      this.error = null;

      try {
        const response = await noticesApi.getNotices(page, limit);
        this.notices = response.notices || [];
        this.total = response.total || 0;
        this.hasUnread = response.hasUnread || false;
        return response;
      } catch (err) {
        console.error('加载系统公告失败', err);
        this.error = "加载系统公告失败，请稍后重试";
        throw err;
      } finally {
        this.loading = false;
      }
    },

    /**
     * 标记公告为已读
     * @param id 公告ID
     */
    async markAsRead(id: string) {
      // 先在本地更新状态
      const notice = this.notices.find(n => n.id === id);
      if (notice) {
        notice.isRead = true;
      }

      try {
        await noticesApi.markAsRead(id);
        
        // 更新未读状态
        this.hasUnread = this.unreadCount > 0;
        
        return true;
      } catch (err) {
        console.error('标记公告已读失败', err);
        // 如果请求失败，恢复状态
        if (notice) {
          notice.isRead = false;
        }
        throw err;
      }
    },

    /**
     * 标记所有公告为已读
     */
    async markAllAsRead() {
      // 先在本地更新状态
      const previousState = this.notices.map(n => ({ ...n }));
      this.notices.forEach(n => n.isRead = true);
      this.hasUnread = false;

      try {
        await noticesApi.markAllAsRead();
        return true;
      } catch (err) {
        console.error('标记所有公告已读失败', err);
        // 如果请求失败，恢复状态
        this.notices = previousState;
        this.hasUnread = this.unreadCount > 0;
        throw err;
      }
    }
  }
});
