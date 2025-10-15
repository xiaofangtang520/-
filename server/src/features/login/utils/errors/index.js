/**
 * 登录模块错误处理工具索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有错误处理工具
 */

'use strict';

// 导入错误类和处理工具
const loginErrors = require('./loginErrors');
const loginHandler = require('./loginHandler');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  // 错误类
  ...loginErrors,
  
  // 错误处理函数
  ...loginHandler
}; 