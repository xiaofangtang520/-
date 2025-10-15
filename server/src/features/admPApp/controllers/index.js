/**
 * 管理员合作伙伴应用模块控制器索引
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

// 尝试不同名称的控制器
const controller = safeRequire('./admPAppController') || 
                   safeRequire('./adminPartnerApplicationController');

// 导出控制器函数
module.exports = {
  // 合作伙伴应用管理功能
  getPartnerApplications: controller.getPartnerApplications || 
                        ((req, res) => res.status(501).json({ 
                          success: false, 
                          message: '功能未实现' 
                        })),
  getPartnerApplication: controller.getPartnerApplication || 
                       ((req, res) => res.status(501).json({ 
                         success: false, 
                         message: '功能未实现' 
                       })),
  reviewPartnerApplication: controller.reviewPartnerApplication || 
                          ((req, res) => res.status(501).json({ 
                            success: false, 
                            message: '功能未实现' 
                          }))
}; 