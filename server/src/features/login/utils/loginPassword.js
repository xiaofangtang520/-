/**
 * 密码工具 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 密码加密与验证
 *    - 密码强度检查
 *    - 密码安全策略管理
 * 
 * 2. 核心方法:
 *    - hashPassword: 对密码进行安全的哈希处理
 *    - verifyPassword: 验证密码与哈希值是否匹配
 *    - checkPasswordStrength: 评估密码强度
 *    - validatePasswordPolicy: 验证密码是否符合安全策略
 * 
 * 3. 安全特性:
 *    - 使用bcrypt进行密码哈希
 *    - 可配置的盐轮数(SALT_ROUNDS)
 *    - 基本的密码强度评估
 * 
 * 4. 实现特点:
 *    - 异步密码处理
 *    - 可配置的密码策略
 *    - 详细的错误日志记录
 */

const bcrypt = require('bcryptjs');
const logger = require('./loginLogger').forModule('UTILS_PASSWORD');

// 导入密码配置
const passwordConfig = require('../config/loginPassword');

/**
 * 密码加密轮数 - 安全性与性能的平衡
 * 建议12轮以上，数字越大越安全但性能越低
 */
const SALT_ROUNDS = passwordConfig.hash.saltRounds || 12;

/**
 * 对密码进行哈希处理
 * @param {string} password 原始密码
 * @returns {Promise<string>} 哈希后的密码
 */
const hashPassword = async (password) => {
  try {
    // 生成盐
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    // 使用盐对密码进行哈希
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch (error) {
    logger.error('密码哈希错误: ' + error.message);
    logger.logError(error);
    throw new Error('密码加密失败');
  }
};

/**
 * 验证密码是否匹配
 * @param {string} password 输入的原始密码
 * @param {string} hashedPassword 数据库中存储的哈希密码
 * @returns {Promise<boolean>} 是否匹配
 */
const verifyPassword = async (password, hashedPassword) => {
  try {
    // 比较输入的密码和哈希密码是否匹配
    const isMatch = await bcrypt.compare(password, hashedPassword);
    return isMatch;
  } catch (error) {
    logger.error('密码验证错误: ' + error.message);
    logger.logError(error);
    throw new Error('密码验证失败');
  }
};

/**
 * 检查密码强度
 * @param {string} password 待检查的密码
 * @returns {Object} 密码强度检查结果
 */
const checkPasswordStrength = (password) => {
  const rules = passwordConfig.rules;
  
  // 检查长度
  const hasMinLength = password.length >= rules.minLength;
  const hasMaxLength = password.length <= rules.maxLength;
  
  // 检查大小写、数字和特殊字符
  const hasUppercase = rules.requireUppercase ? /[A-Z]/.test(password) : true;
  const hasLowercase = rules.requireLowercase ? /[a-z]/.test(password) : true;
  const hasNumbers = rules.requireNumbers ? /\d/.test(password) : true;
  const hasSpecial = rules.requireSpecialChars ? 
    new RegExp(`[${rules.allowedSpecialChars}]`).test(password) : true;
  
  // 计算强度分数 (0-5)
  let score = 0;
  if (hasMinLength) score++;
  if (hasUppercase) score++;
  if (hasLowercase) score++;
  if (hasNumbers) score++;
  if (hasSpecial) score++;
  
  // 确定强度级别
  let strength = '极弱';
  if (score === 5) strength = '极强';
  else if (score === 4) strength = '强';
  else if (score === 3) strength = '中等';
  else if (score === 2) strength = '弱';
  
  // 是否符合全部要求
  const isValid = hasMinLength && hasMaxLength && 
    hasUppercase && hasLowercase && 
    hasNumbers && hasSpecial;
  
  return {
    score,
    strength,
    isValid,
    feedback: {
      hasMinLength,
      hasMaxLength,
      hasUppercase,
      hasLowercase,
      hasNumbers,
      hasSpecial
    }
  };
};

/**
 * 验证密码是否符合安全策略
 * @param {string} password 待验证的密码
 * @returns {Object} 验证结果，包含是否有效和反馈信息
 */
const validatePasswordPolicy = (password) => {
  const strength = checkPasswordStrength(password);
  
  // 如果配置了regex，优先使用
  if (passwordConfig.rules.complexityRegex) {
    const regex = new RegExp(passwordConfig.rules.complexityRegex);
    const matchesRegex = regex.test(password);
    
    if (!matchesRegex) {
      return {
        isValid: false,
        message: '密码不符合复杂度要求',
        details: strength.feedback
      };
    }
  }
  
  if (!strength.isValid) {
    return {
      isValid: false,
      message: '密码不符合强度要求',
      details: strength.feedback
    };
  }
  
  return {
    isValid: true,
    message: '密码符合安全策略',
    details: strength.feedback
  };
};

module.exports = {
  hashPassword,
  verifyPassword,
  checkPasswordStrength,
  validatePasswordPolicy,
  SALT_ROUNDS,
  config: passwordConfig
}; 