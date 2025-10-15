/**
 * 通知功能路由索引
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

// 导入控制器和错误处理工具
const notcController = safeRequire('../controllers/notcNotices');
const utils = safeRequire('../utils');
const errorUtils = safeRequire('../utils/errors');
const loginUtils = safeRequire('../../login/utils');
const loginMiddleware = safeRequire('../../login/middleware');

// 获取可选认证中间件
const optionalAuth = loginMiddleware.optionalAuth || 
                    loginUtils?.loginToken?.optionalAuthMiddleware || 
                    ((req, res, next) => {
                      console.warn('使用默认可选认证中间件');
                      next();
                    });

// 错误处理中间件
const handleNoticeErrors = errorUtils.handleNoticeError || 
                          ((err, req, res, next) => {
                            console.error('通知错误:', err);
                            res.status(500).json({
                              success: false,
                              message: err.message || '通知服务器错误'
                            });
                          });

// 默认控制器方法
const defaultController = {
  getSystemNotices: (req, res) => {
    console.warn('使用默认通知列表功能');
    res.json({ success: true, data: [] });
  },
  getUnreadNoticeCount: (req, res) => {
    console.warn('使用默认未读通知计数功能');
    res.json({ success: true, count: 0 });
  },
  markNoticeAsRead: (req, res) => {
    console.warn('使用默认标记通知已读功能');
    res.json({ success: true });
  },
  markAllNoticesAsRead: (req, res) => {
    console.warn('使用默认标记所有通知已读功能');
    res.json({ success: true });
  }
};

// 获取有效的控制器方法
const controller = {
  getSystemNotices: notcController.getSystemNotices || defaultController.getSystemNotices,
  getUnreadNoticeCount: notcController.getUnreadNoticeCount || defaultController.getUnreadNoticeCount,
  markNoticeAsRead: notcController.markNoticeAsRead || defaultController.markNoticeAsRead,
  markAllNoticesAsRead: notcController.markAllNoticesAsRead || defaultController.markAllNoticesAsRead
};

// 路由定义
router.get('/notices', optionalAuth, controller.getSystemNotices);
router.get('/notices/unread/count', optionalAuth, controller.getUnreadNoticeCount);
router.post('/notices/:id/read', optionalAuth, controller.markNoticeAsRead);
router.post('/notices/read-all', optionalAuth, controller.markAllNoticesAsRead);

// 使用错误处理中间件 - 注意位置在路由定义之后
router.use((err, req, res, next) => {
  if (typeof handleNoticeErrors === 'function') {
    handleNoticeErrors(err, req, res, next);
  } else {
    console.error('通知错误处理函数不可用:', err);
    res.status(500).json({
      success: false,
      message: '通知服务器错误'
    });
  }
});

module.exports = router; 