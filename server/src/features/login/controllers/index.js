/**
 * 登录功能控制器模块索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有控制器
 */

// 导入各控制器
const loginAuth = require('./loginAuth');
const loginToken = require('./loginToken');
const loginUserInfo = require('./loginUserInfo');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  // 认证相关控制器
  ...loginAuth,
  
  // 令牌相关控制器
  ...loginToken,
  
  // 用户信息相关控制器
  ...loginUserInfo
}; 