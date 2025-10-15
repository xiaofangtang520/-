/**
 * 通知功能模块索引
 * 
 * 此文件作为通知功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 将功能作为一个整体导出
 * 3. 通过安全引用防止单个组件问题影响整个模块
 */

// 定义模块导出对象，确保即使全部失败也有默认值
let moduleExports = {
  name: 'notices',
  title: '系统通知',
  group: '通知和邀请',
  router: null,
  controllers: {},
  utils: {},
  models: {}
};

try {
  // 安全导入函数
  const safeRequire = (modulePath) => {
    try {
      return require(modulePath);
    } catch (error) {
      console.error(`❌ 通知模块 - ${modulePath} 加载失败: ${error.message}`);
      return null;
    }
  };

  try {
    // 导入备用实现
    const fallbackControllers = safeRequire('./controllers/fallbacks');
    const fallbackUtils = safeRequire('./utils/fallbacks');
    const modelInit = safeRequire('./models/init');

    try {
      // 安全导入各个组件
      const routes = safeRequire('./routes') || require('express').Router();
      const models = safeRequire('./models') || {};
      const notcNotices = safeRequire('./controllers/notcNotices') || fallbackControllers;
      
      let errorHandler, filters, formatters, validators;
      
      try {
        errorHandler = safeRequire('./utils/notcErrorHandler')?.errorHandler || fallbackUtils?.errorHandler;
      } catch (err) {
        console.error(`❌ 通知模块 - 错误处理工具加载失败: ${err.message}`);
        errorHandler = fallbackUtils?.errorHandler;
      }
      
      try {
        filters = safeRequire('./utils/notcFilters') || fallbackUtils?.filters;
      } catch (err) {
        console.error(`❌ 通知模块 - 过滤器加载失败: ${err.message}`);
        filters = fallbackUtils?.filters;
      }
      
      try {
        formatters = safeRequire('./utils/notcFormatters') || fallbackUtils?.formatters;
      } catch (err) {
        console.error(`❌ 通知模块 - 格式化工具加载失败: ${err.message}`);
        formatters = fallbackUtils?.formatters;
      }
      
      try {
        validators = safeRequire('./utils/notcValidators') || fallbackUtils?.validators;
      } catch (err) {
        console.error(`❌ 通知模块 - 验证器加载失败: ${err.message}`);
        validators = fallbackUtils?.validators;
      }

      // 初始化模型 
      if (modelInit && models) {
        try {
          (async () => {
            try {
              await modelInit.initModels(models);
            } catch (error) {
              console.error(`❌ 通知模块 - 初始化过程失败: ${error.message}`);
            }
          })();
        } catch (initError) {
          console.error(`❌ 通知模块 - 启动模型初始化过程失败: ${initError.message}`);
        }
      }

      // 构建模块导出对象
      moduleExports = {
        name: 'notices',
        title: '系统通知',
        group: '通知和邀请',
        router: routes,
        controllers: {
          notices: notcNotices
        },
        utils: {
          errorHandler,
          filters,
          formatters,
          validators
        },
        models
      };
    } catch (componentError) {
      console.error(`❌ 通知模块 - 组件加载过程失败: ${componentError.message}`);
    }
  } catch (fallbackError) {
    console.error(`❌ 通知模块 - 备用实现加载失败: ${fallbackError.message}`);
  }
} catch (globalError) {
  console.error(`❌ 通知模块 - 致命错误: ${globalError.message}`);
}

// 导出模块
try {
  module.exports = moduleExports;
} catch (exportError) {
  console.error(`❌ 通知模块 - 模块导出失败: ${exportError.message}`);
  module.exports = {
    name: 'notices',
    title: '系统通知 (降级模式)',
    group: '通知和邀请',
    router: require('express').Router()
  };
} 