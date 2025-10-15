/**
 * 仪表盘功能模块 - 组件索引
 * 
 * 统一导出仪表盘功能相关的所有组件
 */

import UserInfoCard from './dashUserInfoCard.vue';
import SystemNotices from './dashSystemNotices.vue';
import BasicLayout from './dashBasicLayout.vue';

export {
  // 用户信息卡片组件
  UserInfoCard,
  
  // 系统通知组件
  SystemNotices,
  
  // 基础布局组件
  BasicLayout
};

// 导出默认组件
export default {
  UserInfoCard,
  SystemNotices,
  BasicLayout
}; 