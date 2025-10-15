/**
 * 用户功能模块 - 状态管理索引
 * 
 * 统一导出用户功能相关的所有状态管理模块
 */

import * as userStore from './user-store';
import * as userAuthStore from './user-auth-store';

export {
  // 用户状态管理
  userStore,
  
  // 用户认证状态管理
  userAuthStore
};

// 导出常用状态和操作
export const {
  useUserStore,
  useUserProfile
} = userStore;

export const {
  useUserAuthStore,
  useUserPermissions
} = userAuthStore; 