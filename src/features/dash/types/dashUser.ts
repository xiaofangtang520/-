/**
 * 仪表盘模块 - 用户相关类型定义
 */

// 用户统计数据
export interface UserStats {
  invitationCount: number;
  registeredDays: number;
  lastLoginTime: string;
}

// 用户信息
export interface User {
  id: number;
  username: string;
  email: string;
  invitationCode: string;
  role: 'admin' | 'user';
  registerDate: string;
  status: number;
  [key: string]: any;
} 