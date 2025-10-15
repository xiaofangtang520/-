/**
 * 管理员合作伙伴应用控制器
 */

'use strict';

// 安全导入工具，避免因不存在导致错误
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 获取错误处理工具
const { 
  AdmPAppError, 
  AdmPAppNotFoundError,
  catchAdmPAppAsync 
} = safeRequire('../utils');

// 备用错误类
const ErrorFallback = class extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
};

// 确保有错误类和catchAsync函数可用
const AppError = AdmPAppError || ErrorFallback;
const catchAsync = catchAdmPAppAsync || ((fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
});

/**
 * 获取合作伙伴应用列表
 */
const getPartnerApplications = catchAsync(async (req, res, next) => {
  try {
    // 模拟数据返回
    return res.status(200).json({
      success: true,
      message: '获取合作伙伴应用列表成功',
      data: {
        total: 0,
        items: []
      }
    });
  } catch (error) {
    console.error('获取合作伙伴应用列表失败:', error);
    return next(new AppError('获取合作伙伴应用列表失败', 500));
  }
});

/**
 * 获取单个合作伙伴应用详情
 */
const getPartnerApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  try {
    // 模拟数据返回
    return res.status(200).json({
      success: true,
      message: '获取合作伙伴应用详情成功',
      data: {
        id,
        status: 'pending',
        apply_type: 'company',
        created_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('获取合作伙伴应用详情失败:', error);
    return next(new AppError('获取合作伙伴应用详情失败', 500));
  }
});

/**
 * 审核合作伙伴应用
 */
const reviewPartnerApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status, comment } = req.body;
  
  if (!status || !['approved', 'rejected'].includes(status)) {
    return next(new AppError('状态必须为approved或rejected', 400));
  }
  
  try {
    // 模拟数据返回
    return res.status(200).json({
      success: true,
      message: `合作伙伴应用${status === 'approved' ? '审核通过' : '拒绝'}成功`,
      data: {
        id,
        status,
        admin_comment: comment || '',
        updated_at: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('审核合作伙伴应用失败:', error);
    return next(new AppError('审核合作伙伴应用失败', 500));
  }
});

module.exports = {
  getPartnerApplications,
  getPartnerApplication,
  reviewPartnerApplication
}; 