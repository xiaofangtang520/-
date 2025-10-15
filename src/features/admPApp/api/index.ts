/**
 * 管理员合作伙伴申请功能模块 - API接口索引
 * 
 * 统一导出管理员合作伙伴申请功能相关的所有API接口
 */

import admPAppApi from './admPAppApi';

export {
  // 申请API
  admPAppApi
};

// 导出常用API函数
export const {
  getApplications,
  getApplicationDetails,
  updateApplicationStatus,
  deleteApplication
} = admPAppApi;

// 默认导出申请API
export default admPAppApi; 