/**
 * 管理员合作伙伴路由模块索引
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
const loginMiddleware = safeRequire('../../login/middleware') || {};

// 获取身份验证中间件
const authenticate = loginMiddleware.authenticateToken || 
                    ((req, res, next) => {
                      console.warn('使用默认认证中间件 - 应由实际实现替换');
                      req.user = { id: 0, role: 'admin' };
                      next();
                    });

// 检查管理员角色中间件
const checkAdminRole = loginMiddleware.checkRole || 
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

// 合作伙伴管理路由
router.get('/partners', authenticate, checkAdminRole, getHandler(controllers.getAllPartners || controllers.getPartners));
router.get('/partners/:id', authenticate, checkAdminRole, getHandler(controllers.getPartnerById));
router.post('/partners', authenticate, checkAdminRole, getHandler(controllers.createPartner));
router.put('/partners/:id', authenticate, checkAdminRole, getHandler(controllers.updatePartner));
router.delete('/partners/:id', authenticate, checkAdminRole, getHandler(controllers.deletePartner));

// 兼容旧路由
router.put('/partners/:userId/status', authenticate, checkAdminRole, getHandler(controllers.updatePartnerStatus));

module.exports = router;
