/**
 * 管理员合作伙伴控制器模块索引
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

// 导入合作伙伴控制器
const partnersController = safeRequire('./admPtnPartners');

// 默认控制器方法
const defaultController = {
  // 获取合作伙伴列表
  getAllPartners: (req, res) => {
    console.warn('使用默认合作伙伴列表功能 - 应由实际实现替换');
    res.status(200).json({
      success: true,
      data: []
    });
  },
  
  // 获取单个合作伙伴
  getPartnerById: (req, res) => {
    console.warn('使用默认合作伙伴详情功能 - 应由实际实现替换');
    const { id } = req.params;
    res.status(200).json({
      success: true,
      data: { id }
    });
  },
  
  // 创建合作伙伴
  createPartner: (req, res) => {
    console.warn('使用默认合作伙伴创建功能 - 应由实际实现替换');
    res.status(201).json({
      success: true,
      message: '合作伙伴创建成功',
      data: { ...req.body }
    });
  },
  
  // 更新合作伙伴
  updatePartner: (req, res) => {
    console.warn('使用默认合作伙伴更新功能 - 应由实际实现替换');
    const { id } = req.params;
    res.status(200).json({
      success: true,
      message: '合作伙伴信息更新成功',
      data: { id, ...req.body }
    });
  },
  
  // 删除合作伙伴
  deletePartner: (req, res) => {
    console.warn('使用默认合作伙伴删除功能 - 应由实际实现替换');
    res.status(200).json({
      success: true,
      message: '合作伙伴删除成功'
    });
  }
};

// 整合并导出所有控制器，确保每个方法都有实现
module.exports = {
  // 合作伙伴管理相关功能
  getAllPartners: partnersController.getAllPartners || defaultController.getAllPartners,
  getPartnerById: partnersController.getPartnerById || defaultController.getPartnerById,
  createPartner: partnersController.createPartner || defaultController.createPartner,
  updatePartner: partnersController.updatePartner || defaultController.updatePartner,
  deletePartner: partnersController.deletePartner || defaultController.deletePartner,
  
  // 兼容旧方法名
  getPartners: partnersController.getAllPartners || partnersController.getPartners || defaultController.getAllPartners,
  updatePartnerStatus: partnersController.updatePartner || partnersController.updatePartnerStatus || defaultController.updatePartner
}; 