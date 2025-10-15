/**
 * 管理员模块格式化工具
 */

/**
 * 格式化日期为YYYY-MM-DD格式
 * 
 * @param {Date|string} date - 日期对象或日期字符串
 * @returns {string} 格式化后的日期字符串
 */
const formatDate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  return d.toISOString().split('T')[0];
};

/**
 * 格式化金额为带千分位的货币格式
 * 
 * @param {number} amount - 金额
 * @param {string} currency - 货币符号，默认为¥
 * @returns {string} 格式化后的金额字符串
 */
const formatCurrency = (amount, currency = '¥') => {
  return `${currency}${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`;
};

/**
 * 格式化手机号为隐私保护格式
 * 
 * @param {string} phone - 手机号码
 * @returns {string} 格式化后的手机号码 (例如：138****1234)
 */
const formatPhone = (phone) => {
  if (!phone || phone.length < 11) return phone;
  return `${phone.substring(0, 3)}****${phone.substring(7)}`;
};

module.exports = {
  formatDate,
  formatCurrency,
  formatPhone
}; 