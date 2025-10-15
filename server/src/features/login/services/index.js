/**
 * 登录功能模块服务索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有服务
 */

'use strict';

// 导入tokenService，此处必须使用require直接导入，避免循环依赖
const tokenService = require('./loginToken');
const redisService = require('../utils/loginRedisClient');
const loginAttemptService = require('./loginAttempt');
const loginDatabaseService = require('./loginDatabase');

// 导出服务
module.exports = {
  tokenService,
  redisService,
  loginAttemptService,
  loginDatabaseService
}; 