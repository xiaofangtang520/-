/**
 * 管理员用户路由模块索引
 */

'use strict';

const express = require('express');
const router = express.Router();

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 导入控制器和中间件
const controllers = safeRequire('../controllers');
const adminMiddleware = safeRequire('../middleware/admUsrRole') || {};
const loginMiddleware = safeRequire('../../login/middleware') || {};

// 获取身份验证中间件
const authenticate = loginMiddleware.authenticateToken || 
                    ((req, res, next) => {
                      console.warn('使用默认认证中间件 - 应由实际实现替换');
                      req.user = { id: 0, role: 'anonymous' };
                      next();
                    });

// 获取角色验证中间件
const verifyAdmin = adminMiddleware.verifyAdminRole || 
                  ((req, res, next) => {
                    if (!req.user || req.user.role !== 'admin') {
                      return res.status(403).json({
                        success: false,
                        message: '需要管理员权限'
                      });
                    }
                    next();
                  });

// 默认处理程序，当控制器未找到时使用
const defaultHandler = (req, res) => {
  res.status(501).json({
    success: false,
    message: '功能尚未实现'
  });
};

// 获取合适的控制器函数，如果不存在则使用默认处理程序
const getHandler = (controllerFn) => controllerFn || defaultHandler;

// 用户管理路由
router.get('/users', authenticate, verifyAdmin, getHandler(controllers.getUsersList));
router.post('/users/fix-profiles', authenticate, verifyAdmin, getHandler(controllers.fixUserProfiles));
router.delete('/users/:userId', authenticate, verifyAdmin, getHandler(controllers.deleteUser));
router.put('/users/:userId/role', authenticate, verifyAdmin, getHandler(controllers.updateUserRole));

// 兼容旧路由
router.get('/', authenticate, verifyAdmin, getHandler(controllers.getUsersList));

module.exports = router;
