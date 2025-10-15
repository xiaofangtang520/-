/**
 * 仪表盘模块 - 通知相关类型定义
 */

// 系统公告
export interface SystemNotice {
  id: string;
  title: string;
  content: string;
  type: 'info' | 'warning' | 'success' | 'error';
  createdAt: string;
  isRead?: boolean;
} 