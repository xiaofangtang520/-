const express = require('express');
const router = express.Router();
const { requestPasswordReset, resetPassword } = require('../controllers/passwordController');
const { passwordResetValidation } = require('../middleware/validators');
const { passwordResetLimiter } = require('../middleware/rateLimiter');

/**
 * @route   POST /api/forgot-password
 * @desc    请求密码重置
 * @access  Public
 */
router.post('/', passwordResetLimiter, passwordResetValidation, requestPasswordReset);

/**
 * @route   POST /api/forgot-password/reset
 * @desc    重置密码
 * @access  Public
 */
router.post('/reset', passwordResetLimiter, passwordResetValidation, resetPassword);

module.exports = router; 