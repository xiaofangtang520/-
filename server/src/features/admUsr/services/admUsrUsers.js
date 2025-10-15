const { User } = require('../models');
const { Op } = require('sequelize');

/**
 * 获取用户列表
 * @param {object} options - 查询选项
 * @param {number} options.page - 页码
 * @param {number} options.pageSize - 每页记录数
 * @param {string} [options.search] - 搜索关键词
 * @returns {Promise<{rows: Array, count: number}>} 用户列表和总记录数
 */
const getUsersList = async (options = {}) => {
  const { page = 1, pageSize = 10, search = '' } = options;
  const offset = (page - 1) * pageSize;
  
  // 构建查询条件
  const whereClause = {};
  
  if (search) {
    whereClause[Op.or] = [
      { username: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } }
    ];
  }
  
  try {
    // 查询用户列表
    const { rows, count } = await User.findAndCountAll({
      where: whereClause,
      attributes: ['id', 'username', 'email', 'role', 'created_at', 'updated_at'],
      order: [['created_at', 'DESC']],
      limit: parseInt(pageSize, 10),
      offset: parseInt(offset, 10)
    });
    
    // 格式化数据
    const formattedUsers = rows.map(user => ({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role || 'user',
      createdAt: user.created_at,
      lastLoginAt: user.updated_at // 使用updated_at作为最后登录时间
    }));
    
    return {
      users: formattedUsers,
      total: count
    };
  } catch (error) {
    throw new Error('获取用户列表失败');
  }
};

module.exports = {
  getUsersList
};
