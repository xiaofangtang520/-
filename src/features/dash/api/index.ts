/**
 * 仪表盘功能模块 - API接口索引
 * 
 * 统一导出仪表盘功能相关的所有API接口
 */

import { dashboardApi } from './dashApi';

export {
  // 仪表盘API
  dashboardApi
};

// 导出常用API函数
export const {
  getSystemNotices,
  getUserStats,
  markNoticeAsRead,
  getDashboardData
} = dashboardApi;

// 默认导出仪表盘API
export default dashboardApi; 