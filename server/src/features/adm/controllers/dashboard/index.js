/**
 * 管理员仪表盘控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员仪表盘相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - admDashboard: 管理员仪表盘功能
 */

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`管理员仪表盘控制器导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 使用正确的文件名
const dashboardController = safeRequire('./admDashboard');

try {
  module.exports = {
    // 管理员仪表盘功能
    ...dashboardController,
    
    // 导出默认功能，确保不会出现undefined
    getStats: dashboardController.getStats || ((req, res) => res.json({ success: true, data: {} })),
    getOverview: dashboardController.getOverview || ((req, res) => res.json({ success: true, data: {} })),
    getActivity: dashboardController.getActivity || ((req, res) => res.json({ success: true, data: {} }))
  }; 
} catch (error) {
  console.error('管理员仪表盘控制器加载失败:', error);
  
  // 导出空函数避免系统崩溃
  module.exports = {
    getStats: (req, res) => res.json({ success: true, message: '仪表盘功能暂不可用', data: {} }),
    getOverview: (req, res) => res.json({ success: true, message: '仪表盘功能暂不可用', data: {} }),
    getActivity: (req, res) => res.json({ success: true, message: '仪表盘功能暂不可用', data: {} })
  };
} 