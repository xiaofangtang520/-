/**
 * 管理员功能模块控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - admAdmin: 管理员基本功能
 *    - admLog: 日志管理功能
 *    - admSettings: 设置管理功能
 *    - dashboard: 仪表盘功能
 */

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`管理员控制器导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 使用正确的文件名进行导入
const admAdmin = safeRequire('./admAdmin');
const admLog = safeRequire('./admLog');
const admSettings = safeRequire('./admSettings');
const dashboard = safeRequire('./dashboard');

try {
  module.exports = {
    // 管理员基本功能
    ...admAdmin,
    
    // 兼容性导出 - 为了支持旧代码
    getDashboardStats: admAdmin.getDashboardStats || (() => {}),
    getSystemNotices: admAdmin.getSystemNotices || (() => {}),
    createSystemNotice: admAdmin.createSystemNotice || (() => {}),
    updateSystemNotice: admAdmin.updateSystemNotice || (() => {}),
    deleteSystemNotice: admAdmin.deleteSystemNotice || (() => {}),
    
    // 日志管理功能
    ...admLog,
    
    // 设置管理功能
    ...admSettings,
    
    // 仪表盘功能
    dashboard
  }; 
} catch (error) {
  console.error('管理员控制器加载失败:', error);
  
  // 导出空函数避免系统崩溃
  module.exports = {
    getDashboardStats: (req, res) => res.status(200).json({ success: true, message: '控制器未加载' }),
    getSystemNotices: (req, res) => res.status(200).json({ success: true, data: [] }),
    createSystemNotice: (req, res) => res.status(200).json({ success: false, message: '控制器未加载' }),
    updateSystemNotice: (req, res) => res.status(200).json({ success: false, message: '控制器未加载' }),
    deleteSystemNotice: (req, res) => res.status(200).json({ success: false, message: '控制器未加载' })
  };
} 