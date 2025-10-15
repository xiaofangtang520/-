/**
 * 管理员合作伙伴功能模块 - API接口索引
 * 
 * 统一导出管理员合作伙伴功能相关的所有API接口
 */

import admPtnApi from './admPtnApi';

export {
  // 合作伙伴API
  admPtnApi
};

// 导出常用API函数
export const {
  getPartners,
  getPartnerDetails,
  updatePartnerStatus,
  deletePartner
} = admPtnApi;

// 默认导出合作伙伴API
export default admPtnApi; 