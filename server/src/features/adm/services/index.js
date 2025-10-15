/**
 * 管理员功能模块服务索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员相关服务
 *    - 提供统一的服务访问接口
 * 
 * 2. 包含的服务:
 *    - dbService: 数据库服务
 *    - adminAccountService: 管理员账户服务
 */

const dbService = require('./admDb');
const adminAccountService = require('./admAccount');

try {
  module.exports = {
    // 数据库服务
    ...dbService,
    
    // 管理员账户服务
    ...adminAccountService
  }; 
} catch (error) {
  console.error('管理员服务加载失败:', error);
  throw error;
} 