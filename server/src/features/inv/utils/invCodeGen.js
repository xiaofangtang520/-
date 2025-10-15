/**
 * 邀请码生成工具
 */

/**
 * 生成随机邀请码
 * @param {number} length 邀请码长度，默认8位
 * @returns {string} 生成的邀请码
 */
const generateInvitationCode = (length = 8) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
};

module.exports = {
  generateInvitationCode
}; 