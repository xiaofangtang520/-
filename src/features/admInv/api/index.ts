/**
 * 管理员邀请功能模块 - API接口索引
 * 
 * 统一导出管理员邀请功能相关的所有API接口
 */

import admInvApi from './admInvApi';

export {
  // 邀请API
  admInvApi
};

// 导出常用API函数
export const {
  getInvitationsList,
  createInvitation,
  revokeInvitation
} = admInvApi;

// 默认导出邀请API
export default admInvApi; 