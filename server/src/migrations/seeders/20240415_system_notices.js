'use strict';

/**
 * 系统公告种子数据
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 获取当前时间
    const now = new Date();
    // 创建一周后的日期
    const oneWeekLater = new Date(now);
    oneWeekLater.setDate(oneWeekLater.getDate() + 7);
    // 创建一个月后的日期
    const oneMonthLater = new Date(now);
    oneMonthLater.setMonth(oneMonthLater.getMonth() + 1);
    // 创建昨天的日期
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    
    await queryInterface.bulkInsert('system_notices', [
      {
        title: '欢迎使用邀请码平台',
        content: '感谢您使用我们的邀请码平台系统，如有问题请联系管理员。',
        importance: 'normal',
        active: true,
        created_at: now,
        updated_at: now
      },
      {
        title: '系统维护通知',
        content: '系统将于本周六晚间10点进行例行维护，预计停机2小时。所有服务将在此期间不可用，请提前安排您的使用时间。',
        importance: 'important',
        active: true,
        start_date: now,
        end_date: oneWeekLater,
        created_at: now,
        updated_at: now
      },
      {
        title: '重要安全更新',
        content: '我们发布了重要的安全更新，请及时修改您的密码并确保您的账户安全。如果发现任何可疑活动，请立即联系管理员。',
        importance: 'critical',
        active: true,
        created_at: now,
        updated_at: now
      },
      {
        title: '新功能发布：批量邀请码生成',
        content: '<p>我们很高兴地宣布，新的批量邀请码生成功能已经上线！</p><ul><li>一次生成多达100个邀请码</li><li>支持自定义有效期</li><li>导出为Excel表格</li></ul><p>立即体验这一全新功能！</p>',
        importance: 'important',
        active: true,
        start_date: oneWeekLater,
        end_date: oneMonthLater,
        created_at: now,
        updated_at: now
      },
      {
        title: '用户反馈调查',
        content: '为了提升您的使用体验，我们诚邀您参与一项简短的用户反馈调查。您的意见对我们非常重要，完成调查的用户将获得额外5个邀请码。',
        importance: 'normal',
        active: false,
        start_date: yesterday,
        end_date: oneWeekLater,
        created_at: now,
        updated_at: now
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('system_notices', null, {});
  }
}; 