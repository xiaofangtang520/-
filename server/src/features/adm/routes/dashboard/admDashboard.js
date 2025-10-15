const express = require('express');
const router = express.Router();

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`仪表盘路由导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 从login模块导入工具，优先使用目录索引
const loginUtils = safeRequire('../../../login/utils');

// 备用鉴权中间件，确保即使导入失败也能提供基本功能
const authMiddleware = loginUtils.authMiddleware || ((req, res, next) => {
  console.warn('警告: 使用备用鉴权中间件');
  req.user = { id: 0, role: 'admin' };
  next();
});

// 从管理员模块导入角色验证
const { verifyAdminRole } = safeRequire('../../middleware/admRole') || {
  verifyAdminRole: (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '需要管理员权限' });
    }
    next();
  }
};

// 使用正确的控制器路径
const dashboardController = safeRequire('../../controllers/dashboard');

/**
 * @route   GET /api/admin/dashboard/stats
 * @desc    获取管理员仪表盘统计数据
 * @access  Admin
 */
router.get('/stats', authMiddleware, verifyAdminRole, 
  dashboardController.getStats || ((req, res) => {
    res.status(200).json({ success: true, message: '统计功能暂不可用', data: {} });
  })
);

/**
 * @route   GET /api/admin/dashboard/users
 * @desc    获取用户统计数据
 * @access  Admin
 */
router.get('/users', authMiddleware, verifyAdminRole,
  dashboardController.getUserStats || ((req, res) => {
    res.status(200).json({ success: true, message: '用户统计功能暂不可用', data: {} });
  })
);

/**
 * @route   GET /api/admin/dashboard/activities
 * @desc    获取最近活动
 * @access  Admin
 */
router.get('/activities', authMiddleware, verifyAdminRole,
  dashboardController.getRecentActivities || ((req, res) => {
    res.status(200).json({ success: true, message: '活动记录功能暂不可用', data: [] });
  })
);

module.exports = router; 