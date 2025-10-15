/**
 * 登录模块验证工具函数
 * 
 * 提供以下功能：
 * - 用户名验证
 * - 密码验证
 */

'use strict';

const { ValidationError } = require('./errors/loginErrors');

/**
 * 验证用户名
 * @param {string} username - 用户名
 * @param {Object} options - 验证选项
 * @returns {boolean} - 验证结果
 */
const validateUsername = (username, options = {}) => {
  const { 
    minLength = 3, 
    maxLength = 50,
    allowSpecialChars = false,
    throwError = false
  } = options;

  let valid = true;
  let message = '';

  // 验证用户名类型
  if (typeof username !== 'string') {
    valid = false;
    message = '用户名必须是字符串';
  } 
  // 验证用户名长度
  else if (username.length < minLength || username.length > maxLength) {
    valid = false;
    message = `用户名长度必须在${minLength}到${maxLength}个字符之间`;
  }
  // 验证用户名格式（如果不允许特殊字符）
  else if (!allowSpecialChars && !/^[a-zA-Z0-9_\u4e00-\u9fa5]+$/.test(username)) {
    valid = false;
    message = '用户名只能包含字母、数字、下划线和中文字符';
  }

  if (!valid && throwError) {
    throw new ValidationError(message, { field: 'username' });
  }

  return valid;
};

/**
 * 验证密码
 * @param {string} password - 密码
 * @param {Object} options - 验证选项
 * @returns {boolean} - 验证结果
 */
const validatePassword = (password, options = {}) => {
  const { 
    minLength = 6, 
    requireSpecialChar = false,
    requireNumber = false,
    requireUppercase = false,
    throwError = false
  } = options;

  let valid = true;
  let message = '';

  // 验证密码类型
  if (typeof password !== 'string') {
    valid = false;
    message = '密码必须是字符串';
  } 
  // 验证密码长度
  else if (password.length < minLength) {
    valid = false;
    message = `密码长度不能少于${minLength}个字符`;
  }
  // 验证密码是否包含特殊字符
  else if (requireSpecialChar && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    valid = false;
    message = '密码必须包含至少一个特殊字符';
  }
  // 验证密码是否包含数字
  else if (requireNumber && !/\d/.test(password)) {
    valid = false;
    message = '密码必须包含至少一个数字';
  }
  // 验证密码是否包含大写字母
  else if (requireUppercase && !/[A-Z]/.test(password)) {
    valid = false;
    message = '密码必须包含至少一个大写字母';
  }

  if (!valid && throwError) {
    throw new ValidationError(message, { field: 'password' });
  }

  return valid;
};

/**
 * 通用登录验证
 * @param {Object} credentials - 登录凭据
 * @returns {Object} - 验证结果 { valid, errors }
 */
const validateLogin = (credentials) => {
  const errors = [];
  const { username, password } = credentials;

  // 验证用户名
  if (!username || username.trim() === '') {
    errors.push({
      field: 'username',
      message: '用户名不能为空'
    });
  } else if (!validateUsername(username)) {
    errors.push({
      field: 'username',
      message: '用户名格式不正确'
    });
  }

  // 验证密码
  if (!password || password === '') {
    errors.push({
      field: 'password',
      message: '密码不能为空'
    });
  } else if (!validatePassword(password)) {
    errors.push({
      field: 'password',
      message: '密码格式不正确'
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateUsername,
  validatePassword,
  validateLogin
}; 