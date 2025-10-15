const nodemailer = require('nodemailer');

// 从环境变量获取邮箱配置
const emailUser = process.env.EMAIL_USER || 'your-email@qq.com';
const emailPass = process.env.EMAIL_PASS || 'your-email-password';

/**
 * 邮件发送配置
 */
const emailConfig = {
  service: 'qq', // 可以是'gmail', 'outlook', 'qq'等
  host: 'smtp.qq.com',
  port: 465,
  secure: true,
  auth: {
    user: emailUser,
    pass: emailPass
  }
};

/**
 * 创建邮件传输器
 */
const transporter = nodemailer.createTransport(emailConfig);

/**
 * 发送密码重置邮件
 * @param {string} to 收件人邮箱
 * @param {string} resetUrl 重置链接
 * @returns {Promise} 发送结果
 */
const sendPasswordResetEmail = async (to, resetUrl) => {
  try {
    console.log(`尝试向 ${to} 发送密码重置邮件...`);

    const mailOptions = {
      from: `"邀请码管理系统" <${emailConfig.auth.user}>`,
      to,
      subject: '密码重置请求',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
          <h2 style="color: #4a6ee0;">密码重置</h2>
          <p>您好，</p>
          <p>我们收到了您的密码重置请求。如果您没有请求重置密码，请忽略此邮件。</p>
          <p>点击下面的链接重置您的密码：</p>
          <p><a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #4a6ee0; color: white; text-decoration: none; border-radius: 4px;">重置密码</a></p>
          <p>或者复制以下链接到浏览器地址栏：</p>
          <p style="word-break: break-all;">${resetUrl}</p>
          <p>此链接将在1小时后失效。</p>
          <p>祝好，</p>
          <p>邀请码管理系统团队</p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('密码重置邮件已发送: %s', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('发送密码重置邮件失败:', error);
    return { success: false, error: error.message };
  }
};

/**
 * 测试邮件连接
 * @returns {Promise<boolean>} 连接是否成功
 */
const verifyEmailConnection = async () => {
  try {
    console.log('正在验证邮件服务器连接...');
    await transporter.verify();
    console.log('邮件服务器连接成功');
    return true;
  } catch (error) {
    console.error('邮件服务器连接失败:', error);
    return false;
  }
};

module.exports = {
  sendPasswordResetEmail,
  verifyEmailConnection
}; 