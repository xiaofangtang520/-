/**
 * 日期相关工具函数
 */

/**
 * 格式化日期
 * @param dateStr 日期字符串
 * @param format 格式化模式，默认为本地化日期时间
 * @returns 格式化后的日期字符串
 */
export function formatDate(dateStr?: string, format: 'date' | 'datetime' | 'time' = 'datetime'): string {
  if (!dateStr) return '未知';
  
  try {
    const date = new Date(dateStr);
    
    switch(format) {
      case 'date':
        return date.toLocaleDateString();
      case 'time':
        return date.toLocaleTimeString();
      case 'datetime':
      default:
        return date.toLocaleString();
    }
  } catch (e) {
    console.error('日期格式化错误:', e);
    return dateStr;
  }
} 