/**
 * 登录功能 - 登录路由模块
 * 
 * 本模块提供用户登录相关的所有API路由，包括认证、会话管理和用户信息服务。
 * 实现了多层次的安全措施，包括请求速率限制、参数验证和错误处理。
 */

const express = require('express');
const router = express.Router();
const controllers = require('../controllers');
const { validateLogin } = require('../middleware/loginValidation');
const { rateLimiter } = require('../middleware/loginRateLimit');
const { authenticateToken } = require('../middleware/loginAuth');
const logger = require('../utils/loginLogger').forModule('ROUTES');

// 记录控制器内容，用于调试
logger.debug('路由加载 - 控制器函数列表: ' + JSON.stringify(Object.keys(controllers)));
logger.debug('getUserInfo 控制器状态: ' + (controllers.getUserInfo ? '已定义' : '未定义'));

/**
 * @route POST /login
 * @desc 用户登录
 * @access Public
 */
router.post('/', 
  rateLimiter({
    windowMs: 60 * 1000, // 1分钟
    max: 5 // 每分钟最多5次请求
  }),
  validateLogin,
  controllers.login
);

/**
 * @route POST /logout
 * @desc 用户登出
 * @access Private
 */
router.post('/logout',
  authenticateToken,
  controllers.logout
);

/**
 * @route GET /current-user
 * @desc 获取当前用户信息
 * @access Private
 */
router.get('/current-user',
  authenticateToken,
  controllers.getUserInfo
);

module.exports = router;
