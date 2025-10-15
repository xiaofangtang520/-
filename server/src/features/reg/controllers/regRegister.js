/**
 * 注册控制器
 * 处理用户注册和邮箱验证请求
 */

// 导入本模块和相关模块内的模型
const models = require('../models');
const userModels = require('../../user/models');
const invitationModels = require('../../inv/models');
const passwordUtils = require('../../login/utils/loginPassword');
const { generateAccessToken, generateRefreshToken } = require('../../login/utils/loginToken');
const { generateInvitationCode } = require('../../inv/utils/invCodeGen');
const regDeviceDetector = require('../utils/regDevice');
// 导入功能模块中的服务
const { RegistrationService } = require('../services');
const InvitationCodeService = require('../../inv/services/invitationCodeService');
const {
  UsernameExistsError,
  EmailExistsError,
  InvalidInvitationCodeError,
  RegisterDbError,
  EmailVerificationError
} = require('../utils/errors/regErrors');

// 使用admin-invitations模块的邀请码模型
const adminInvitationModels = require('../../admin-invitations/models');

// 获取需要的模型
const User = userModels.User;
const UserProfile = userModels.UserProfile;
const InvitationRecord = invitationModels.InvitationRecord;
const InvUserCode = invitationModels.InvUserCode;
const sequelize = models.sequelize || userModels.sequelize;

// 初始化服务
const registrationService = new RegistrationService({
  sequelize, 
  models: { 
    User,
    // 使用新模型替代
    InvitationCode: adminInvitationModels.InvitationCode
  }
});

// 初始化邀请码服务
const invitationService = new InvitationCodeService({
  sequelize,
  models: { 
    // 使用新模型替代
    InvitationCode: adminInvitationModels.InvitationCode
  }
});

/**
 * 用户注册处理函数
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 */
async function register(req, res) {
  const { username, password, email, invitationCode, inviteCode } = req.body;
  // 兼容前端发送的inviteCode参数
  const actualInvitationCode = invitationCode || inviteCode;

  try {
    // 验证注册数据
    const validationResult = await registrationService.validateRegistrationData({ username, email });
    
    if (!validationResult.isValid) {
      if (validationResult.errors.username) {
        throw new UsernameExistsError();
      }
      if (validationResult.errors.email) {
        throw new EmailExistsError();
      }
    }

    // 使用邀请码注册
    const userData = {
      username,
      password: await passwordUtils.hashPassword(password),
      email
    };
    
    const user = await registrationService.registerWithInvitationCode(userData, actualInvitationCode);

    // 记录用户注册设备信息
    const ipAddress = req.ip || req.connection.remoteAddress;
    const userAgent = req.get('User-Agent') || '';

    try {
      // 使用原生SQL插入注册信息
      await sequelize.query(
        `INSERT INTO user_registration_info (user_id, register_time, ip_address, user_agent, device)
         VALUES (:userId, :registerTime, :ipAddress, :userAgent, :device)`,
        {
          replacements: {
            userId: user.id,
            registerTime: new Date(),
            ipAddress: ipAddress,
            userAgent: userAgent,
            device: regDeviceDetector.detectDevice(userAgent)
          },
          type: sequelize.QueryTypes.INSERT
        }
      );
    } catch (infoError) {
      // 不阻止注册流程继续
    }

    // 生成访问令牌
    const userInfo = {
      id: user.id,
      username: user.username,
      role: user.role
    };

    const accessToken = generateAccessToken(userInfo);
    const refreshToken = generateRefreshToken(userInfo);

    // 获取用户的邀请码
    const userInvitationCode = await InvUserCode.findOne({
      where: { user_id: user.id }
    });

    // 返回成功响应
    return res.status(201).json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        createdAt: user.createdAt,
        role: user.role
      },
      invitationCode: userInvitationCode ? userInvitationCode.invitation_code : null,
      tokens: {
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    // 如果已经是我们的自定义错误类型，直接抛出
    if (error instanceof UsernameExistsError || 
        error instanceof EmailExistsError || 
        error instanceof InvalidInvitationCodeError) {
      throw error;
    }
    
    throw new RegisterDbError(`注册失败: ${error.message}`, error.message);
  }
}

/**
 * 邮箱验证处理函数
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 */
async function verifyEmail(req, res) {
  const { userId, verificationCode } = req.body;
  
  try {
    // 查找用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      throw new EmailVerificationError('用户不存在');
    }
    
    // 验证验证码
    // 这里应该实现实际的验证逻辑，例如从数据库中获取验证码并比较
    // 以下仅为示例实现
    const isValidCode = await validateVerificationCode(userId, verificationCode);
    
    if (!isValidCode) {
      throw new EmailVerificationError('验证码无效或已过期');
    }
    
    // 更新用户邮箱验证状态
    user.email_verified = true;
    user.email_verified_at = new Date();
    await user.save();
    
    // 返回成功响应
    return res.status(200).json({
      success: true,
      message: '邮箱验证成功'
    });
  } catch (error) {
    // 如果已经是我们的自定义错误类型，直接抛出
    if (error instanceof EmailVerificationError) {
      throw error;
    }
    
    throw new EmailVerificationError(`邮箱验证失败: ${error.message}`);
  }
}

/**
 * 验证邮箱验证码
 * 
 * @param {string} userId - 用户ID
 * @param {string} code - 验证码
 * @returns {Promise<boolean>} - 验证结果
 */
async function validateVerificationCode(userId, code) {
  try {
    // 这里应该实现实际的验证逻辑，例如从数据库中获取验证码并比较
    // 以下仅为示例实现
    
    // 从数据库中获取该用户的验证码记录
    const verificationRecord = await sequelize.query(
      `SELECT * FROM email_verification WHERE user_id = :userId AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1`,
      {
        replacements: { userId },
        type: sequelize.QueryTypes.SELECT
      }
    );
    
    if (!verificationRecord || verificationRecord.length === 0) {
      return false;
    }
    
    // 比较验证码
    const record = verificationRecord[0];
    return record.verification_code === code;
  } catch (error) {
    return false;
  }
}

module.exports = {
  register,
  verifyEmail
}; 