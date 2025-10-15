/**
 * 合作伙伴申请功能模块 - API接口索引
 * 
 * 统一导出合作伙伴申请功能相关的所有API接口
 */

import ptnAppApi from './ptnAppApi';
import { httpPartner } from './ptnAppHttp';

// 导出合作伙伴申请API
export {
  // 合作伙伴应用API
  ptnAppApi,
  
  // 合作伙伴HTTP客户端
  httpPartner
};

// 为组件使用导出http
export const http = httpPartner;

// 默认导出合作伙伴API
export default ptnAppApi; 