/**
 * 用户功能模块 - API接口索引
 * 
 * 统一导出用户功能相关的所有API接口
 */

import userApi from './userApi';

export {
  // 用户API
  userApi
};

// 导出常用API函数
export const {
  getUserProfile,
  updateUserProfile,
  changePassword,
  getUserSettings,
  updateUserSettings
} = userApi;

// 默认导出用户API
export default userApi; 