/**
 * 通知模块验证工具
 */

'use strict';

// 使用try-catch安全导入错误类，如果不存在，创建替代版本
let NoticeValidationError;
try {
  const errors = require('../errors');
  NoticeValidationError = errors.NoticeValidationError;
} catch (error) {
  // 如果模块不存在，创建简单的替代错误类
  NoticeValidationError = class extends Error {
    constructor(message = '通知数据验证失败', details = {}) {
      super(message);
      this.name = 'NoticeValidationError';
      this.statusCode = 400;
      this.details = details;
    }
  };
}

/**
 * 验证创建系统通知的数据
 */
const validateCreateSystemNotice = (data) => {
  const errors = [];
  
  if (!data.title || data.title.trim() === '') {
    errors.push('标题不能为空');
  }
  
  if (!data.content || data.content.trim() === '') {
    errors.push('内容不能为空');
  }
  
  // 检查通知重要性
  const validImportance = [1, 2, 3]; // 1: 普通, 2: 重要, 3: 紧急
  if (data.importance !== undefined && !validImportance.includes(Number(data.importance))) {
    errors.push('通知重要性无效，应为1(普通)、2(重要)或3(紧急)');
  }
  
  // 通知状态验证，默认为激活状态
  if (data.active !== undefined && typeof data.active !== 'boolean') {
    errors.push('通知状态应为布尔值');
  }
  
  if (errors.length > 0) {
    throw new NoticeValidationError('通知数据验证失败', { errors });
  }
  
  return true;
};

/**
 * 验证更新系统通知的数据
 */
const validateUpdateSystemNotice = (data) => {
  const errors = [];
  
  // 标题非空验证，如果提供了标题
  if (data.title !== undefined && data.title.trim() === '') {
    errors.push('标题不能为空');
  }
  
  // 内容非空验证，如果提供了内容
  if (data.content !== undefined && data.content.trim() === '') {
    errors.push('内容不能为空');
  }
  
  // 检查通知重要性
  const validImportance = [1, 2, 3]; // 1: 普通, 2: 重要, 3: 紧急
  if (data.importance !== undefined && !validImportance.includes(Number(data.importance))) {
    errors.push('通知重要性无效，应为1(普通)、2(重要)或3(紧急)');
  }
  
  // 通知状态验证
  if (data.active !== undefined && typeof data.active !== 'boolean') {
    errors.push('通知状态应为布尔值');
  }
  
  if (errors.length > 0) {
    throw new NoticeValidationError('通知数据验证失败', { errors });
  }
  
  return true;
};

/**
 * 验证系统通知ID
 */
const validateNoticeId = (id) => {
  const noticeId = parseInt(id);
  
  if (isNaN(noticeId) || noticeId <= 0) {
    throw new NoticeValidationError('无效的通知ID', { field: 'id' });
  }
  
  return noticeId;
};

module.exports = {
  validateCreateSystemNotice,
  validateUpdateSystemNotice,
  validateNoticeId
}; 