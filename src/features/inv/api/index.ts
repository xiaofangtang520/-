/**
 * 邀请功能模块 - API接口索引
 * 
 * 统一导出邀请功能相关的所有API接口
 */

import invApi from './invApi';

export {
  // 邀请API
  invApi
};

// 导出常用API函数
export const {
  getInvitationRecords,
  createInvitationCode,
  useInvitationCode
} = invApi;

// 默认导出邀请API
export default invApi; 