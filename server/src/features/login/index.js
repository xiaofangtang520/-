/**
 * 登录功能模块主入口
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有组件
 */

// 导入模块组件
const controllers = require('./controllers');
const routes = require('./routes');
const models = require('./models');
const utils = require('./utils');
const middleware = require('./middleware');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  // 主要组件
  controllers,
  routes,
  models,
  utils,
  middleware,
  
  // 直接导出重要功能，方便其他模块调用
  authMiddleware: middleware.auth.authenticate,
  verifyToken: utils.verifyToken,
  generateToken: utils.generateToken
}; 