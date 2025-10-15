/**
 * 通知模块 - 验证器工具
 * 
 * 提供通知数据的验证功能
 */

/**
 * 验证通知内容
 * 
 * @param {string} content - 通知内容
 * @returns {boolean} 是否有效
 */
const validateContent = (content) => {
  if (!content || typeof content !== 'string') {
    return false;
  }
  
  // 内容不能为空
  if (content.trim() === '') {
    return false;
  }
  
  // 内容长度限制
  if (content.length > 5000) {
    return false;
  }
  
  return true;
};

/**
 * 验证通知类型
 * 
 * @param {string} type - 通知类型
 * @returns {boolean} 是否有效
 */
const validateType = (type) => {
  const validTypes = ['system', 'partner', 'invitation', 'security', 'update', 'other'];
  return validTypes.includes(type);
};

/**
 * 验证通知重要性
 * 
 * @param {string} importance - 重要性级别
 * @returns {boolean} 是否有效
 */
const validateImportance = (importance) => {
  const validImportance = ['low', 'medium', 'high', 'critical'];
  return validImportance.includes(importance);
};

/**
 * 验证过期时间
 * 
 * @param {string|Date} expiryDate - 过期时间
 * @returns {boolean} 是否有效
 */
const validateExpiryDate = (expiryDate) => {
  if (!expiryDate) {
    return true; // 可以没有过期时间
  }
  
  try {
    const expiry = new Date(expiryDate);
    const now = new Date();
    
    // 过期时间必须是未来时间
    return expiry > now;
  } catch (error) {
    return false;
  }
};

/**
 * 验证通知完整性
 * 
 * @param {Object} notice - 通知对象
 * @returns {Object} 验证结果，包含是否有效和错误信息
 */
const validateNotice = (notice) => {
  const errors = [];
  
  if (!notice) {
    return { isValid: false, errors: ['通知对象不能为空'] };
  }
  
  // 验证内容
  if (!validateContent(notice.content)) {
    errors.push('通知内容无效');
  }
  
  // 验证类型
  if (!validateType(notice.type)) {
    errors.push('通知类型无效');
  }
  
  // 验证重要性
  if (notice.importance && !validateImportance(notice.importance)) {
    errors.push('通知重要性级别无效');
  }
  
  // 验证过期时间
  if (notice.expiry_date && !validateExpiryDate(notice.expiry_date)) {
    errors.push('通知过期时间无效');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = {
  validateContent,
  validateType,
  validateImportance,
  validateExpiryDate,
  validateNotice
}; 