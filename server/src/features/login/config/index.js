/**
 * 登录模块配置中心索引
 *
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的配置
 */

// 导入各配置模块
const jwtConfig = require('./loginJwt');
const redisConfig = require('./loginRedis');
const sessionConfig = require('./loginSession');
const databaseConfig = require('./loginDatabase');
const passwordConfig = require('./loginPassword');
const rateLimitConfig = require('./loginRateLimit');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  jwt: jwtConfig,
  redis: redisConfig,
  session: sessionConfig,
  database: databaseConfig,
  password: passwordConfig,
  rateLimit: rateLimitConfig,
  token: jwtConfig // 为兼容性保留token别名
};