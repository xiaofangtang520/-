const { User, PasswordReset, sequelize } = require('../models');
const { AppError } = require('../utils/fgtPwdError');
const { catchAsync } = require('../utils/fgtPwdError');
const { hashPassword } = require('../../login/utils/passwordUtils');
const { sendPasswordResetEmail } = require('../services');
const crypto = require('crypto');
const { Op } = require('sequelize');

/**
 * 忘记密码
 * 处理用户忘记密码请求，生成重置令牌并发送邮件
 */
const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  if (!email) {
    return next(new AppError('请提供邮箱地址', 400, 'email'));
  }

  try {
    // 查找用户
    const user = await User.findOne({
      where: { email },
      attributes: ['id', 'username', 'email']
    });

    // 用户不存在，但为了安全不直接告诉用户
    if (!user) {
      // 返回成功假象，但实际上不发送邮件
      return res.status(200).json({
        success: true,
        message: '如果该邮箱存在，我们已向其发送了密码重置链接'
      });
    }

    // 生成重置令牌
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 3600000); // 1小时后过期

    // 保存重置令牌到数据库
    await PasswordReset.create({
      user_id: user.id,
      token: resetToken,
      expires_at: resetTokenExpiry,
      used: false
    });

    // 生成密码重置链接
    const frontendUrl = process.env.FRONTEND_URL || `${req.protocol}://${req.get('host')}`;
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;

    // 临时禁用邮件发送功能，直接返回令牌
    console.log(`【临时修改】密码重置功能已禁用邮件发送，直接返回令牌: ${resetToken} 用于 ${email}`);

    // 返回成功响应，无论在什么环境下都返回令牌
    return res.status(200).json({
      success: true,
      message: '已生成密码重置令牌（邮件发送功能已临时禁用）',
      resetToken: resetToken,
      resetUrl: resetUrl
    });
  } catch (error) {
    console.error('忘记密码处理失败:', error);
    return next(new AppError('处理忘记密码请求时出错', 500));
  }
});

/**
 * 重置密码
 * 验证重置令牌并允许用户设置新密码
 */
const resetPassword = catchAsync(async (req, res, next) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return next(new AppError('请提供令牌和新密码', 400));
  }

  try {
    // 查找令牌记录
    const resetRecord = await PasswordReset.findOne({
      where: {
        token,
        used: false,
        expires_at: {
          [Op.gt]: new Date() // 令牌未过期
        }
      }
    });

    if (!resetRecord) {
      return next(new AppError('无效或过期的重置令牌', 400, 'token'));
    }

    // 获取用户
    const user = await User.findByPk(resetRecord.user_id);

    if (!user) {
      return next(new AppError('用户不存在', 404));
    }

    // 加密新密码
    const hashedPassword = await hashPassword(password);

    // 使用事务确保数据一致性
    const transaction = await sequelize.transaction();

    try {
      // 更新密码
      await user.update({ password: hashedPassword }, { transaction });

      // 标记令牌为已使用
      await resetRecord.update({ used: true }, { transaction });

      // 提交事务
      await transaction.commit();

      // 返回成功响应
      return res.status(200).json({
        success: true,
        message: '密码已成功重置，请使用新密码登录'
      });
    } catch (error) {
      // 回滚事务
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    console.error('重置密码失败:', error);
    return next(new AppError('重置密码失败', 500));
  }
});

module.exports = {
  forgotPassword,
  resetPassword
}; 