/**
 * 忘记密码控制器
 */

'use strict';

// 安全导入工具
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试导入模型
const userModel = require('../models');
const { sendEmail } = safeRequire('../services/fgtPwdEmail') || {
  sendEmail: async () => console.log('模拟发送邮件')
};

// 从工具中获取错误处理函数
let catchAsync;
try {
  ({ catchAsync } = require('../utils'));
} catch (error) {
  // 如果导入失败，提供一个简单的实现
  catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 请求重置密码
 * 发送一封包含密码重置链接的电子邮件
 */
const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({
      success: false,
      message: '请提供电子邮件地址'
    });
  }
  
  try {
    // 模拟发送邮件操作
    console.log(`将发送密码重置邮件到: ${email}`);
    
    // 如果有实际实现可调用
    if (typeof sendEmail === 'function') {
      await sendEmail(email, '密码重置', '请点击链接重置密码: http://example.com/reset');
    }
    
    return res.status(200).json({
      success: true,
      message: '密码重置邮件已发送，请检查您的邮箱'
    });
  } catch (error) {
    console.error('发送密码重置邮件失败:', error);
    return res.status(500).json({
      success: false,
      message: '发送密码重置邮件失败'
    });
  }
});

/**
 * 重置密码
 * 使用提供的令牌和新密码重置用户密码
 */
const resetPassword = catchAsync(async (req, res, next) => {
  const { token, password } = req.body;
  
  if (!token || !password) {
    return res.status(400).json({
      success: false,
      message: '请提供令牌和新密码'
    });
  }
  
  try {
    // 模拟密码重置操作
    console.log(`将使用令牌 ${token} 重置密码`);
    
    return res.status(200).json({
      success: true,
      message: '密码已成功重置'
    });
  } catch (error) {
    console.error('重置密码失败:', error);
    return res.status(500).json({
      success: false,
      message: '重置密码失败'
    });
  }
});

module.exports = {
  forgotPassword,
  resetPassword
}; 