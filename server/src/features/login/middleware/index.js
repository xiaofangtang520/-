/**
 * 登录中间件模块索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有中间件
 */

'use strict';

// 导入各中间件模块
const authMiddleware = require('./loginAuth');
const errorHandlerMiddleware = require('./loginErrorHandler');
const validationMiddleware = require('./loginValidation');
const rateLimitMiddleware = require('./loginRateLimit');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  // 认证中间件
  ...authMiddleware,
  
  // 错误处理中间件
  ...errorHandlerMiddleware,
  
  // 验证中间件
  ...validationMiddleware,
  
  // 速率限制中间件
  ...rateLimitMiddleware,
  
  // 为向后兼容导出常用别名
  auth: {
    authenticate: authMiddleware.authenticateToken,
    requireAuth: authMiddleware.authenticateToken,  // 别名
    checkRole: authMiddleware.checkRole
  }
}; 