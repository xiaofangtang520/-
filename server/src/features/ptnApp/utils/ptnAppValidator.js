/**
 * 合作伙伴应用模块验证器
 */
const { ApplicationValidationError } = require('./ptnAppError');

/**
 * 验证应用基本信息
 * @param {Object} data 应用数据
 * @throws {ApplicationValidationError} 验证失败时抛出错误
 */
const validateApplicationBasic = (data) => {
  if (!data) {
    throw new ApplicationValidationError('应用数据不能为空');
  }

  if (!data.name) {
    throw new ApplicationValidationError('应用名称不能为空', 'name');
  }

  if (data.name.length < 2 || data.name.length > 50) {
    throw new ApplicationValidationError('应用名称长度必须在2-50个字符之间', 'name');
  }

  if (!data.description) {
    throw new ApplicationValidationError('应用描述不能为空', 'description');
  }

  if (data.description.length < 10 || data.description.length > 500) {
    throw new ApplicationValidationError('应用描述长度必须在10-500个字符之间', 'description');
  }

  return true;
};

/**
 * 验证应用联系信息
 * @param {Object} data 联系人数据
 * @throws {ApplicationValidationError} 验证失败时抛出错误
 */
const validateApplicationContact = (data) => {
  if (!data) {
    throw new ApplicationValidationError('联系人数据不能为空');
  }

  if (!data.contactName) {
    throw new ApplicationValidationError('联系人姓名不能为空', 'contactName');
  }

  if (!data.contactEmail) {
    throw new ApplicationValidationError('联系人邮箱不能为空', 'contactEmail');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(data.contactEmail)) {
    throw new ApplicationValidationError('联系人邮箱格式不正确', 'contactEmail');
  }

  if (!data.contactPhone) {
    throw new ApplicationValidationError('联系人电话不能为空', 'contactPhone');
  }

  // 简单的中国手机号验证，可根据需要调整
  const phoneRegex = /^1[3-9]\d{9}$/;
  if (!phoneRegex.test(data.contactPhone)) {
    throw new ApplicationValidationError('联系人电话格式不正确', 'contactPhone');
  }

  return true;
};

/**
 * 验证应用技术信息
 * @param {Object} data 技术信息数据
 * @throws {ApplicationValidationError} 验证失败时抛出错误
 */
const validateApplicationTechnical = (data) => {
  if (!data) {
    throw new ApplicationValidationError('技术信息不能为空');
  }

  if (!data.redirectUris) {
    throw new ApplicationValidationError('重定向URI不能为空', 'redirectUris');
  }

  // 验证重定向URI是否为有效的URL
  try {
    data.redirectUris.split(',').forEach(uri => {
      uri = uri.trim();
      if (uri && !uri.startsWith('http://') && !uri.startsWith('https://')) {
        throw new ApplicationValidationError('重定向URI必须以http://或https://开头', 'redirectUris');
      }
    });
  } catch (error) {
    if (error instanceof ApplicationValidationError) {
      throw error;
    }
    throw new ApplicationValidationError('重定向URI格式不正确', 'redirectUris');
  }

  return true;
};

/**
 * 完整的应用验证
 * @param {Object} data 完整的应用数据
 * @throws {ApplicationValidationError} 验证失败时抛出错误
 */
const validateApplication = (data) => {
  validateApplicationBasic(data);
  validateApplicationContact(data);
  validateApplicationTechnical(data);
  return true;
};

module.exports = {
  validateApplicationBasic,
  validateApplicationContact,
  validateApplicationTechnical,
  validateApplication
}; 