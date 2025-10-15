'use strict';

/**
 * 更新用户资料表，添加缺失的字段
 * 添加email, gender, birthday, website和address字段到user_profiles表
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // 添加email字段
      await queryInterface.addColumn('user_profiles', 'email', {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '邮箱地址'
      });
      console.log('✅ 添加email字段成功');
    } catch (error) {
      console.log('⚠️ email字段可能已存在:', error.message);
    }

    try {
      // 添加gender字段
      await queryInterface.addColumn('user_profiles', 'gender', {
        type: Sequelize.ENUM('male', 'female', 'other', 'prefer_not_to_say'),
        defaultValue: 'prefer_not_to_say',
        allowNull: false,
        comment: '性别'
      });
      console.log('✅ 添加gender字段成功');
    } catch (error) {
      console.log('⚠️ gender字段可能已存在:', error.message);
    }

    try {
      // 添加birthday字段
      await queryInterface.addColumn('user_profiles', 'birthday', {
        type: Sequelize.DATEONLY,
        allowNull: true,
        comment: '生日'
      });
      console.log('✅ 添加birthday字段成功');
    } catch (error) {
      console.log('⚠️ birthday字段可能已存在:', error.message);
    }

    try {
      // 添加website字段
      await queryInterface.addColumn('user_profiles', 'website', {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '个人网站'
      });
      console.log('✅ 添加website字段成功');
    } catch (error) {
      console.log('⚠️ website字段可能已存在:', error.message);
    }

    try {
      // 添加address字段
      await queryInterface.addColumn('user_profiles', 'address', {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: '地址'
      });
      console.log('✅ 添加address字段成功');
    } catch (error) {
      console.log('⚠️ address字段可能已存在:', error.message);
    }

    console.log('✅ 用户资料表字段更新完成');
  },

  async down(queryInterface, Sequelize) {
    // 回滚操作：删除添加的字段
    try { await queryInterface.removeColumn('user_profiles', 'email'); } catch (e) {}
    try { await queryInterface.removeColumn('user_profiles', 'gender'); } catch (e) {}
    try { await queryInterface.removeColumn('user_profiles', 'birthday'); } catch (e) {}
    try { await queryInterface.removeColumn('user_profiles', 'website'); } catch (e) {}
    try { await queryInterface.removeColumn('user_profiles', 'address'); } catch (e) {}
  }
}; 