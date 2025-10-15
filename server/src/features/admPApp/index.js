/**
 * 管理员合作伙伴申请功能模块索引
 * 
 * 此文件作为管理员合作伙伴申请功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 建立组件之间的依赖关系
 * 3. 初始化该模块所需的数据库模型
 * 4. 将功能作为一个整体导出
 */

// 导入路由
const routes = require('./routes');

// 导入模型
const models = require('./models');

// 导入控制器
const applicationController = require('./controllers');

// 导入中间件
const applicationMiddleware = require('./middleware');

// 导入工具
const { errorHandler } = require('./utils/admPAppErrorHandler');

// 初始化模块的数据库模型
try {
  // 使用异步IIFE自执行初始化模型
  (async () => {
    try {
      // 如果模型有初始化方法，调用它
      if (models.initModels) {
        await models.initModels();
        console.log('管理员合作伙伴申请模块模型初始化成功');
      }
    } catch (error) {
      console.error('管理员合作伙伴申请模块模型初始化失败:', error.message);
    }
  })();
} catch (error) {
  console.error('管理员合作伙伴申请模块初始化过程失败:', error.message);
}

// 导出为一个统一的模块
module.exports = {
  routes,
  controllers: {
    application: applicationController
  },
  middleware: {
    application: applicationMiddleware
  },
  models, // 导出模型，但不强制其他模块使用
  utils: {
    errorHandler
  }
}; 