/**
 * 通知模块 - 过滤器工具
 * 
 * 提供通知数据的过滤功能
 */

/**
 * 根据状态过滤通知
 * 
 * @param {Array} notices - 通知数组
 * @param {string} status - 通知状态 ('read', 'unread', 'all')
 * @returns {Array} 过滤后的通知数组
 */
const filterByStatus = (notices, status) => {
  if (!status || status === 'all') {
    return notices;
  }
  
  const isRead = status === 'read';
  return notices.filter(notice => notice.is_read === isRead);
};

/**
 * 根据类型过滤通知
 * 
 * @param {Array} notices - 通知数组
 * @param {string} type - 通知类型
 * @returns {Array} 过滤后的通知数组
 */
const filterByType = (notices, type) => {
  if (!type || type === 'all') {
    return notices;
  }
  
  return notices.filter(notice => notice.type === type);
};

/**
 * 根据重要性过滤通知
 * 
 * @param {Array} notices - 通知数组
 * @param {string} importance - 重要性级别
 * @returns {Array} 过滤后的通知数组
 */
const filterByImportance = (notices, importance) => {
  if (!importance || importance === 'all') {
    return notices;
  }
  
  return notices.filter(notice => notice.importance === importance);
};

/**
 * 根据日期范围过滤通知
 * 
 * @param {Array} notices - 通知数组
 * @param {Date} startDate - 开始日期
 * @param {Date} endDate - 结束日期
 * @returns {Array} 过滤后的通知数组
 */
const filterByDateRange = (notices, startDate, endDate) => {
  if (!startDate && !endDate) {
    return notices;
  }
  
  return notices.filter(notice => {
    const noticeDate = new Date(notice.created_at);
    
    if (startDate && endDate) {
      return noticeDate >= startDate && noticeDate <= endDate;
    }
    
    if (startDate) {
      return noticeDate >= startDate;
    }
    
    if (endDate) {
      return noticeDate <= endDate;
    }
    
    return true;
  });
};

module.exports = {
  filterByStatus,
  filterByType,
  filterByImportance,
  filterByDateRange
}; 