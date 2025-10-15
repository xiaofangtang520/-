const { PartnerApplication, User, PartnerInfo } = require('../models');
const { 
  PtnAppError, 
  PtnAppNotFoundError, 
  PtnAppValidationError, 
  PtnAppPermissionError,
  catchPtnAppAsync 
} = require('../utils');
let validateApplicationForm;
try {
  const validators = require('../utils/validators');
  validateApplicationForm = validators.validateApplicationForm;
} catch (error) {
  // 如果无法导入，提供一个简单的默认验证函数
  validateApplicationForm = (data) => ({ isValid: true, errors: [] });
  console.warn('无法导入合作伙伴应用验证工具，使用默认验证');
}
const { Op } = require('sequelize');

/**
 * 获取申请状态
 * 返回格式与前端期望的一致
 */
const getApplicationStatus = catchPtnAppAsync(async (req, res, next) => {
  const userId = req.user.id;
  
  console.log('【后端】接收到获取申请状态请求，用户ID:', userId);
  
  try {
    // 查询用户是否是合作伙伴
    console.log('【后端】查询用户是否是合作伙伴');
    const partnerInfo = await PartnerInfo.findOne({
      where: { user_id: userId }
    });
    
    // 查询最近的申请记录
    console.log('【后端】查询用户最近的申请记录');
    const application = await PartnerApplication.findOne({
      where: { user_id: userId },
      order: [['created_at', 'DESC']]
    });
    
    console.log('【后端】找到合作伙伴信息:', !!partnerInfo);
    console.log('【后端】找到申请记录:', !!application);
    
    if (application) {
      console.log('【后端】申请ID:', application.id);
      console.log('【后端】申请状态:', application.status);
    }
    
    // 确定状态
    let status = 'none';
    let applicationInfo = null;
    
    if (partnerInfo) {
      status = 'active';
    } else if (application) {
      status = application.status; // pending, rejected
      
      applicationInfo = {
        id: application.id,
        apply_type: application.apply_type,
        company_name: application.company_name,
        personal_name: application.personal_name,
        status: application.status,
        created_at: application.created_at,
        updated_at: application.updated_at,
        reject_reason: application.admin_comment || ''
      };
    }
    
    // 构建合作伙伴信息对象
    const partnerInfoResponse = partnerInfo ? {
      id: partnerInfo.user_id,
      code: partnerInfo.partner_code,
      level: partnerInfo.partner_level,
      approval_time: partnerInfo.approved_at,
      status: partnerInfo.is_active ? 'active' : 'inactive'
    } : null;
    
    // 构建响应对象
    const responseData = {
      success: true,
      status: status,
      data: applicationInfo,
      partnerInfo: partnerInfoResponse
    };
    
    console.log('【后端】返回申请状态响应:', JSON.stringify(responseData, null, 2));
    
    // 统一返回格式，与前端期望保持一致
    return res.status(200).json(responseData);
  } catch (error) {
    console.error('【后端】获取申请状态失败:', error);
    console.error('【后端】错误堆栈:', error.stack);
    return next(new PtnAppError(500, '获取申请状态失败: ' + (error.message || '未知错误')));
  }
});

/**
 * 检查用户是否已经是合作伙伴
 */
const checkIsPartner = catchPtnAppAsync(async (req, res, next) => {
  const userId = req.user.id;
  
  // 检查用户是否已经是合作伙伴
  const partner = await PartnerInfo.findOne({
    where: { user_id: userId, is_active: true }
  });
  
  res.json({
    success: true,
    data: {
      isPartner: !!partner
    }
  });
});

/**
 * 检查用户是否有进行中的申请
 */
const checkHasApplication = catchPtnAppAsync(async (req, res, next) => {
  const userId = req.user.id;
  
  // 检查用户是否有进行中的申请
  const application = await PartnerApplication.findOne({
    where: { 
      user_id: userId,
      status: ['pending', 'reviewing'] // 包括待处理和审核中的状态
    }
  });
  
  res.json({
    success: true,
    data: {
      hasApplication: !!application
    }
  });
});

/**
 * 提交合作伙伴申请
 */
const applyForPartnership = catchPtnAppAsync(async (req, res, next) => {
  // 添加详细日志，记录请求信息
  console.log('【后端】收到合作伙伴申请请求');
  console.log('【后端】用户ID:', req.user.id);
  console.log('【后端】请求数据:', JSON.stringify(req.body, null, 2));
  
  const userId = req.user.id;
  const userData = req.userData || {};
  
  // 检查req.user对象
  console.log('【后端】用户对象详情:', JSON.stringify(req.user, null, 2));
  
  // 验证表单数据
  const formData = req.body;
  console.log('【后端】开始验证表单数据');
  const { isValid, errors } = validateApplicationForm(formData);
  
  if (!isValid) {
    console.error('【后端】合作伙伴申请表单验证失败:', errors);
    throw new PtnAppValidationError(400, '表单数据验证失败', errors);
  }
  
  console.log('【后端】表单验证通过');
  
  // 检查用户是否已经是合作伙伴
  console.log('【后端】检查用户是否已是合作伙伴');
  const existingPartner = await PartnerInfo.findOne({
    where: { user_id: userId, is_active: true }
  });
  
  if (existingPartner) {
    console.log('【后端】用户已是合作伙伴，拒绝重复申请');
    throw new PtnAppPermissionError(400, '您已经是合作伙伴，无需重复申请');
  }
  
  // 检查是否有待处理的申请
  console.log('【后端】检查用户是否有待处理申请');
  const pendingApplication = await PartnerApplication.findOne({
    where: { 
      user_id: userId,
      status: ['pending', 'reviewing'] 
    }
  });
  
  if (pendingApplication) {
    console.log('【后端】用户有待处理申请，拒绝重复提交');
    throw new PtnAppPermissionError(400, '您已有正在处理的申请，请等待审核完成');
  }
  
  console.log('【后端】开始创建合作伙伴申请记录');
  
  // 检查PartnerApplication模型定义
  console.log('【后端】PartnerApplication模型属性:', Object.keys(PartnerApplication.rawAttributes));
  
  try {
    // 准备数据对象，根据申请类型处理字段
    const applicationData = {
      user_id: userId,
      apply_type: formData.apply_type,
      status: 'pending',
      created_at: new Date(),
      
      // 设置联系信息
      contact_person: formData.contact_name || userData.username,
      contact_phone: formData.contact_phone,
      email: formData.contact_email || userData.email,
      description: formData.reason
    };
    
    // 根据申请类型添加特定字段
    if (formData.apply_type === 'company') {
      applicationData.company_name = formData.company_name;
    } else if (formData.apply_type === 'personal') {
      applicationData.personal_name = formData.contact_name;
      applicationData.wechat = formData.wechat;
      applicationData.qq = formData.qq;
    }
    
    console.log('【后端】准备创建的申请数据:', JSON.stringify(applicationData, null, 2));
    
    // 创建申请记录
    const application = await PartnerApplication.create(applicationData);
    
    console.log('【后端】合作伙伴申请创建成功:', application.id);
    
    res.status(201).json({
      success: true,
      message: '申请提交成功，请等待审核',
      data: {
        id: application.id,
        status: application.status,
        created_at: application.created_at
      }
    });
  } catch (dbError) {
    // 记录数据库错误详情
    console.error('【后端】数据库操作失败:', dbError);
    console.error('【后端】SQL错误:', dbError.sql || '未提供SQL语句');
    console.error('【后端】错误细节:', dbError.original || dbError);
    
    // 检查是否为Sequelize验证错误
    if (dbError.name === 'SequelizeValidationError') {
      console.error('【后端】Sequelize验证错误:', dbError.errors.map(e => `${e.path}: ${e.message}`));
    }
    
    // 检查是否为约束错误
    if (dbError.name === 'SequelizeUniqueConstraintError') {
      console.error('【后端】唯一约束错误:', dbError.errors.map(e => `${e.path}: ${e.message}`));
    }
    
    // 检查其他类型的Sequelize错误
    if (dbError.name && dbError.name.startsWith('Sequelize')) {
      console.error('【后端】Sequelize错误类型:', dbError.name);
    }
    
    // 字段名不匹配问题检查
    console.error('【后端】数据库模型字段与提交数据不匹配检查:');
    const modelFields = Object.keys(PartnerApplication.rawAttributes);
    console.error('模型字段:', modelFields);
    console.error('提交字段:', Object.keys(applicationData));
    
    throw new PtnAppError(500, '申请提交失败，数据库操作异常: ' + (dbError.message || '未知错误'));
  }
});

/**
 * 获取合作伙伴信息
 */
const getPartnerInfo = catchPtnAppAsync(async (req, res, next) => {
  const userId = req.user.id;
  
  try {
    // 查询用户的合作伙伴信息
    const partnerInfo = await PartnerInfo.findOne({
      where: { user_id: userId }
    });
    
    if (!partnerInfo) {
      return res.status(404).json({
        success: false,
        message: '未找到合作伙伴信息'
      });
    }
    
    // 查询用户的申请信息以获取更多详情
    const application = await PartnerApplication.findOne({
      where: {
        user_id: userId,
        status: 'approved'
      }
    });
    
    // 构建响应
    const response = {
      success: true,
      id: partnerInfo.user_id,
      code: partnerInfo.partner_code,
      level: partnerInfo.partner_level,
      apply_type: application ? application.apply_type : '',
      company_name: application && application.apply_type === 'company' ? application.company_name : '',
      personal_name: application && application.apply_type === 'personal' ? application.personal_name : '',
      approval_time: partnerInfo.approved_at,
      status: partnerInfo.is_active ? 'active' : 'inactive'
    };
    
    return res.status(200).json(response);
  } catch (error) {
    console.error('获取合作伙伴信息失败:', error);
    return res.status(500).json({
      success: false,
      message: '获取合作伙伴信息失败: ' + (error.message || '服务器内部错误')
    });
  }
});

module.exports = {
  getApplicationStatus,
  checkIsPartner,
  checkHasApplication,
  applyForPartnership,
  getPartnerInfo
}; 