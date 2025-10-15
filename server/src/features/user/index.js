/**
 * 用户功能模块索引
 * 
 * 文件说明：
 * 此文件作为用户功能模块的胶水层和统一入口点，是整个用户模块的核心组织者。
 * 
 * 主要职责：
 * 1. 导入和组织该功能下的所有组件（控制器、服务、中间件等）
 * 2. 建立组件之间的依赖关系，确保模块内部协作顺畅
 * 3. 初始化该模块所需的数据库模型，准备数据层
 * 4. 将功能作为一个整体导出，供系统其他部分使用
 * 
 * 模块定位：
 * 用户模块是系统的核心功能模块之一，管理用户的创建、查询、更新和认证等基础功能
 */

try {
  // 通过各目录的index.js导入组件
  const config = require('./config');
  const controllers = require('./controllers');
  const middleware = require('./middleware');
  const models = require('./models');
  const routes = require('./routes');
  const scripts = require('./scripts');
  const services = require('./services');
  const utils = require('./utils');

  // 初始化模块的数据库模型
  try {
    // 使用异步IIFE自执行初始化模型
    (async () => {
      try {
        // 如果模型有初始化方法，调用它
        if (models.initModels) {
          await models.initModels();
          console.log('用户模块模型初始化成功');
        }
      } catch (error) {
        console.error('用户模块模型初始化失败:', error.message);
      }
    })();
  } catch (error) {
    console.error('用户模块初始化过程失败:', error.message);
  }

  // 导出为一个统一的模块，符合features/index.js引用方式
  module.exports = {
    name: 'user',
    title: '用户管理',
    group: '核心功能',
    router: routes.router,
    
    // 主要导出用于外部直接引用的组件
    routes, // 这是给features/index.js使用的
    
    // 内部组件，可供其他模块使用
    config,
    controllers,
    middleware,
    models,  // 导出模型，但不强制其他模块使用
    scripts,
    services,
    utils
  };
} catch (error) {
  console.error('用户模块加载失败:', error.message);
  // 导出一个最小化的模块结构，避免引用方出错
  module.exports = {
    name: 'user',
    title: '用户管理',
    group: '核心功能',
    router: null,
    routes: {},
    config: {},
    controllers: {},
    middleware: {},
    models: {},
    scripts: {},
    services: {},
    utils: {}
  };
} 