/**
 * 权限检查相关工具函数
 */
import { UserRole } from '../types';

// 用于存储用户角色的localStorage key
const USER_ROLE_KEY = 'userRole';

/**
 * 获取当前用户角色
 * @returns 用户角色，如果未登录则返回默认的普通用户角色
 */
export function getUserRole(): UserRole {
  const roleFromStorage = localStorage.getItem('userRole');
  // 移除日志
  return normalizeRole(roleFromStorage);
}

/**
 * 设置当前用户角色
 * @param role 用户角色
 */
export function setUserRole(role: UserRole | string | null): void {
  if (role === null) {
    localStorage.removeItem('userRole');
    return;
  }
  
  const normalizedRole = normalizeRole(role);
  localStorage.setItem('userRole', normalizedRole);
}

/**
 * 检查用户是否有权限访问特定角色的功能
 * @param requiredRole 需要的角色
 * @returns 布尔值，表示是否有权限
 */
export function hasRequiredRole(requiredRole: UserRole | string, userRole: UserRole | string): boolean {
  const normalizedRequiredRole = normalizeRole(requiredRole);
  const normalizedUserRole = normalizeRole(userRole);
  
  // Admin可以访问所有
  if (normalizedUserRole === UserRole.ADMIN) {
    return true;
  }
  
  // 如果是合作者角色，可以访问用户和合作者内容
  if (normalizedUserRole === UserRole.PARTNER && 
      (normalizedRequiredRole === UserRole.USER || normalizedRequiredRole === UserRole.PARTNER)) {
    return true;
  }
  
  // 其他情况，角色必须匹配
  return normalizedUserRole === normalizedRequiredRole;
}

/**
 * 检查当前用户是否拥有指定角色权限
 * @param requiredRole 需要的角色
 * @returns 布尔值，表示是否有权限
 */
export function hasPermission(requiredRole: UserRole | string): boolean {
  const currentUserRole = getUserRole();
  return hasRequiredRole(requiredRole, currentUserRole);
}

/**
 * 获取用户应该访问的主页路径，根据角色返回不同的路径
 * @returns 角色对应的主页路径
 */
export const getHomePath = (): string => {
  // 统一返回主仪表盘路径，不再根据角色区分
  return '/dashboard';
};

/**
 * 清除用户权限信息
 */
export const clearPermission = (): void => {
  localStorage.removeItem(USER_ROLE_KEY);
};

// 将各种可能的角色值规范化为标准的枚举值
export function normalizeRole(role: UserRole | string | null): UserRole {
  if (role === null || role === undefined || role === '') {
    return UserRole.USER;  // 默认为普通用户
  }
  
  // 已经是枚举类型
  if (Object.values(UserRole).includes(role as UserRole)) {
    return role as UserRole;
  }
  
  // 字符串转换
  const normalizedRole = String(role).toLowerCase();
  
  switch (normalizedRole) {
    case 'admin':
      return UserRole.ADMIN;
    case 'partner':
      return UserRole.PARTNER;
    case 'user':
      return UserRole.USER;
    default:
      return UserRole.USER;  // 默认为普通用户
  }
} 