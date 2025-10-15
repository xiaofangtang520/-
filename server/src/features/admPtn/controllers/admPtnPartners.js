/**
 * 管理员合作伙伴控制器
 */

'use strict';

// 导入工具
const admPtnUtils = require('../utils');
const { catchAsync, handleError } = admPtnUtils;

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return null;
  }
};

// 尝试导入模型
const ptnMgtConfig = safeRequire('../../ptnMgt/config');

// 为缺失的模型创建模拟实现
const PartnerInfo = {
  findAll: async () => [],
  findOne: async () => null,
  create: async (data) => ({ id: 0, ...data }),
  update: async (data) => [1],
  destroy: async () => 1
};

// 控制器方法

/**
 * 获取所有合作伙伴
 */
const getAllPartners = catchAsync(async (req, res) => {
  try {
    // 尝试从数据库获取合作伙伴列表
    // 如果模型不可用，返回空数组
    const partners = await PartnerInfo.findAll() || [];
    
    res.status(200).json({
      success: true,
      data: partners
    });
  } catch (error) {
    console.error('获取合作伙伴列表失败:', error);
    handleError(error, req, res);
  }
});

/**
 * 获取单个合作伙伴详情
 */
const getPartnerById = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  try {
    const partner = await PartnerInfo.findOne({ where: { id } });
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的合作伙伴'
      });
    }
    
    res.status(200).json({
      success: true,
      data: partner
    });
  } catch (error) {
    console.error('获取合作伙伴详情失败:', error);
    handleError(error, req, res);
  }
});

/**
 * 创建合作伙伴
 */
const createPartner = catchAsync(async (req, res) => {
  const partnerData = req.body;
  
  try {
    const newPartner = await PartnerInfo.create(partnerData);
    
    res.status(201).json({
      success: true,
      message: '合作伙伴创建成功',
      data: newPartner
    });
  } catch (error) {
    console.error('创建合作伙伴失败:', error);
    handleError(error, req, res);
  }
});

/**
 * 更新合作伙伴信息
 */
const updatePartner = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updateData = req.body;
  
  try {
    const partner = await PartnerInfo.findOne({ where: { id } });
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的合作伙伴'
      });
    }
    
    await PartnerInfo.update(updateData, { where: { id } });
    
    res.status(200).json({
      success: true,
      message: '合作伙伴信息更新成功'
    });
  } catch (error) {
    console.error('更新合作伙伴信息失败:', error);
    handleError(error, req, res);
  }
});

/**
 * 删除合作伙伴
 */
const deletePartner = catchAsync(async (req, res) => {
  const { id } = req.params;
  
  try {
    const partner = await PartnerInfo.findOne({ where: { id } });
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的合作伙伴'
      });
    }
    
    await PartnerInfo.destroy({ where: { id } });
    
    res.status(200).json({
      success: true,
      message: '合作伙伴删除成功'
    });
  } catch (error) {
    console.error('删除合作伙伴失败:', error);
    handleError(error, req, res);
  }
});

module.exports = {
  getAllPartners,
  getPartnerById,
  createPartner,
  updatePartner,
  deletePartner
}; 