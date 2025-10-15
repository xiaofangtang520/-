/**
 * 合作伙伴应用功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有合作伙伴应用相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - 错误处理: 合作伙伴应用错误类和异常捕获
 *    - 数据验证: 合作伙伴应用数据验证工具
 *    - 数据转换: 合作伙伴应用数据转换工具
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`合作伙伴应用工具导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 加载错误类和处理器 - 使用已创建的ptnAppError模块
const ptnAppError = safeRequire('./ptnAppError');
const ptnAppHandler = safeRequire('./ptnAppHandler');

// 创建备用的catchAsync函数，确保功能可用
const catchAsyncFallback = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 创建完整的工具包
module.exports = {
  // 错误类和处理器
  ...ptnAppError,
  ...ptnAppHandler,
  
  // 确保关键函数可用
  catchPtnAppAsync: ptnAppHandler.catchPtnAppAsync || ptnAppError.catchPtnAppAsync || catchAsyncFallback
}; 