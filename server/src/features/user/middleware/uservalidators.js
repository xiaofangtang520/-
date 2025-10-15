const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/userError');

/**
 * 验证结果处理中间件
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return next(new AppError(firstError.msg, 400, firstError.param));
  }
  next();
};

/**
 * 用户名验证规则
 */
const usernameValidation = body('username')
  .trim()
  .notEmpty().withMessage('用户名不能为空')
  .isLength({ min: 6, max: 20 }).withMessage('用户名长度必须在6-20个字符之间')
  .isAlphanumeric().withMessage('用户名只能包含字母和数字');

/**
 * 密码验证规则
 */
const passwordValidation = body('password')
  .trim()
  .notEmpty().withMessage('密码不能为空')
  .isLength({ min: 8 }).withMessage('密码长度不能少于8个字符');

/**
 * 邮箱验证规则
 */
const emailValidation = body('email')
  .trim()
  .notEmpty().withMessage('邮箱不能为空')
  .isEmail().withMessage('邮箱格式不正确');

/**
 * 用户资料验证规则
 */
const profileValidation = [
  // 验证昵称
  body('nickname')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('昵称长度必须在2-50个字符之间')
    .matches(/^[\u4e00-\u9fa5a-zA-Z0-9_-]+$/).withMessage('昵称只能包含中文、英文、数字、下划线和连字符'),

  // 验证个人简介
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('个人简介不能超过500个字符'),

  // 验证手机号码
  body('phone')
    .optional()
    .trim()
    .matches(/^1[3-9]\d{9}$/).withMessage('请输入有效的手机号码'),

  validateRequest
];

/**
 * 头像上传验证规则
 */
const avatarValidation = (req, res, next) => {
  if (!req.file) {
    return next(new AppError('请选择要上传的头像文件', 400));
  }

  // 验证文件类型
  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
  if (!allowedTypes.includes(req.file.mimetype)) {
    return next(new AppError('只支持JPG、PNG、GIF格式的图片', 400));
  }

  // 验证文件大小（最大5MB）
  const maxSize = 5 * 1024 * 1024;
  if (req.file.size > maxSize) {
    return next(new AppError('文件大小不能超过5MB', 400));
  }

  next();
};

/**
 * 用户注册验证规则
 */
const registerValidation = [
  usernameValidation,
  emailValidation,
  passwordValidation,
  validateRequest
];

/**
 * 用户登录验证规则
 */
const loginValidation = [
  usernameValidation,
  passwordValidation,
  validateRequest
];

/**
 * 密码重置验证规则
 */
const passwordResetValidation = [
  emailValidation,
  validateRequest
];

module.exports = {
  validateRequest,
  registerValidation,
  loginValidation,
  passwordResetValidation,
  profileValidation,
  avatarValidation
}; 