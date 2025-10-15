/**
 * 邀请码服务
 * 处理邀请码的创建、验证、使用等业务逻辑
 */
const { Op } = require('sequelize');
// 移除invitationCode引用
// const invitationCodeModel = require('../models/invitationCode');

class InvitationCodeService {
  /**
   * 构造函数
   * @param {Object} options 配置选项
   * @param {Object} options.sequelize Sequelize实例
   * @param {Object} options.models 数据模型
   */
  constructor(options = {}) {
    if (options.db) {
      // 兼容旧版本传入db对象的方式
      this.db = options.db;
      this.sequelize = options.db.sequelize;
      this.InvitationCode = options.db.models.InvitationCode;
    } else {
      // 新的注入方式
      this.sequelize = options.sequelize;
      this.InvitationCode = options.models ? options.models.InvitationCode : null;
      
      // 如果没有提供模型，尝试从sequelize获取
      if (!this.InvitationCode && this.sequelize && this.sequelize.models) {
        this.InvitationCode = this.sequelize.models.InvitationCode;
      }
      
      this.db = {
        sequelize: this.sequelize,
        models: {
          InvitationCode: this.InvitationCode,
          User: options.models ? options.models.User : (this.sequelize ? this.sequelize.models.User : null)
        }
      };
    }
    
    // 确保始终有一个InvitationCode模型
    if (!this.InvitationCode) {
      throw new Error('InvitationCode模型未提供');
    }
  }

  /**
   * 创建新的邀请码
   * @param {Object} data 邀请码数据
   * @param {Number} data.usageLimit 使用次数限制
   * @param {Date} data.expiresAt 过期时间
   * @param {Number} data.createdById 创建者ID
   * @param {String} data.description 邀请码描述
   * @returns {Promise<Object>} 创建的邀请码
   */
  async createInvitationCode(data) {
    const code = this.generateUniqueCode();
    return this.InvitationCode.create({
      code,
      usageLimit: data.usageLimit || 1,
      expiresAt: data.expiresAt,
      createdById: data.createdById,
      description: data.description
    });
  }

  /**
   * 生成唯一的邀请码
   * @returns {String} 生成的邀请码
   */
  generateUniqueCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  /**
   * 验证邀请码是否有效
   * @param {String} code 邀请码
   * @returns {Promise<Object>} 邀请码数据或null
   */
  async validateInvitationCode(code) {
    const invitationCode = await this.InvitationCode.findOne({
      where: {
        code,
        status: 'active',
        [Op.or]: [
          { expiresAt: null },
          { expiresAt: { [Op.gt]: new Date() } }
        ],
        usageCount: { [Op.lt]: this.db.col('usageLimit') }
      }
    });
    
    return invitationCode;
  }

  /**
   * 使用邀请码
   * @param {String} code 邀请码
   * @param {Number} userId 使用者ID
   * @returns {Promise<Object>} 更新后的邀请码数据
   */
  async useInvitationCode(code, userId) {
    const invitationCode = await this.validateInvitationCode(code);
    
    if (!invitationCode) {
      throw new Error('邀请码无效或已过期');
    }
    
    // 更新邀请码使用计数
    invitationCode.usageCount += 1;
    
    // 如果达到使用限制，标记为已使用
    if (invitationCode.usageCount >= invitationCode.usageLimit) {
      invitationCode.status = 'used';
    }
    
    // 设置使用者ID
    if (userId && !invitationCode.usedById) {
      invitationCode.usedById = userId;
    }
    
    await invitationCode.save();
    return invitationCode;
  }

  /**
   * 获取邀请码列表
   * @param {Object} filters 过滤条件
   * @param {Number} page 页码
   * @param {Number} pageSize 每页数量
   * @returns {Promise<Object>} 分页结果
   */
  async listInvitationCodes(filters = {}, page = 1, pageSize = 10) {
    const where = {};
    
    if (filters.status) {
      where.status = filters.status;
    }
    
    if (filters.createdById) {
      where.createdById = filters.createdById;
    }
    
    const { count, rows } = await this.InvitationCode.findAndCountAll({
      where,
      limit: pageSize,
      offset: (page - 1) * pageSize,
      order: [['createdAt', 'DESC']],
      include: [
        { 
          model: this.db.models.User, 
          as: 'createdBy',
          attributes: ['id', 'username', 'email']
        },
        { 
          model: this.db.models.User, 
          as: 'usedBy',
          attributes: ['id', 'username', 'email']
        }
      ]
    });
    
    return {
      total: count,
      page,
      pageSize,
      data: rows
    };
  }
}

module.exports = InvitationCodeService; 