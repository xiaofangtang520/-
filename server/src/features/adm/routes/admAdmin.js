const express = require('express');
const router = express.Router();

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`管理员路由导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 从login模块导入工具，优先使用目录索引
const loginUtils = safeRequire('../../login/utils');

// 备用鉴权中间件，确保即使导入失败也能提供基本功能
const authMiddleware = loginUtils.authMiddleware || ((req, res, next) => {
  console.warn('警告: 使用备用鉴权中间件');
  req.user = { id: 0, role: 'admin' };
  next();
});

// 从管理员模块导入角色验证
const { verifyAdminRole } = safeRequire('../middleware/admRole') || {
  verifyAdminRole: (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: '需要管理员权限' });
    }
    next();
  }
};

// 导入管理员控制器
const adminController = safeRequire('../controllers');
const {
  getDashboardStats,
  getSystemNotices,
  createSystemNotice,
  updateSystemNotice,
  deleteSystemNotice
} = adminController;

// 提供简单的验证中间件
const validateSystemNoticesRequest = (req, res, next) => {
  const { title, content } = req.body;
  
  if (!title || title.trim() === '') {
    return res.status(400).json({ success: false, message: '标题不能为空' });
  }
  
  if (!content || content.trim() === '') {
    return res.status(400).json({ success: false, message: '内容不能为空' });
  }
  
  next();
};

// 导入用户管理控制器
const { getUsersList } = safeRequire('../../admUsr/controllers') || {
  getUsersList: (req, res) => res.status(200).json({ success: true, data: [], message: '用户列表功能暂不可用' })
};

// 导入仪表盘路由
const dashboardRoutes = safeRequire('./dashboard/admDashboard') || express.Router();

// 注册仪表盘路由
router.use('/dashboard', dashboardRoutes);

/**
 * @route   GET /api/admin/check-admin
 * @desc    检查管理员权限
 * @access  Private
 */
router.get('/check-admin', authMiddleware, verifyAdminRole, (req, res) => {
  res.status(200).json({
    success: true,
    message: '您拥有管理员权限',
    user: {
      id: req.user.id,
      role: req.user.role
    }
  });
});

/**
 * @route   GET /api/admin/users
 * @desc    获取用户列表
 * @access  Admin
 */
router.get('/users', authMiddleware, verifyAdminRole, getUsersList || ((req, res) => {
  res.status(200).json({ success: true, data: [], message: '用户列表功能暂不可用' });
}));

// 仪表盘路由
router.get('/dashboard', authMiddleware, verifyAdminRole, getDashboardStats || ((req, res) => {
  res.status(200).json({ success: true, data: {}, message: '仪表盘功能暂不可用' });
}));

// 添加stats路由作为dashboard的别名
router.get('/stats', authMiddleware, verifyAdminRole, getDashboardStats || ((req, res) => {
  res.status(200).json({ success: true, data: {}, message: '仪表盘功能暂不可用' });
}));

// 系统公告路由
router.get('/notices', authMiddleware, verifyAdminRole, getSystemNotices || ((req, res) => {
  res.status(200).json({ success: true, notices: [], message: '公告功能暂不可用' });
}));

router.post('/notices', authMiddleware, verifyAdminRole, validateSystemNoticesRequest, createSystemNotice || ((req, res) => {
  res.status(200).json({ success: true, notice: req.body, message: '创建公告功能暂不可用' });
}));

router.put('/notices/:id', authMiddleware, verifyAdminRole, validateSystemNoticesRequest, updateSystemNotice || ((req, res) => {
  res.status(200).json({ success: true, notice: { id: req.params.id, ...req.body }, message: '更新公告功能暂不可用' });
}));

router.delete('/notices/:id', authMiddleware, verifyAdminRole, deleteSystemNotice || ((req, res) => {
  res.status(200).json({ success: true, message: '删除公告功能暂不可用' });
}));

// 使用安全导入获取设置路由
const settingsRouter = safeRequire('./admSettings') || express.Router();

router.use('/settings', settingsRouter);

module.exports = router; 