/**
 * 管理员邀请功能模块脚本索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员邀请相关脚本
 *    - 提供统一的脚本访问接口
 * 
 * 2. 包含的脚本:
 *    - admInvDb: 数据库检查脚本
 *    - admInvRecords: 邀请记录检查脚本
 *    - admInvCodes: 邀请码检查脚本
 */

const admInvDb = require('./admInvDb');
const admInvRecords = require('./admInvRecords');
const admInvCodes = require('./admInvCodes');

try {
  module.exports = {
    // 数据库检查脚本
    admInvDb,
    
    // 邀请记录检查脚本
    admInvRecords,
    
    // 邀请码检查脚本
    admInvCodes
  }; 
} catch (error) {
  console.error('管理员邀请脚本加载失败:', error);
  throw error;
} 