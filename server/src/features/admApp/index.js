/**
 * 应用管理模块入口文件
 */

const appRoutes = require('./routes');

// 导出路由
module.exports = (app) => {
  app.use('/api/admin/app', appRoutes);
}; 