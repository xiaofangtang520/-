/**
 * 合作伙伴申请功能模块 - 组件索引
 * 
 * 统一导出合作伙伴申请功能相关的所有组件
 */

import SubmitSuccessInfo from './ptnAppSubmitSuccess.vue';
import ExistingApplicationInfo from './ptnAppExistingInfo.vue';
import PartnerAlreadyInfo from './ptnAppAlreadyInfo.vue';
import PartnerApplicationForm from './ptnAppForm.vue';

export {
  // 提交成功信息组件
  SubmitSuccessInfo,
  
  // 已有申请信息组件
  ExistingApplicationInfo,
  
  // 已是伙伴信息组件
  PartnerAlreadyInfo,
  
  // 伙伴申请表单组件
  PartnerApplicationForm
};

// 默认导出伙伴申请表单组件
export default PartnerApplicationForm; 