/**
 * 用户权限相关类型定义
 */

/**
 * 用户角色枚举
 */
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  PARTNER = 'partner'
}

/**
 * 权限等级映射，用于比较权限高低
 */
export const RoleLevel = {
  [UserRole.ADMIN]: 3,   // 管理员拥有最高权限
  [UserRole.PARTNER]: 2, // 授权合作者拥有中等权限
  [UserRole.USER]: 1     // 普通用户拥有基础权限
};

/**
 * 用户角色描述映射，用于显示用户角色的中文名称
 */
export const RoleDescription = {
  [UserRole.ADMIN]: '管理员',
  [UserRole.PARTNER]: '授权合作者',
  [UserRole.USER]: '普通用户'
}; 