/**
 * 管理员通知API模块
 */

import { apiClient } from '@/core/api';

// 管理员通知API
export const noticesApi = {
  // 获取所有通知
  getAllNotices: () => apiClient.get('/api/admin/notices'),
  
  // 创建新通知
  createNotice: (noticeData) => apiClient.post('/api/admin/notices', noticeData),
  
  // 更新通知
  updateNotice: (id, noticeData) => apiClient.put(`/api/admin/notices/${id}`, noticeData),
  
  // 删除通知
  deleteNotice: (id) => apiClient.delete(`/api/admin/notices/${id}`)
};

// 导出常用API函数
export const {
  getNotices,
  createNotice,
  updateNotice,
  deleteNotice
} = noticesApi; 