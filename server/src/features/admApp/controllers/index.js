/**
 * 应用管理控制器导出文件
 */

const admAppList = require('./admAppList');
const admAppCRUD = require('./admAppCRUD');

// 导出所有控制器
module.exports = {
  // 应用列表相关控制器
  getAllApps: admAppList.getAllApps,
  getRecommendedApps: admAppList.getRecommendedApps,
  getAppsByCategory: admAppList.getAppsByCategory,
  
  // 应用CRUD相关控制器
  getAppById: admAppCRUD.getAppById,
  createApp: admAppCRUD.createApp,
  updateApp: admAppCRUD.updateApp,
  deleteApp: admAppCRUD.deleteApp
}; 