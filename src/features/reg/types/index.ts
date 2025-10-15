/**
 * 用户注册参数
 */
export interface RegisterPayload {
  /**
   * 用户名
   */
  username: string;

  /**
   * 密码
   */
  password: string;

  /**
   * 确认密码
   */
  confirmPassword?: string;

  /**
   * 邀请码
   */
  inviteCode: string;

  /**
   * 邮箱
   */
  email?: string;
}

/**
 * 注册响应
 */
export interface AuthResponse {
  /**
   * 用户信息
   */
  user: {
    id: string | number;
    username: string;
    email?: string;
    role?: string;
    [key: string]: any;
  };

  /**
   * 认证令牌
   */
  token: string;

  /**
   * 刷新令牌
   */
  refreshToken?: string;

  /**
   * 过期时间(秒)
   */
  expiresIn?: number;
}
