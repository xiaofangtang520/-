/**
 * 通知功能模块 - API接口索引
 * 
 * 统一导出通知功能相关的所有API接口
 */

// 导出重命名的API接口
import { noticesApi } from './notcApi';
export const notcApi = noticesApi; // 兼容性导出，允许使用notcApi名称

// 导出所有API
export * from './notcApi'; 