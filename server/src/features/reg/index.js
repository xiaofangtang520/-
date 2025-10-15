/**
 * 注册功能模块索引
 * 
 * 此文件作为注册功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 建立组件之间的依赖关系
 * 3. 初始化该模块所需的数据库模型
 * 4. 将功能作为一个整体导出
 */

// 导入路由
const router = require('./routes');

// 导入模型
const models = require('./models');

// 导入服务
const services = require('./services');
const registerService = services.registrationService;

// 导入控制器
const controllers = require('./controllers');
const registerController = controllers.registerController;

// 导入中间件
const middleware = require('./middleware');
const registerMiddleware = middleware.registerValidation;

// 导入工具
const utils = require('./utils');
const { errorHandlerUtils } = utils;
const { errorHandler } = errorHandlerUtils;

// 初始化模块的数据库模型
try {
  // 使用异步IIFE自执行初始化模型
  (async () => {
    try {
      // 如果模型有初始化方法，调用它
      if (models.initModels) {
        await models.initModels();
        console.log('注册模块模型初始化成功');
      }
    } catch (error) {
      console.error('注册模块模型初始化失败:', error.message);
    }
  })();
} catch (error) {
  console.error('注册模块初始化过程失败:', error.message);
}

// 导出为一个统一的模块
module.exports = {
  name: 'register',
  title: '用户注册',
  group: '认证相关',
  router,
  services: {
    register: registerService
  },
  controllers: {
    register: registerController
  },
  middleware: {
    register: registerMiddleware
  },
  models, // 导出模型，但不强制其他模块使用
  utils: {
    errorHandler
  }
}; 