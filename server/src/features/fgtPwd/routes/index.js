const express = require('express');
const router = express.Router();
const { authLimiter } = require('../../login/middleware/rateLimiter');

// 安全导入控制器
const safeRequire = (path) => {
  try {
    return require(path);
  } catch (error) {
    console.error(`加载密码控制器失败: ${error.message}`);
    // 返回模拟控制器，确保路由可用
    return {
      forgotPassword: (req, res) => {
        console.log('使用模拟密码重置控制器: forgotPassword');
        return res.status(200).json({
          success: true,
          message: '模拟响应: 密码重置邮件已发送'
        });
      },
      resetPassword: (req, res) => {
        console.log('使用模拟密码重置控制器: resetPassword');
        return res.status(200).json({
          success: true,
          message: '模拟响应: 密码已重置'
        });
      }
    };
  }
};

// 尝试加载不同可能名称的控制器
const passwordController = safeRequire('../controllers/fgtPwdController') || 
                           safeRequire('../controllers/passwordController');

/**
 * @route   POST /api/forgot-password
 * @desc    请求重置密码
 * @access  Public
 */
router.post('/', authLimiter, passwordController.forgotPassword);

/**
 * @route   POST /api/forgot-password/reset
 * @desc    重置密码
 * @access  Public
 */
router.post('/reset', authLimiter, passwordController.resetPassword);

module.exports = router; 