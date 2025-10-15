/**
 * 管理员邀请服务
 * 扩展了基本的邀请码服务，添加管理员特有的功能
 */
const invitationCodeService = require('../../inv/services/invitationCodeService');

class AdminInvitationService extends invitationCodeService {
  /**
   * 批量创建邀请码
   * @param {Object} data 基本邀请码数据
   * @param {Number} count 创建数量
   * @returns {Promise<Array>} 创建的邀请码列表
   */
  async batchCreateInvitationCodes(data, count = 1) {
    const promises = [];
    for (let i = 0; i < count; i++) {
      promises.push(this.createInvitationCode(data));
    }
    return Promise.all(promises);
  }

  /**
   * 撤销邀请码
   * @param {String} code 邀请码
   * @returns {Promise<Boolean>} 是否成功
   */
  async revokeInvitationCode(code) {
    const result = await this.InvitationCode.update(
      { status: 'expired' },
      { where: { code } }
    );
    return result[0] > 0;
  }

  /**
   * 查询邀请码使用情况统计
   * @param {Number} adminId 管理员ID
   * @returns {Promise<Object>} 统计结果
   */
  async getInvitationStats(adminId) {
    const totalCount = await this.InvitationCode.count({
      where: { createdById: adminId }
    });
    
    const activeCount = await this.InvitationCode.count({
      where: { 
        createdById: adminId,
        status: 'active'
      }
    });
    
    const usedCount = await this.InvitationCode.count({
      where: { 
        createdById: adminId,
        status: 'used'
      }
    });
    
    const expiredCount = await this.InvitationCode.count({
      where: { 
        createdById: adminId,
        status: 'expired'
      }
    });
    
    return {
      total: totalCount,
      active: activeCount,
      used: usedCount,
      expired: expiredCount
    };
  }
  
  /**
   * 获取按管理员分组的邀请码统计
   * @returns {Promise<Array>} 统计结果
   */
  async getInvitationStatsByAdmin() {
    // 使用原始SQL查询实现分组统计
    const query = `
      SELECT 
        u.id, 
        u.username, 
        u.email,
        COUNT(ic.id) AS total_codes,
        SUM(CASE WHEN ic.status = 'active' THEN 1 ELSE 0 END) AS active_codes,
        SUM(CASE WHEN ic.status = 'used' THEN 1 ELSE 0 END) AS used_codes,
        SUM(CASE WHEN ic.status = 'expired' THEN 1 ELSE 0 END) AS expired_codes
      FROM 
        users u
      LEFT JOIN 
        invitation_codes ic ON u.id = ic.createdById
      WHERE 
        u.role = 'admin'
      GROUP BY 
        u.id, u.username, u.email
      ORDER BY 
        total_codes DESC
    `;
    
    const [results] = await this.db.sequelize.query(query);
    return results;
  }
}

module.exports = AdminInvitationService; 