/**
 * 管理员模块验证工具
 */

/**
 * 验证手机号码格式
 * 
 * @param {string} phone - 手机号码
 * @returns {boolean} 是否是有效的手机号码
 */
const isValidPhone = (phone) => {
  return /^1[3-9]\d{9}$/.test(phone);
};

/**
 * 验证电子邮箱格式
 * 
 * @param {string} email - 电子邮箱
 * @returns {boolean} 是否是有效的电子邮箱
 */
const isValidEmail = (email) => {
  return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
};

/**
 * 验证密码强度
 * 要求至少8位，包含大小写字母和数字
 * 
 * @param {string} password - 密码
 * @returns {boolean} 是否是有效的密码
 */
const isStrongPassword = (password) => {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password);
};

/**
 * 验证身份证号码
 * 
 * @param {string} idCard - 身份证号码
 * @returns {boolean} 是否是有效的身份证号码
 */
const isValidIdCard = (idCard) => {
  return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard);
};

module.exports = {
  isValidPhone,
  isValidEmail,
  isStrongPassword,
  isValidIdCard
}; 