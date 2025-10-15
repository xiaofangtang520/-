/**
 * 注册服务
 * 处理用户注册过程中的验证和数据处理
 */
const InvitationCodeService = require('../../inv/services/invitationCodeService');

class RegistrationService {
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
      this.User = options.db.models.User;
    } else {
      // 新的注入方式
      this.sequelize = options.sequelize;
      this.User = options.models ? options.models.User : null;
      
      // 如果没有提供模型，尝试从sequelize获取
      if (!this.User && this.sequelize && this.sequelize.models) {
        this.User = this.sequelize.models.User;
      }
      
      this.db = {
        sequelize: this.sequelize,
        models: {
          User: this.User,
          InvitationCode: options.models ? options.models.InvitationCode : (this.sequelize ? this.sequelize.models.InvitationCode : null)
        }
      };
    }
    
    // 确保始终有一个User模型
    if (!this.User) {
      throw new Error('User模型未提供');
    }
    
    // 初始化邀请码服务
    this.invitationService = new InvitationCodeService(options);
  }

  /**
   * 使用邀请码注册新用户
   * @param {Object} userData 用户数据
   * @param {String} invitationCode 邀请码
   * @returns {Promise<Object>} 创建的用户
   */
  async registerWithInvitationCode(userData, invitationCode) {
    // 开始事务
    const transaction = await this.sequelize.transaction();

    try {
      // 验证邀请码
      const validInvitation = await this.invitationService.validateInvitationCode(invitationCode);
      
      if (!validInvitation) {
        throw new Error('邀请码无效或已过期');
      }
      
      // 创建用户
      const user = await this.User.create({
        ...userData,
        invitationCodeId: validInvitation.id
      }, { transaction });
      
      // 使用邀请码
      await this.invitationService.useInvitationCode(invitationCode, user.id);
      
      // 提交事务
      await transaction.commit();
      
      return user;
    } catch (error) {
      // 回滚事务
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * 验证用户注册数据
   * @param {Object} userData 用户数据
   * @returns {Promise<Object>} 验证结果
   */
  async validateRegistrationData(userData) {
    const errors = {};
    
    // 验证邮箱是否已存在
    if (userData.email) {
      const existingUser = await this.User.findOne({
        where: { email: userData.email }
      });
      
      if (existingUser) {
        errors.email = '该邮箱已被注册';
      }
    }
    
    // 验证用户名是否已存在
    if (userData.username) {
      const existingUser = await this.User.findOne({
        where: { username: userData.username }
      });
      
      if (existingUser) {
        errors.username = '该用户名已被使用';
      }
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

module.exports = RegistrationService; 