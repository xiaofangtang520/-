/**
 * 合作伙伴管理功能模块 - API接口索引
 * 
 * 统一导出合作伙伴管理功能相关的所有API接口
 */

import ptnMgtAppApi from './ptnMgtAppApi';
import ptnMgtApi from './ptnMgtApi';
import ptnMgtPartnerApi from './ptnMgtPartnerApi';

export {
  // 申请API
  applicationApi,
  
  // 管理API
  managementApi,
  
  // 合作伙伴API
  partnerApi
};

// 导出常用API函数
export const {
  getPartnerApplications,
  updateApplicationStatus
} = applicationApi;

export const {
  getPartnerList,
  updatePartnerStatus
} = managementApi;

// 默认导出所有API
export default {
  applicationApi,
  managementApi,
  partnerApi
}; 