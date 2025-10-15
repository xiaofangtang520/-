// 系统通知类型定义
export interface SystemNotice {
  id: string;
  title: string;
  content: string;
  type: string;
  createTime: string;
  isRead?: boolean;
}

// 通知API响应类型
export interface NoticesResponse {
  notices: SystemNotice[];
  total: number;
  hasUnread: boolean;
}

// 通知状态
export interface NoticesState {
  notices: SystemNotice[];
  loading: boolean;
  error: string | null;
  total: number;
  hasUnread: boolean;
} 