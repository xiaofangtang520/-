/**
 * 应用管理模块ID相关工具函数
 */

/**
 * 生成随机ID
 * @returns 随机ID字符串
 */
export function generateId(): string {
  return 'app_' + Math.random().toString(36).substring(2, 9);
} 