/**
 * 邀请功能模块服务索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有邀请相关服务
 *    - 提供统一的服务访问接口
 * 
 * 2. 包含的服务:
 *    - dbService: 数据库服务
 *    - invitationCodeService: 邀请码服务
 */

const db = require('./db');
const dbService = require('./dbService');
const invitationCodeService = require('./invitationCodeService');

try {
  module.exports = {
    // 数据库服务
    ...dbService,
    
    // 邀请码服务
    ...invitationCodeService
  }; 
} catch (error) {
  console.error('邀请服务加载失败:', error);
  throw error;
} 