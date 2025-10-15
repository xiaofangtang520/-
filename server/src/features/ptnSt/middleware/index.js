/**
 * 合作伙伴状态功能模块中间件索引
 * 
 * 本文件负责集中导出所有与合作伙伴状态相关的中间件
 */

const auth = require('./ptnStAuth');

module.exports = {
  // 认证中间件
  auth,
  
  // 认证相关函数
  verifyPartnerToken: auth.verifyPartnerToken,
  checkPartnerStatus: auth.checkPartnerStatus,
  ensureAuthorized: auth.ensureAuthorized
}; 