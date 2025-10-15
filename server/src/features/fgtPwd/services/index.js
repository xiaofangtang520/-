/**
 * 忘记密码功能模块服务索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有忘记密码相关服务
 *    - 提供统一的服务访问接口
 * 
 * 2. 包含的服务:
 *    - emailService: 邮件服务
 */

const emailService = require('./emailService');

try {
  module.exports = {
    // 邮件服务
    ...emailService
  }; 
} catch (error) {
  console.error('忘记密码服务加载失败:', error);
  throw error;
} 