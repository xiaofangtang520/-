// import type { UserInfo } from '@/features/auth/types';
import { UserRole } from '@/features/login';
import { UserInfo } from './user-info';

// 用户个人资料类型
export interface UserProfile extends UserInfo {
  phone?: string;
  address?: string;
  bio?: string;
  website?: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  customFields?: Record<string, any>;
}

// 个人资料更新请求
export interface UpdateProfileRequest {
  username?: string;
  email?: string;
  phone?: string;
  address?: string;
  bio?: string;
  website?: string;
  birthday?: string;
  gender?: 'male' | 'female' | 'other' | 'prefer_not_to_say';
  customFields?: Record<string, any>;
}

// 密码修改请求
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// 用户中心状态
export interface UserState {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
}

export * from './user-info';