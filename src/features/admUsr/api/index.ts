/**
 * 管理员用户功能模块 - API接口索引
 * 
 * 统一导出管理员用户功能相关的所有API接口
 */

import admUsrApi from './admUsrApi';
import * as httpAdmin from './admUsrHttp';

export {
  // 用户API
  admUsrApi,
  
  // HTTP管理员服务
  httpAdmin
};

// 导出常用API函数
export const {
  getUserList,
  updateUserStatus,
  deleteUser
} = admUsrApi;

// 默认导出用户API
export default admUsrApi; 