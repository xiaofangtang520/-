/**
 * 管理员仪表盘路由索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员仪表盘相关路由
 *    - 提供统一的路由访问接口
 * 
 * 2. 包含的路由:
 *    - adminDashboardRoutes: 管理员仪表盘路由
 */

const adminDashboardRoutes = require('./adminDashboardRoutes');

try {
  module.exports = adminDashboardRoutes;
} catch (error) {
  console.error('管理员仪表盘路由加载失败:', error);
  throw error;
} 