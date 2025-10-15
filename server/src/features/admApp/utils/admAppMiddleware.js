/**
 * 应用管理模块 - 中间件和路由配置工具
 */
const express = require('express');

/**
 * 配置基础中间件
 * @param {Object} app Express应用实例
 */
function setupBasicMiddleware(app) {
  // 解析JSON请求体
  app.use(express.json());
  
  // 解析URL编码的请求体
  app.use(express.urlencoded({ extended: true }));
  
  console.log('基础中间件配置完成');
}

/**
 * 配置应用路由
 * @param {Object} app Express应用实例
 * @param {Object} router Express路由实例
 */
function setupRoutes(app, router) {
  // 添加健康检查路由
  router.get('/status', (req, res) => {
    res.status(200).json({ 
      status: 'online', 
      message: '应用管理服务正常运行'
    });
  });
  
  // 注册路由
  app.use('/api/admApp', router);
  
  console.log('应用路由配置完成');
}

/**
 * 配置404处理中间件
 * @param {Object} app Express应用实例
 */
function setup404Handler(app) {
  app.use((req, res) => {
    res.status(404).json({ 
      status: 'fail', 
      message: '路径不存在'
    });
  });
  
  console.log('404处理中间件配置完成');
}

module.exports = {
  setupBasicMiddleware,
  setupRoutes,
  setup404Handler
}; 