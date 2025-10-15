/**
 * 注册路由
 * 定义注册相关的路由端点
 */

const express = require('express');
const router = express.Router();
const registerController = require('../controllers/registerController');
const { validateRegisterRequest, validateEmailVerificationRequest } = require('../middleware/validators');
const { registerLimiter, emailVerificationLimiter } = require('../middleware/rateLimiter');
const { handleRegisterErrors, catchRegisterAsync } = require('../middleware/error-handler');

/**
 * @route   POST /api/register
 * @desc    用户注册
 * @access  Public
 */
router.post('/', registerLimiter, validateRegisterRequest, catchRegisterAsync(registerController.register));

/**
 * @route   POST /api/register/verify-email
 * @desc    验证邮箱
 * @access  Public
 */
router.post('/verify-email', emailVerificationLimiter, validateEmailVerificationRequest, catchRegisterAsync(registerController.verifyEmail));

// 错误处理中间件必须在最后定义
router.use(handleRegisterErrors);

module.exports = router; 