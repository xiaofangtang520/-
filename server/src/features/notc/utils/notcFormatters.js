/**
 * 通知模块 - 格式化工具
 * 
 * 提供通知数据的格式化功能
 */

/**
 * 格式化通知时间，将日期格式化为相对时间
 * 
 * @param {string|Date} date - 日期
 * @returns {string} 格式化后的相对时间
 */
const formatRelativeTime = (date) => {
  const now = new Date();
  const noticeDate = new Date(date);
  const diffMs = now - noticeDate;
  
  // 毫秒转换为秒
  const diffSec = Math.floor(diffMs / 1000);
  
  // 小于1分钟
  if (diffSec < 60) {
    return '刚刚';
  }
  
  // 分钟
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return `${diffMin}分钟前`;
  }
  
  // 小时
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) {
    return `${diffHour}小时前`;
  }
  
  // 天
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) {
    return `${diffDay}天前`;
  }
  
  // 月
  const diffMonth = Math.floor(diffDay / 30);
  if (diffMonth < 12) {
    return `${diffMonth}个月前`;
  }
  
  // 年
  const diffYear = Math.floor(diffMonth / 12);
  return `${diffYear}年前`;
};

/**
 * 格式化通知列表，为每条通知添加相对时间
 * 
 * @param {Array} notices - 通知数组
 * @returns {Array} 格式化后的通知数组
 */
const formatNoticeList = (notices) => {
  if (!notices || !Array.isArray(notices)) {
    return [];
  }
  
  return notices.map(notice => ({
    ...notice,
    relative_time: formatRelativeTime(notice.created_at)
  }));
};

/**
 * 根据通知类型格式化通知标题
 * 
 * @param {Object} notice - 通知对象
 * @returns {string} 格式化后的标题
 */
const formatNoticeTitle = (notice) => {
  const { type, title } = notice;
  
  // 如果已有自定义标题，直接返回
  if (title) {
    return title;
  }
  
  // 根据类型生成默认标题
  switch (type) {
    case 'system':
      return '系统通知';
    case 'partner':
      return '合作伙伴通知';
    case 'invitation':
      return '邀请通知';
    case 'security':
      return '安全提醒';
    case 'update':
      return '系统更新';
    default:
      return '通知';
  }
};

/**
 * 格式化通知详情，添加标题和相对时间
 * 
 * @param {Object} notice - 通知对象
 * @returns {Object} 格式化后的通知对象
 */
const formatNoticeDetail = (notice) => {
  if (!notice) {
    return null;
  }
  
  return {
    ...notice,
    title: formatNoticeTitle(notice),
    relative_time: formatRelativeTime(notice.created_at)
  };
};

module.exports = {
  formatRelativeTime,
  formatNoticeList,
  formatNoticeTitle,
  formatNoticeDetail
}; 