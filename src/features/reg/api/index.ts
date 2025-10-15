/**
 * 注册功能模块 - API接口索引
 * 
 * 统一导出注册功能相关的所有API接口
 */

import regApi from './regApi';

export {
  // 注册API
  regApi
};

// 导出常用API函数
export const {
  registerUser,
  checkUsernameAvailability,
  checkEmailAvailability,
  validateInvitationCode
} = regApi;

// 默认导出注册API
export default regApi; 