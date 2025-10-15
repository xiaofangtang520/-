/**
 * 登录模块 - 类型定义
 */

// 登录表单数据接口
export interface LoginFormData {
  username: string;
  password: string;
  remember: boolean;
}

// 登录表单错误接口
export interface LoginFormErrors {
  username: string;
  password: string;
}

// 登录提交数据接口
export interface LoginSubmitData {
  username: string;
  password: string;
  remember: boolean;
}

// 登录请求参数
export interface LoginPayload {
  username: string;
  password: string;
  remember?: boolean;
}

// 认证响应
export interface AuthResponse {
  success?: boolean;
  token?: string;
  refreshToken?: string;
  tokens?: {
    accessToken: string;
    refreshToken?: string;
    token?: string;
  };
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    createdAt?: string;
  };
  expiresIn?: number;
}

// 登录响应接口
export interface LoginResponse {
  token: string;
  refreshToken: string;
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
    createdAt?: string;
  }
}

// 认证状态接口
export interface AuthState {
  user: any;
  token: string | null;
  refreshToken: string | null;
  loading: boolean;
  error: string | null;
}

// 登录状态类型
export type LoginState = {
  loading: boolean;
  error: string | null;
}; 