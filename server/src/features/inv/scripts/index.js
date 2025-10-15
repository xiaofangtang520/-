/**
 * 邀请功能模块脚本索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有邀请相关脚本
 *    - 提供统一的脚本访问接口
 * 
 * 2. 包含的脚本:
 *    - invStatus: 修复邀请状态脚本
 *    - invAssociation: 修复模型关联脚本
 *    - invGenerator: 生成邀请码脚本
 *    - invTables: 修复邀请表脚本
 *    - invCode: 创建邀请码脚本
 *    - invApiTest: API测试脚本
 */

const invStatus = require('./invStatus');
const invAssociation = require('./invAssociation');
const invGenerator = require('./invGenerator');
const invTables = require('./invTables');
const invCode = require('./invCode');
const invApiTest = require('./invApiTest');

try {
  module.exports = {
    // 修复邀请状态脚本
    invStatus,
    
    // 修复模型关联脚本
    invAssociation,
    
    // 生成邀请码脚本
    invGenerator,
    
    // 修复邀请表脚本
    invTables,
    
    // 创建邀请码脚本
    invCode,
    
    // API测试脚本
    invApiTest
  }; 
} catch (error) {
  console.error('邀请脚本加载失败:', error);
  throw error;
} 