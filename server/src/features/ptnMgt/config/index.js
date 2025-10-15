/**
 * 合作伙伴管理模块配置索引
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试导入数据库配置
const dbConfig = safeRequire('../../admPtn/utils/admPtnDb');

// 默认数据库配置
const defaultDbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3308,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'partner_management',
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,
  connectTimeout: parseInt(process.env.DB_CONNECT_TIMEOUT, 10) || 10000,
  waitForConnections: true,
  queueLimit: 0,
  charset: 'utf8mb4'
};

// 导出配置
module.exports = {
  // 数据库配置
  db: dbConfig.db || defaultDbConfig,
  
  // 分页配置
  pagination: dbConfig.pagination || {
    defaultLimit: 10,
    maxLimit: 100
  },
  
  // 导出原始配置对象供直接访问
  dbConfig: dbConfig.db || defaultDbConfig
}; 