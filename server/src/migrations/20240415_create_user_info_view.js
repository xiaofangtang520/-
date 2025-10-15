'use strict';

/**
 * 创建用户信息查询视图
 * 整合用户基本信息和最近登录记录
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // MySQL实现
    const createViewQuery = `
      CREATE OR REPLACE VIEW user_info_view AS
      SELECT 
        u.id AS user_id,
        u.username,
        u.email,
        u.created_at,
        lh.login_time AS last_login_at,
        lh.ip_address AS last_login_ip
      FROM 
        users u
      LEFT JOIN 
        (SELECT user_id, MAX(login_time) AS latest_time
         FROM login_history
         GROUP BY user_id) AS latest 
      ON 
        u.id = latest.user_id
      LEFT JOIN 
        login_history lh 
      ON 
        latest.user_id = lh.user_id AND latest.latest_time = lh.login_time;
    `;

    await queryInterface.sequelize.query(createViewQuery);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.sequelize.query('DROP VIEW IF EXISTS user_info_view');
  }
}; 