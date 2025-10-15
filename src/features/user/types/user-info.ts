import { UserRole } from '@/features/login';

/**
 * 用户信息接口，包含角色信息
 */
export interface UserInfo {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  lastLoginAt?: string;
  [key: string]: any; // 允许包含其他可能的属性
} 