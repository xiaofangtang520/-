/**
 * 仪表盘模块 - 状态相关类型定义
 */

import { SystemNotice } from './dashNotice';
import { UserStats } from './dashUser';

// 首页状态
export interface DashboardState {
  notices: SystemNotice[];
  userStats: UserStats | null;
  loading: boolean;
  error: string | null;
} 