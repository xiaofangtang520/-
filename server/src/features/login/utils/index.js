/**
 * 登录功能模块工具函数索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有工具函数
 */

// 导入工具函数
const loginError = require('./loginError');
const loginValidator = require('./loginValidator');
const loginFormatter = require('./loginFormatter');
const loginPassword = require('./loginPassword');
const loginRedisClient = require('./loginRedisClient');
const loginDevice = require('./loginDevice');
const loginLogger = require('./loginLogger');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  // 错误处理
  ...loginError,

  // 数据验证
  ...loginValidator,

  // 数据格式化
  ...loginFormatter,

  // 密码工具
  ...loginPassword,

  // Redis相关服务
  redisClient: loginRedisClient,

  // 设备检测
  ...loginDevice,
  
  // 日志工具
  logger: loginLogger
}; 