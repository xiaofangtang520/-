/**
 * 管理员功能模块脚本索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员相关脚本
 *    - 提供统一的脚本访问接口
 * 
 * 2. 包含的脚本:
 *    - admPassword: 更新管理员密码脚本
 *    - admMigrations: 运行数据库迁移脚本
 *    - admTables: 检查数据表脚本
 *    - admDatabase: 检查数据库脚本
 *    - admAccount: 检查管理员脚本
 */

const admPassword = require('./admPassword');
const admMigrations = require('./admMigrations');
const admTables = require('./admTables');
const admDatabase = require('./admDatabase');
const admAccount = require('./admAccount');

try {
  module.exports = {
    // 更新管理员密码脚本
    admPassword,
    
    // 运行数据库迁移脚本
    admMigrations,
    
    // 检查数据表脚本
    admTables,
    
    // 检查数据库脚本
    admDatabase,
    
    // 检查管理员脚本
    admAccount
  }; 
} catch (error) {
  console.error('管理员脚本加载失败:', error);
  throw error;
} 