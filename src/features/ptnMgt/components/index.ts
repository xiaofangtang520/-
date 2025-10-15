/**
 * 合作伙伴管理功能模块 - 组件索引
 * 
 * 统一导出合作伙伴管理功能相关的所有组件
 */

import PartnerInfo from './ptnMgtPartnerInfo.vue';
import AppCreateDialog from './ptnMgtAppCreateDialog.vue';
import AppList from './ptnMgtAppList.vue';
import AppHeader from './ptnMgtAppHeader.vue';

export {
  // 合作伙伴信息组件
  PartnerInfo,
  
  // 申请创建对话框
  AppCreateDialog,
  
  // 申请列表
  AppList,
  
  // 申请头部
  AppHeader
};

// 默认导出申请列表组件
export default AppList; 