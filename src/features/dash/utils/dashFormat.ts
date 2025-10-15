/**
 * 格式化日期为本地字符串
 * @param dateString 日期字符串
 * @returns 格式化后的日期字符串
 */
export const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (err) {
    return '未知日期';
  }
};

/**
 * 获取通知类型名称
 * @param type 通知类型
 */
export const getNoticeTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': '系统',
    'update': '更新',
    'maintenance': '维护',
    'alert': '警告',
    'info': '信息'
  };

  return typeMap[type] || '其他';
};

/**
 * 获取通知类型对应的标签样式
 * @param type 通知类型
 */
export const getNoticeTagType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': '',
    'update': 'success',
    'maintenance': 'info',
    'alert': 'danger',
    'info': 'warning'
  };

  return typeMap[type] || '';
};

/**
 * 获取时间线项目类型
 * @param type 通知类型
 */
export const getNoticeTimelineType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': 'primary',
    'update': 'success',
    'maintenance': 'info',
    'alert': 'danger',
    'info': 'warning'
  };

  return typeMap[type] || 'primary';
};
