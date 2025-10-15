/**
 * 登录功能 - 令牌路由模块
 * 
 * 本模块提供令牌管理相关的API路由，包括刷新、验证和撤销令牌。
 */

const express = require('express');
const router = express.Router();
const controllers = require('../controllers');

/**
 * @route POST /refresh
 * @desc 刷新访问令牌
 * @access Public (require refresh token)
 */
router.post('/refresh', controllers.refreshToken);

/**
 * @route GET /verify
 * @desc 验证令牌有效性
 * @access Public
 */
router.get('/verify', controllers.verifyToken);

/**
 * @route POST /revoke
 * @desc 撤销令牌
 * @access Private
 */
router.post('/revoke', controllers.revokeToken);

module.exports = router; 