/**
 * 合作伙伴状态功能模块索引
 * 
 * 此文件作为合作伙伴状态功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 建立组件之间的依赖关系
 * 3. 初始化该模块所需的数据库模型
 * 4. 将功能作为一个整体导出
 */

// 导入路由
const router = require('./routes');

// 导入模型
const models = require('./models');

// 导入控制器
const controllers = require('./controllers');
const { status: statusController, partnerStatus: partnerStatusController } = controllers;

// 导入中间件
const middleware = require('./middleware');
const { auth: authMiddleware } = middleware;

// 导入工具
const utils = require('./utils');
const { handleError } = utils;

// 初始化模块的数据库模型
try {
  // 使用异步IIFE自执行初始化模型
  (async () => {
    try {
      // 如果模型有初始化方法，调用它
      if (models.initModels) {
        await models.initModels();
        console.log('合作伙伴状态模块模型初始化成功');
      }
    } catch (error) {
      console.error('合作伙伴状态模块模型初始化失败:', error.message);
    }
  })();
} catch (error) {
  console.error('合作伙伴状态模块初始化过程失败:', error.message);
}

// 导出为一个统一的模块
module.exports = {
  name: 'partner-status',
  title: '合作伙伴状态',
  group: '合作伙伴功能',
  router,
  controllers: {
    status: statusController,
    partnerStatus: partnerStatusController
  },
  middleware: {
    auth: authMiddleware
  },
  models, // 导出模型，但不强制其他模块使用
  utils: {
    handleError
  }
}; 