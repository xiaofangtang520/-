/**
 * 通知功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有通知相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - 错误处理: NoticeNotFoundError类和catchNotcAsync函数
 *    - 过滤器: 通知过滤相关函数
 *    - 格式化: 通知数据格式化函数
 *    - 验证器: 通知相关输入验证函数
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`通知工具导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 导入各工具模块
const filters = safeRequire('./filters');
const formatters = safeRequire('./formatters');
const validators = safeRequire('./validators');

// 错误处理工具 - 按顺序尝试各种可能的错误模块
let errors = {};
try {
  errors = require('./errors'); // 优先尝试errors目录
  console.log('通知模块：成功加载错误处理目录');
} catch (error) {
  try {
    errors = require('./notcError'); // 然后尝试notcError.js
    console.log('通知模块：成功加载notcError.js');
  } catch (innerError) {
    console.error('通知模块：错误处理模块加载失败，使用备用实现');
  }
}

// 一定要提供catchNoticeAsync函数
const catchAsyncFallback = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// 手动定义备用错误类
class NoticeError extends Error {
  constructor(message = '通知错误', statusCode = 400) {
    super(message);
    this.name = 'NoticeError';
    this.statusCode = statusCode;
  }
}

class NoticeNotFoundError extends NoticeError {
  constructor(message = '通知未找到') {
    super(message, 404);
    this.name = 'NoticeNotFoundError';
  }
}

module.exports = {
  // 错误处理工具
  ...errors,
  
  // 过滤器工具
  ...filters,
  
  // 格式化工具
  ...formatters,
  
  // 验证器工具
  ...validators,
  
  // 确保关键功能可用
  NoticeError: errors.NoticeError || NoticeError,
  NoticeNotFoundError: errors.NoticeNotFoundError || NoticeNotFoundError,
  catchNoticeAsync: errors.catchNoticeAsync || catchAsyncFallback,
  catchAsync: errors.catchAsync || catchAsyncFallback,
  catchNotcAsync: errors.catchNotcAsync || errors.catchNoticeAsync || catchAsyncFallback,
  
  // 错误处理中间件
  errorHandler: errors.errorHandler || ((err, req, res, next) => {
    console.error('通知错误:', err);
    res.status(err.statusCode || 500).json({
      status: 'error',
      message: err.message || '服务器内部错误'
    });
  })
}; 