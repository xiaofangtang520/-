/**
 * 通知模块模型初始化
 */

/**
 * 初始化通知模块的数据库模型
 * @param {Object} models 通知模块的所有模型
 * @returns {Promise<void>}
 */
const initModels = async (models) => {
  try {
    // 检查models参数
    if (!models) {
      console.error('❌ 通知模块 - 模型初始化失败: 未提供models参数');
      return;
    }

    // 如果模型有初始化方法，调用它
    try {
      if (models.initModels && typeof models.initModels === 'function') {
        try {
          await models.initModels();
          console.log('✅ 通知模块 - 模型初始化成功');
        } catch (functionError) {
          console.error(`❌ 通知模块 - 调用initModels失败: ${functionError.message}`);
          if (functionError.stack) {
            console.error(functionError.stack);
          }
        }
      } else {
        console.log('⚠️ 通知模块 - 没有找到initModels方法');
      }
    } catch (propertyError) {
      console.error(`❌ 通知模块 - 访问initModels属性失败: ${propertyError.message}`);
    }
  } catch (error) {
    console.error(`❌ 通知模块 - 模型初始化过程中的未捕获错误: ${error.message}`);
    if (error.stack) {
      console.error(error.stack);
    }
  }
};

try {
  module.exports = { initModels };
} catch (exportError) {
  console.error(`❌ 通知模块 - 导出initModels失败: ${exportError.message}`);
  // 确保模块能被引用
  module.exports = { 
    initModels: async () => {
      console.error('❌ 使用降级版initModels');
    } 
  };
} 