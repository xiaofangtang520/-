/**
 * 合作伙伴状态控制器
 */

'use strict';

// 安全导入工具
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试导入模型
const { PartnerInfo } = safeRequire('../models') || { PartnerInfo: null };
const { User } = safeRequire('../../user/models') || { User: null };

// 从工具中获取错误处理函数
let catchAsync;
try {
  ({ catchAsync } = require('../utils')) || 
  ({ catchAsync } = require('../utils/ptnStError'));
} catch (error) {
  // 如果导入失败，提供一个简单的实现
  catchAsync = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 检查用户是否是合作伙伴
 */
const isPartner = catchAsync(async (req, res, next) => {
  const userId = req.user?.id;
  
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: '未授权，需要登录'
    });
  }
  
  try {
    let isPartnerFlag = false;
    let partnerData = null;
    
    // 如果有模型，尝试查询数据库
    if (PartnerInfo) {
      const partnerInfo = await PartnerInfo.findOne({
        where: { user_id: userId, is_active: true }
      });
      
      isPartnerFlag = !!partnerInfo;
      
      if (partnerInfo) {
        partnerData = {
          id: partnerInfo.user_id,
          code: partnerInfo.partner_code,
          level: partnerInfo.partner_level,
          approval_time: partnerInfo.approved_at,
          status: partnerInfo.is_active ? 'active' : 'inactive'
        };
      }
    }
    
    return res.status(200).json({
      success: true,
      isPartner: isPartnerFlag,
      partnerInfo: partnerData
    });
  } catch (error) {
    console.error('检查合作伙伴状态失败:', error);
    return res.status(500).json({
      success: false,
      message: '检查合作伙伴状态失败'
    });
  }
});

module.exports = {
  isPartner
}; 