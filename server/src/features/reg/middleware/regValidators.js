const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/regError');
const { checkPasswordStrength } = require('../../login/utils/passwordUtils');
const { 
  InvalidRegisterParamsError, 
  WeakPasswordError 
} = require('../utils/errors/registerErrors');

/**
 * 验证结果处理中间件
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // 获取第一个错误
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
  .isLength({ min: 6, max: 20 }).withMessage('用户名长度必须在6-20个字符之间')
  .isAlphanumeric().withMessage('用户名只能包含字母和数字');

/**
 * 邮箱验证规则
 */
const emailValidation = body('email')
  .trim()
  .notEmpty().withMessage('邮箱不能为空')
  .isEmail().withMessage('请输入有效的电子邮件地址');

/**
 * 密码验证规则
 */
const passwordValidation = body('password')
  .isLength({ min: 8 }).withMessage('密码长度不能少于8个字符');

/**
 * 邀请码验证规则(兼容两种参数名)
 */
const invitationCodeValidation = [
  body('invitationCode')
    .optional()
    .trim()
    .isLength({ min: 8, max: 16 }).withMessage('邀请码长度必须在8-16个字符之间')
    .isAlphanumeric().withMessage('邀请码只能包含字母和数字'),
  
  body('inviteCode')
    .optional()
    .trim()
    .isLength({ min: 8, max: 16 }).withMessage('邀请码长度必须在8-16个字符之间')
    .isAlphanumeric().withMessage('邀请码只能包含字母和数字')
];

/**
 * 用户注册验证规则
 */
const registerValidation = [
  usernameValidation,
  emailValidation,
  passwordValidation,
  invitationCodeValidation,
  validateRequest
];

/**
 * 注册请求验证中间件
 * 
 * 验证注册请求的参数格式和内容
 */
const validateRegisterRequest = (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const errors = [];

    // 检查用户名
    if (!username) {
      errors.push({
        field: 'username',
        message: '用户名是必填项'
      });
    } else if (typeof username !== 'string') {
      errors.push({
        field: 'username',
        message: '用户名必须是字符串'
      });
    } else if (username.length < 6 || username.length > 20) {
      errors.push({
        field: 'username',
        message: '用户名长度必须在6-20个字符之间'
      });
    } else if (!/^[a-zA-Z0-9]+$/.test(username)) {
      errors.push({
        field: 'username',
        message: '用户名只能包含字母和数字'
      });
    }

    // 检查邮箱
    if (!email) {
      errors.push({
        field: 'email',
        message: '邮箱是必填项'
      });
    } else if (typeof email !== 'string') {
      errors.push({
        field: 'email',
        message: '邮箱必须是字符串'
      });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push({
        field: 'email',
        message: '请输入有效的电子邮件地址'
      });
    }

    // 检查密码
    if (!password) {
      errors.push({
        field: 'password',
        message: '密码是必填项'
      });
    } else if (typeof password !== 'string') {
      errors.push({
        field: 'password',
        message: '密码必须是字符串'
      });
    } else if (password.length < 8) {
      errors.push({
        field: 'password',
        message: '密码长度不能少于8个字符'
      });
    } else {
      // 检查密码强度
      const strengthCheck = checkPasswordStrength(password);
      if (!strengthCheck.isValid) {
        throw new WeakPasswordError('密码强度不足，请使用更强的密码', {
          minLength: 8,
          requiresSpecialChars: true,
          requiresNumbers: true,
          requiresUppercase: true
        });
      }
    }

    // 检查邀请码（如果提供）
    const { invitationCode, inviteCode } = req.body;
    const actualInvitationCode = invitationCode || inviteCode;
    
    if (actualInvitationCode !== undefined && actualInvitationCode !== null) {
      if (typeof actualInvitationCode !== 'string') {
        errors.push({
          field: 'invitationCode',
          message: '邀请码必须是字符串'
        });
      } else if (actualInvitationCode.length < 8 || actualInvitationCode.length > 16) {
        errors.push({
          field: 'invitationCode',
          message: '邀请码长度必须在8-16个字符之间'
        });
      } else if (!/^[a-zA-Z0-9]+$/.test(actualInvitationCode)) {
        errors.push({
          field: 'invitationCode',
          message: '邀请码只能包含字母和数字'
        });
      }
    }

    // 如果有错误，抛出异常
    if (errors.length > 0) {
      throw new InvalidRegisterParamsError('注册参数验证失败', errors);
    }

    // 验证通过
    next();
  } catch (error) {
    // 如果是已知错误类型，直接传递
    if (error instanceof WeakPasswordError || 
        error instanceof InvalidRegisterParamsError) {
      return next(error);
    }
    
    // 未知错误转换为注册参数错误
    next(new InvalidRegisterParamsError('验证请求时发生错误', [{
      field: 'general',
      message: error.message
    }]));
  }
};

/**
 * 验证邮箱验证请求
 * 
 * 检查验证码和用户ID是否存在
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const validateEmailVerificationRequest = (req, res, next) => {
  try {
    const { userId, verificationCode } = req.body;
    const errors = [];
    
    if (!userId) {
      errors.push({
        field: 'userId',
        message: '用户ID是必填项'
      });
    }
    
    if (!verificationCode) {
      errors.push({
        field: 'verificationCode',
        message: '验证码是必填项'
      });
    } else if (!/^\d{6}$/.test(verificationCode)) {
      errors.push({
        field: 'verificationCode',
        message: '验证码必须是6位数字'
      });
    }
    
    if (errors.length > 0) {
      throw new InvalidRegisterParamsError('邮箱验证参数验证失败', errors);
    }
    
    next();
  } catch (error) {
    if (error instanceof InvalidRegisterParamsError) {
      return next(error);
    }
    
    next(new InvalidRegisterParamsError('验证邮箱验证请求时发生错误', [{
      field: 'general',
      message: error.message
    }]));
  }
};

module.exports = {
  validateRequest,
  registerValidation,
  emailValidation,
  validateRegisterRequest,
  validateEmailVerificationRequest
}; 