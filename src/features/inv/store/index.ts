/**
 * 邀请功能模块 - 状态管理索引
 * 
 * 统一导出邀请功能相关的所有状态管理模块
 */

import * as invitationStore from './invitation-store';

export {
  // 邀请状态管理
  invitationStore
};

// 导出常用状态和操作
export const {
  useInvitationStore,
  useInvitationRecords
} = invitationStore;

// 默认导出邀请状态管理
export default invitationStore; 