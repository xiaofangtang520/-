/**
 * 将系统通知数据格式化为前端展示格式
 */
const formatSystemNotice = (notice, readNoticeIds = new Set()) => {
  const plainNotice = notice.get ? notice.get({ plain: true }) : notice;
  
  return {
    id: plainNotice.id,
    title: plainNotice.title,
    content: plainNotice.content,
    type: plainNotice.importance || 'normal', // 将importance映射为type
    createTime: plainNotice.createdAt,
    isRead: readNoticeIds.has(plainNotice.id),
    active: plainNotice.active
  };
};

/**
 * 批量格式化系统通知列表
 */
const formatSystemNoticeList = (notices, readNoticeIds = new Set()) => {
  return notices.map(notice => formatSystemNotice(notice, readNoticeIds));
};

/**
 * 格式化通知统计数据
 */
const formatNoticeStats = (totalCount, unreadCount = 0) => {
  return {
    total: totalCount || 0,
    unread: unreadCount || 0,
    hasUnread: unreadCount > 0
  };
};

/**
 * 格式化用户通知记录
 */
const formatUserNotice = (userNotice) => {
  const plainUserNotice = userNotice.get ? userNotice.get({ plain: true }) : userNotice;
  
  return {
    userId: plainUserNotice.userId,
    noticeId: plainUserNotice.noticeId,
    isRead: plainUserNotice.isRead,
    readTime: plainUserNotice.readTime
  };
};

module.exports = {
  formatSystemNotice,
  formatSystemNoticeList,
  formatNoticeStats,
  formatUserNotice
}; 