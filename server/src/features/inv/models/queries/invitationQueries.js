/**
 * 邀请码相关数据库查询功能
 * 实现邀请码验证、生成、管理等功能
 */
const { User, InvitationCode, sequelize } = require('../index');
const { Op } = require('sequelize');
const crypto = require('crypto');

/**
 * 生成随机邀请码
 * @returns {string} 生成的邀请码
 */
const generateRandomCode = () => {
  return crypto
    .randomBytes(8)
    .toString('hex')
    .toUpperCase()
    .substring(0, 12);
};

/**
 * 验证邀请码有效性
 * @param {string} code - 邀请码
 * @returns {Promise<Object>} 验证结果对象 { valid: boolean, code?: Object, message?: string }
 */
const verifyInvitationCode = async (code) => {
  if (!code) {
    return { valid: false, message: '邀请码不能为空' };
  }
  
  const invitationCode = await InvitationCode.findOne({
    where: { code },
    include: [
      {
        model: User,
        as: 'createdBy',
        attributes: ['id', 'username']
      }
    ]
  });
  
  if (!invitationCode) {
    return { valid: false, message: '邀请码不存在' };
  }
  
  if (invitationCode.status !== 'active') {
    return { valid: false, message: `邀请码状态为${invitationCode.status}` };
  }
  
  if (invitationCode.expiresAt && new Date() > invitationCode.expiresAt) {
    // 更新过期状态
    invitationCode.status = 'expired';
    await invitationCode.save();
    return { valid: false, message: '邀请码已过期' };
  }
  
  if (invitationCode.usageCount >= invitationCode.usageLimit) {
    // 更新使用状态
    invitationCode.status = 'used';
    await invitationCode.save();
    return { valid: false, message: '邀请码已达到使用上限' };
  }
  
  return { 
    valid: true, 
    code: {
      id: invitationCode.id,
      code: invitationCode.code,
      createdBy: invitationCode.createdBy,
      expiresAt: invitationCode.expiresAt,
      usageLimit: invitationCode.usageLimit,
      usageCount: invitationCode.usageCount
    }
  };
};

/**
 * 为用户生成新邀请码
 * @param {string} userId - 用户ID
 * @param {Object} options - 邀请码选项 { expiresIn?: number, usageLimit?: number, description?: string }
 * @returns {Promise<Object>} 新创建的邀请码对象
 */
const generateInvitationCode = async (userId, options = {}) => {
  const {
    expiresIn = 7 * 24 * 60 * 60 * 1000, // 默认7天过期
    usageLimit = 1, // 默认使用次数限制为1
    description = ''
  } = options;
  
  // 检查用户是否存在
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('用户不存在');
  }
  
  // 生成邀请码
  let code, existingCode;
  do {
    code = generateRandomCode();
    existingCode = await InvitationCode.findOne({ where: { code } });
  } while (existingCode);
  
  // 计算过期时间
  const expiresAt = expiresIn ? new Date(Date.now() + expiresIn) : null;
  
  // 创建邀请码
  const invitationCode = await InvitationCode.create({
    code,
    createdById: userId,
    status: 'active',
    usageLimit,
    usageCount: 0,
    expiresAt,
    description
  });
  
  return invitationCode;
};

/**
 * 使邀请码过期
 * @param {string} codeId - 邀请码ID
 * @returns {Promise<boolean>} 是否成功将邀请码设置为过期
 */
const expireInvitationCode = async (codeId) => {
  const transaction = await sequelize.transaction();
  
  try {
    const invitationCode = await InvitationCode.findByPk(codeId, {
      lock: transaction.LOCK.UPDATE,
      transaction
    });
    
    if (!invitationCode) {
      throw new Error('邀请码不存在');
    }
    
    if (invitationCode.status !== 'active') {
      throw new Error(`邀请码状态为${invitationCode.status}，无法设置为过期`);
    }
    
    invitationCode.status = 'expired';
    await invitationCode.save({ transaction });
    
    await transaction.commit();
    return true;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

/**
 * 列出用户创建的所有邀请码
 * @param {string} userId - 用户ID
 * @param {Object} options - 查询选项 { status?: string, page?: number, limit?: number }
 * @returns {Promise<Object>} 邀请码列表及分页信息
 */
const listUserInvitationCodes = async (userId, options = {}) => {
  const {
    status,
    page = 1,
    limit = 10
  } = options;
  
  const where = { createdById: userId };
  
  // 如果指定了状态，添加到查询条件
  if (status) {
    where.status = status;
  }
  
  // 计算偏移量
  const offset = (page - 1) * limit;
  
  // 查询邀请码
  const { count, rows } = await InvitationCode.findAndCountAll({
    where,
    limit,
    offset,
    order: [['createdAt', 'DESC']],
    include: [
      {
        model: User,
        as: 'usedBy',
        attributes: ['id', 'username', 'createdAt']
      }
    ]
  });
  
  // 计算总页数
  const totalPages = Math.ceil(count / limit);
  
  return {
    invitationCodes: rows,
    pagination: {
      total: count,
      page,
      limit,
      totalPages
    }
  };
};

module.exports = {
  verifyInvitationCode,
  generateInvitationCode,
  expireInvitationCode,
  listUserInvitationCodes
}; 