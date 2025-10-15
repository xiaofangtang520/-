'use strict';

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

module.exports = {
  /**
   * 添加种子数据
   * @param {Object} queryInterface Sequelize查询接口
   * @param {Object} Sequelize Sequelize构造函数
   * @returns {Promise} 数据填充结果
   */
  up: async (queryInterface, Sequelize) => {
    // 创建一个初始管理员用户
    const adminId = uuidv4();
    const adminPass = await bcrypt.hash('Admin123!', 12);
    
    // 创建初始邀请码
    const invitationCodeId = uuidv4();
    const now = new Date();
    const expiresAt = new Date();
    expiresAt.setDate(now.getDate() + 30); // 30天后过期
    
    // 插入邀请码
    await queryInterface.bulkInsert('invitation_codes', [{
      id: invitationCodeId,
      code: 'ADMIN123456',
      status: 'active',
      usageLimit: 10,
      usageCount: 0,
      expiresAt,
      description: '初始管理员邀请码',
      createdAt: now,
      updatedAt: now
    }]);
    
    // 插入管理员用户
    await queryInterface.bulkInsert('users', [{
      id: adminId,
      username: 'admin@example.com',
      password: adminPass,
      createdAt: now,
      updatedAt: now
    }]);
    
    // 更新邀请码的创建者为管理员
    await queryInterface.bulkUpdate('invitation_codes', {
      createdById: adminId
    }, {
      id: invitationCodeId
    });
    
    // 创建一些测试邀请码
    const testCodes = [
      {
        id: uuidv4(),
        code: 'TEST123456',
        status: 'active',
        usageLimit: 5,
        usageCount: 0,
        createdById: adminId,
        description: '测试邀请码1',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        code: 'TEST234567',
        status: 'active',
        usageLimit: 1,
        usageCount: 0,
        createdById: adminId,
        description: '测试邀请码2',
        createdAt: now,
        updatedAt: now
      },
      {
        id: uuidv4(),
        code: 'TEST345678',
        status: 'active',
        usageLimit: 3,
        usageCount: 0,
        createdById: adminId,
        description: '测试邀请码3',
        createdAt: now,
        updatedAt: now
      }
    ];
    
    await queryInterface.bulkInsert('invitation_codes', testCodes);
  },

  /**
   * 删除种子数据
   * @param {Object} queryInterface Sequelize查询接口
   * @param {Object} Sequelize Sequelize构造函数
   * @returns {Promise} 数据清除结果
   */
  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('users', { username: 'admin@example.com' });
    await queryInterface.bulkDelete('invitation_codes', { 
      code: ['ADMIN123456', 'TEST123456', 'TEST234567', 'TEST345678'] 
    });
  }
}; 