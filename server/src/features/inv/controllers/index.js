/**
 * 邀请功能模块控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有邀请相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - invitationController: 邀请管理功能
 *    - userInvitationController: 用户邀请管理功能
 */

const invitationController = require('./invitationController');
const userInvitationController = require('./userInvitationController');

try {
  module.exports = {
    // 邀请管理功能
    ...invitationController,
    
    // 用户邀请管理功能
    ...userInvitationController
  }; 
} catch (error) {
  console.error('邀请控制器加载失败:', error);
  throw error;
} 