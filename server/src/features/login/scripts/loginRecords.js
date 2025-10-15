/**
 * 登录记录修复脚本 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 修复login_records表结构
 *    - 添加缺失的userId列
 *    - 建立正确的外键关系
 * 
 * 2. 执行流程:
 *    - 检查login_records表是否存在
 *    - 检查userId列是否已存在
 *    - 添加userId列
 *    - 将现有user_id数据复制到userId列
 *    - 添加外键约束关联到users表
 * 
 * 3. 执行方式:
 *    - 通过node直接执行此脚本
 *    - 自动连接数据库并执行修复操作
 * 
 * 4. 使用场景:
 *    - 数据库模型更新后的数据迁移
 *    - 修复旧版本中的表结构问题
 */

// 使用安全导入避免循环依赖
function safeRequire(modulePath, fallback = {}) {
  try {
    return require(modulePath);
  } catch (error) {
    console.warn(`导入模块 ${modulePath} 失败: ${error.message}`);
    return fallback;
  }
}

// 加载环境变量
safeRequire('dotenv').config();

// 安全导入其他依赖
const moment = safeRequire('moment', { format: () => new Date().toString() });
const fs = safeRequire('fs', {
  writeFileSync: () => {},
  readFileSync: () => ''
});
const path = safeRequire('path', {
  join: (...args) => args.join('/')
});

const logger = require('../utils/loginLogger').forModule('SCRIPT_RECORDS');

// 导入数据库连接
const { sequelize } = require('../models');

/**
 * 修复login_records表结构，添加userId列
 */
async function fixLoginRecordsTable() {
  try {
    // 检查表是否存在
    const [tables] = await sequelize.query(
      "SHOW TABLES LIKE 'login_records'"
    );
    
    if (tables.length === 0) {
      logger.info('login_records表不存在，请先运行迁移创建表');
      return;
    }
    
    // 检查userId列是否存在
    const [columns] = await sequelize.query(
      "SHOW COLUMNS FROM login_records LIKE 'userId'"
    );
    
    if (columns.length > 0) {
      logger.info('userId列已存在，无需修复');
      return;
    }
    
    // 添加userId列，并设置与user_id相同的值
    await sequelize.query(
      "ALTER TABLE login_records ADD COLUMN userId INT"
    );
    
    logger.info('已添加userId列');
    
    // 从user_id复制数据到userId
    await sequelize.query(
      "UPDATE login_records SET userId = user_id"
    );
    
    logger.info('已将user_id数据复制到userId');
    
    // 添加外键约束
    await sequelize.query(
      "ALTER TABLE login_records ADD CONSTRAINT fk_login_records_user_id FOREIGN KEY (userId) REFERENCES users(id)"
    );
    
    logger.info('修复完成: login_records表现在有userId列和外键约束');
  } catch (error) {
    logger.error('修复login_records表时出错:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 这是脚本代码，仅当直接执行此文件时才运行修复函数
if (require.main === module) {
  fixLoginRecordsTable();
} else {
  // 作为模块导入时，只导出函数而不执行
  module.exports = {
    fixLoginRecordsTable
  };
} 