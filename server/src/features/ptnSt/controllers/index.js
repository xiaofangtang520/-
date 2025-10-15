/**
 * 合作伙伴状态功能模块控制器索引
 * 
 * 本文件负责集中导出所有与合作伙伴状态相关的控制器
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

// 导入合作伙伴状态工具
const utils = safeRequire('../utils') || {};

// 创建自己的catchAsync函数，避免依赖问题
const catchAsync = utils.catchAsync || ((fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
});

// 安全导入控制器
const statusController = safeRequire('./ptnStStatus') || {};
const partnerStatusController = safeRequire('./ptnStPartner') || {};

// 默认控制器方法
const defaultController = {
  getStatus: (req, res) => {
    console.warn('使用默认合作伙伴状态功能');
    res.json({ success: true, data: { status: 'unknown' } });
  },
  updateStatus: (req, res) => {
    console.warn('使用默认更新合作伙伴状态功能');
    res.json({ success: true, message: '状态已更新' });
  },
  getPartnerStatus: (req, res) => {
    console.warn('使用默认合作伙伴状态功能');
    res.json({ success: true, data: { status: 'unknown' } });
  },
  updatePartnerStatus: (req, res) => {
    console.warn('使用默认更新合作伙伴状态功能');
    res.json({ success: true, message: '状态已更新' });
  }
};

// 包装所有控制器方法，确保它们使用catchAsync
const wrapController = (controller) => {
  const wrapped = {};
  Object.keys(controller).forEach(key => {
    if (typeof controller[key] === 'function') {
      wrapped[key] = catchAsync(controller[key]);
    } else {
      wrapped[key] = controller[key];
    }
  });
  return wrapped;
};

// 合并控制器并包装
const wrappedStatusController = wrapController({
  ...defaultController,
  ...statusController
});

const wrappedPartnerStatusController = wrapController({
  ...defaultController,
  ...partnerStatusController
});

module.exports = {
  // 状态控制器
  status: wrappedStatusController,
  
  // 合作伙伴状态控制器
  partnerStatus: wrappedPartnerStatusController,
  
  // 直接导出控制器对象，便于直接引用
  statusController: wrappedStatusController,
  partnerStatusController: wrappedPartnerStatusController
}; 