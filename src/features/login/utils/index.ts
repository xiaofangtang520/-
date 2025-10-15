/**
 * 登录功能模块 - 工具函数索引
 * 
 * 统一导出登录功能相关的所有工具函数
 */

// 导入权限相关工具
import * as loginPermission from './loginPermission';
import * as loginAuth from './loginAuth';

// 导出所有工具函数

// 导出路由工具函数
export * from './loginRouteUtils';

// 导出其他工具函数
export * from './loginAuth';
export * from './loginPermission';
export * from './loginValidator';
export * from './loginModuleLoader';

// 常用权限工具函数直接导出
export const {
  hasPermission,
  getUserRole,
  clearPermission,
  setUserRole
} = loginPermission;

// 常用认证工具函数直接导出
export const {
  getAccessToken,
  getRefreshToken,
  saveAccessToken,
  saveRefreshToken,
  clearAuthTokens,
  isAuthenticated
} = loginAuth; 