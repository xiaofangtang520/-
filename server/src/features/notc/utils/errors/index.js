/**
 * 通知功能模块错误类型索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有通知相关错误类型
 *    - 提供统一的错误类型访问接口
 * 
 * 2. 包含的错误类型:
 *    - notcErrorHandler: 错误处理函数
 *    - notcErrors: 通知相关错误类型
 *    - catchNoticeAsync: 异步错误捕获函数
 *    - NoticeNotFoundError: 通知未找到错误类
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试加载不同命名的错误类文件
const noticeErrors = safeRequire('./notcErrors');

// 尝试加载不同命名的错误处理工具
const noticeHandler = safeRequire('./noticeHandler') || 
                      safeRequire('./notcErrorHandler');

// 默认错误类实现
const defaultErrors = {
  NoticeError: class NoticeError extends Error {
    constructor(message, status = 500) {
      super(message);
      this.name = 'NoticeError';
      this.status = status;
    }
  },
  NoticeNotFoundError: class NoticeNotFoundError extends Error {
    constructor(message = '通知未找到') {
      super(message);
      this.name = 'NoticeNotFoundError';
      this.status = 404;
    }
  }
};

// 默认错误处理实现
const defaultHandler = {
  catchNoticeAsync: (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  },
  handleNoticeError: (err, req, res, next) => {
    console.error('通知模块错误:', err);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || '通知服务器错误',
      error: err.name
    });
  }
};

// 创建完整的错误处理工具
const errorHandler = {
  // 错误类
  ...defaultErrors,
  ...noticeErrors,
  
  // 错误处理函数
  ...defaultHandler,
  ...noticeHandler
};

module.exports = errorHandler; 