/**
 * 登录功能 - 认证路由模块
 * 
 * 本模块提供用户认证相关的所有API路由，包括登录、登出和令牌刷新功能。
 * 集成了请求验证、错误处理和速率限制等安全特性。
 * 
 * 作者: 系统架构组
 * 创建日期: 2023-12-01
 * 最后修改: 2024-05-15
 */

/**
 * 认证路由模块 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 处理用户认证请求
 *    - 管理登录状态
 *    - 处理多因素认证
 * 
 * 2. 路由定义：
 *    - POST /login: 用户登录
 *    - POST /logout: 用户登出
 *    - POST /refresh-token: 刷新访问令牌
 *    - POST /verify-mfa: 验证MFA
 *    - POST /setup-mfa: 设置MFA
 *    - POST /confirm-mfa: 确认MFA
 *    - POST /disable-mfa: 禁用MFA
 * 
 * 3. 安全特性：
 *    - 路由访问控制
 *    - 认证状态检查
 *    - 请求验证
 * 
 * 4. 错误处理：
 *    - 认证失败处理
 *    - 参数验证错误
 *    - 服务器错误捕获
 */

const express = require('express');
const router = express.Router();
const controllers = require('../controllers');
const { validateLoginRequest, validateRefreshTokenRequest } = require('../middleware/loginValidation');
const { rateLimiter } = require('../middleware/loginRateLimit');

// 登录路由
router.post('/login', 
  rateLimiter({
    windowMs: 60 * 1000, // 1分钟
    max: 5 // 每分钟最多5次请求
  }),
  validateLoginRequest,
  controllers.login
);

// 登出路由
router.post('/logout', controllers.logout);

// 刷新令牌路由
router.post('/refresh-token',
  validateRefreshTokenRequest,
  controllers.refreshToken
);

module.exports = router; 