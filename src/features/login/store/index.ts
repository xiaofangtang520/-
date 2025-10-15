/**
 * 登录功能模块 - 状态管理索引
 * 
 * 统一导出登录功能相关的所有状态管理
 */

import { useCommonAuthStore } from './loginAuthStore';
import { useLoginStore } from './loginStore';

export {
  // 通用认证状态管理
  useCommonAuthStore,
  
  // 登录状态管理
  useLoginStore
};

export * from './loginStore'
export * from './loginAuthStore' 