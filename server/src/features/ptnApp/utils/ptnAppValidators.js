/**
 * 合作伙伴申请表单验证工具函数
 */

/**
 * 验证合作伙伴申请表单
 * @param {Object} formData - 申请表单数据
 * @returns {Object} 包含验证结果和错误信息的对象
 */
const validateApplicationForm = (formData) => {
  const errors = {};
  
  // 验证申请类型
  if (!formData.apply_type) {
    errors.apply_type = '请选择申请类型';
  } else if (!['personal', 'company'].includes(formData.apply_type)) {
    errors.apply_type = '申请类型无效';
  }
  
  // 验证公司名称（如果是公司申请）
  if (formData.apply_type === 'company') {
    if (!formData.company_name) {
      errors.company_name = '请输入公司名称';
    } else if (formData.company_name.length < 2) {
      errors.company_name = '公司名称至少需要2个字符';
    } else if (formData.company_name.length > 100) {
      errors.company_name = '公司名称不能超过100个字符';
    }
  }
  
  // 验证联系人姓名
  if (!formData.contact_name) {
    errors.contact_name = '请输入联系人姓名';
  } else if (formData.contact_name.length < 2) {
    errors.contact_name = '联系人姓名至少需要2个字符';
  } else if (formData.contact_name.length > 50) {
    errors.contact_name = '联系人姓名不能超过50个字符';
  }
  
  // 验证联系电话
  if (!formData.contact_phone) {
    errors.contact_phone = '请输入联系电话';
  } else if (!/^1[3-9]\d{9}$/.test(formData.contact_phone)) {
    errors.contact_phone = '请输入有效的手机号码';
  }
  
  // 验证联系邮箱
  if (formData.contact_email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contact_email)) {
      errors.contact_email = '请输入有效的电子邮箱';
    }
  }
  
  // 验证申请理由
  if (!formData.reason) {
    errors.reason = '请输入申请理由';
  } else if (formData.reason.length < 10) {
    errors.reason = '申请理由至少需要10个字符';
  } else if (formData.reason.length > 1000) {
    errors.reason = '申请理由不能超过1000个字符';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors: errors
  };
};

module.exports = {
  validateApplicationForm
}; 