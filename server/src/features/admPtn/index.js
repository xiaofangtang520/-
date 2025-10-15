/**
 * 管理员合作伙伴管理功能模块索引
 * 
 * 此文件作为管理员合作伙伴管理功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 建立组件之间的依赖关系
 * 3. 初始化该模块所需的数据库模型
 * 4. 将功能作为一个整体导出
 * 5. 通过错误隔离防止单个组件问题影响整个模块
 */

// 创建导出对象
const moduleExports = {
  routes: null,
  models: null,
  controllers: {},
  middleware: {},
  utils: {}
};

// 安全导入路由
try {
  moduleExports.routes = require('./routes');
  
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 路由加载失败: ${error.message}`);
  // 提供空路由，避免直接报错
  const express = require('express');
  moduleExports.routes = express.Router();
}

// 安全导入模型
try {
  moduleExports.models = require('./models');
 
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 模型加载失败: ${error.message}`);
  // 提供空模型对象
  moduleExports.models = {};
}

// 初始化模块的数据库模型
try {
  // 使用异步IIFE自执行初始化模型
  (async () => {
    try {
      // 如果模型有初始化方法，调用它
      if (moduleExports.models && moduleExports.models.initModels) {
        await moduleExports.models.initModels();
       
      }
    } catch (error) {
      console.error(`❌ 管理员合作伙伴模块 - 模型初始化失败: ${error.message}`);
    }
  })();
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 初始化过程失败: ${error.message}`);
}

// 安全导入控制器
try {
  moduleExports.controllers.adminPartners = require('./controllers/admPtnPartners');
 
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 控制器加载失败: ${error.message}`);
  // 提供空控制器，返回错误信息
  moduleExports.controllers.adminPartners = {
    getPartners: (req, res) => res.status(200).json({
      success: false,
      message: '合作伙伴列表功能暂时不可用',
      partners: []
    }),
    updatePartnerStatus: (req, res) => res.status(200).json({
      success: false,
      message: '更新合作伙伴状态功能暂时不可用'
    })
  };
}

// 安全导入中间件
try {
  moduleExports.middleware.partner = require('./middleware/admPtnPartner');
  
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 中间件加载失败: ${error.message}`);
  // 提供空中间件函数
  moduleExports.middleware.partner = (req, res, next) => next();
}

// 安全导入工具
try {
  moduleExports.utils.errorHandler = require('./utils/admPtnErrorHandler').errorHandler;
  
} catch (error) {
  console.error(`❌ 管理员合作伙伴模块 - 错误处理工具加载失败: ${error.message}`);
  // 提供默认错误处理函数
  moduleExports.utils.errorHandler = (err, req, res, next) => {
    console.error('默认错误处理:', err);
    res.status(500).json({ 
      success: false, 
      message: '服务器内部错误' 
    });
  };
}

// 导出模块
module.exports = moduleExports; 