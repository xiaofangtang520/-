const { SystemNotice } = require('../index');
const { Op } = require('sequelize');

/**
 * 获取当前有效的系统公告
 * @param {Object} options 查询选项
 * @param {Number} options.limit 限制返回条数
 * @param {String} options.importance 公告重要性过滤
 * @param {Boolean} options.includeContent 是否包含公告内容
 * @returns {Promise<Array>} 系统公告列表
 */
const getActiveSystemNotices = async ({ limit = 5, importance = null, includeContent = true } = {}) => {
  const now = new Date();
  
  // 构建查询条件
  const where = {
    active: true,
    [Op.and]: [
      {
        [Op.or]: [
          { start_date: null },
          { start_date: { [Op.lte]: now } }
        ]
      },
      {
        [Op.or]: [
          { end_date: null },
          { end_date: { [Op.gte]: now } }
        ]
      }
    ]
  };
  
  // 如果指定了重要性，添加到查询条件
  if (importance) {
    where.importance = importance;
  }
  
  // 构建属性选择
  const attributes = includeContent 
    ? undefined  // 包含所有字段
    : ['id', 'title', 'importance', 'created_at', 'start_date', 'end_date'];
  
  // 执行查询
  return await SystemNotice.findAll({
    where,
    attributes,
    order: [
      ['importance', 'DESC'],  // 按重要性降序（critical > important > normal）
      ['created_at', 'DESC']   // 同等重要性下，按创建时间降序
    ],
    limit
  });
};

/**
 * 获取系统公告详情
 * @param {Number} id 公告ID
 * @returns {Promise<Object>} 公告详情
 */
const getSystemNoticeById = async (id) => {
  return await SystemNotice.findByPk(id);
};

/**
 * 获取特定重要性的系统公告
 * @param {String} importance 公告重要性('normal', 'important', 'critical')
 * @param {Number} limit 限制返回条数
 * @returns {Promise<Array>} 系统公告列表
 */
const getSystemNoticesByImportance = async (importance, limit = 10) => {
  return await SystemNotice.findAll({
    where: { importance, active: true },
    order: [['created_at', 'DESC']],
    limit
  });
};

/**
 * 获取最近的系统公告
 * @param {Number} days 近几天的公告
 * @param {Number} limit 限制返回条数
 * @returns {Promise<Array>} 系统公告列表
 */
const getRecentSystemNotices = async (days = 7, limit = 10) => {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return await SystemNotice.findAll({
    where: {
      created_at: { [Op.gte]: cutoffDate },
      active: true
    },
    order: [['created_at', 'DESC']],
    limit
  });
};

module.exports = {
  getActiveSystemNotices,
  getSystemNoticeById,
  getSystemNoticesByImportance,
  getRecentSystemNotices
}; 