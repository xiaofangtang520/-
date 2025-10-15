/**
 * 合作伙伴应用控制器索引
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试加载不同命名的控制器
const ptnAppApplication = safeRequire('./ptnAppApplication') || 
                         safeRequire('./partnerApplication');

// 默认控制器实现
const defaultController = {
  createApplication: (req, res) => {
    console.warn('使用默认应用创建功能 - 应由实际实现替换');
    res.status(501).json({
      success: false,
      message: '此功能尚未实现'
    });
  },
  getApplications: (req, res) => {
    console.warn('使用默认应用列表功能 - 应由实际实现替换');
    res.status(501).json({
      success: false,
      message: '此功能尚未实现'
    });
  },
  getApplication: (req, res) => {
    console.warn('使用默认应用详情功能 - 应由实际实现替换');
    res.status(501).json({
      success: false,
      message: '此功能尚未实现'
    });
  },
  updateApplication: (req, res) => {
    console.warn('使用默认应用更新功能 - 应由实际实现替换');
    res.status(501).json({
      success: false,
      message: '此功能尚未实现'
    });
  }
};

// 导出控制器函数
module.exports = {
  // 合并实际控制器和默认控制器，确保所有函数都可用
  ptnAppApplication: {
    ...defaultController,
    ...ptnAppApplication
  }
}; 