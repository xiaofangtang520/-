/**
 * 管理员模块辅助函数
 */

/**
 * 生成指定长度的随机字符串
 * 
 * @param {number} length - 字符串长度
 * @returns {string} 随机字符串
 */
const generateRandomString = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * 延迟执行函数
 * 
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise} Promise对象
 */
const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * 判断对象是否为空
 * 
 * @param {Object} obj - 要检查的对象
 * @returns {boolean} 是否为空对象
 */
const isEmptyObject = (obj) => {
  return obj && Object.keys(obj).length === 0 && obj.constructor === Object;
};

/**
 * 安全获取对象属性值，避免空指针异常
 * 
 * @param {Object} obj - 目标对象
 * @param {string} path - 属性路径，如 'user.profile.name'
 * @param {*} defaultValue - 默认值，如果获取失败则返回此值
 * @returns {*} 属性值或默认值
 */
const getPropertySafe = (obj, path, defaultValue = undefined) => {
  const keys = path.split('.');
  let result = obj;
  
  for (const key of keys) {
    if (result === null || result === undefined || typeof result !== 'object') {
      return defaultValue;
    }
    result = result[key];
  }
  
  return result === undefined ? defaultValue : result;
};

module.exports = {
  generateRandomString,
  sleep,
  isEmptyObject,
  getPropertySafe
}; 