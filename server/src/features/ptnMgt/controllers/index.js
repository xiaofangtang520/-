/**
 * 合作伙伴管理功能模块控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有合作伙伴管理相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - applicationController: 申请管理功能
 *    - partnerStatusController: 合作伙伴状态管理功能
 */

const applicationController = require('./ptnMgtApp');
const partnerStatusController = require('./ptnMgtStatus');

try {
  module.exports = {
    // 申请管理功能
    ...applicationController,
    
    // 合作伙伴状态管理功能
    ...partnerStatusController
  }; 
} catch (error) {
  console.error('合作伙伴管理控制器加载失败:', error);
  throw error;
} 