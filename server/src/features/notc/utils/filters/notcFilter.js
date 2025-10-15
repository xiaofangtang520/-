const { Op } = require('sequelize');

/**
 * 构建通知查询过滤条件
 */
const buildNoticeFilters = (queryParams = {}) => {
  const filters = {
    where: {
      active: true // 默认只查询激活状态的通知
    }
  };
  
  // 按重要性过滤
  if (queryParams.importance) {
    filters.where.importance = parseInt(queryParams.importance);
  }
  
  // 按标题关键词搜索
  if (queryParams.keyword) {
    filters.where.title = {
      [Op.like]: `%${queryParams.keyword}%`
    };
  }
  
  // 按创建日期范围过滤
  if (queryParams.startDate || queryParams.endDate) {
    filters.where.createdAt = {};
    
    if (queryParams.startDate) {
      filters.where.createdAt[Op.gte] = new Date(queryParams.startDate);
    }
    
    if (queryParams.endDate) {
      // 设置结束日期为当天的23:59:59
      const endDate = new Date(queryParams.endDate);
      endDate.setHours(23, 59, 59, 999);
      filters.where.createdAt[Op.lte] = endDate;
    }
  }
  
  // 是否包含非激活状态的通知（仅管理员）
  if (queryParams.includeInactive === 'true') {
    delete filters.where.active;
  }
  
  return filters;
};

/**
 * 应用分页参数
 */
const applyPagination = (filters, queryParams = {}) => {
  const page = parseInt(queryParams.page) || 1;
  const limit = parseInt(queryParams.limit) || 10;
  
  return {
    ...filters,
    limit,
    offset: (page - 1) * limit
  };
};

/**
 * 应用排序规则
 */
const applySorting = (filters, queryParams = {}) => {
  const { sortBy = 'createdAt', order = 'desc' } = queryParams;
  const validSortFields = ['createdAt', 'importance', 'title'];
  
  // 默认排序规则：按重要性和创建时间降序
  let orderRules = [
    ['importance', 'DESC'],
    ['createdAt', 'DESC']
  ];
  
  // 如果提供了有效的排序字段
  if (validSortFields.includes(sortBy)) {
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    
    // 替换主排序规则
    if (sortBy === 'importance') {
      orderRules[0] = ['importance', sortOrder];
    } else if (sortBy === 'createdAt') {
      orderRules = [['createdAt', sortOrder], ['importance', 'DESC']];
    } else if (sortBy === 'title') {
      orderRules = [['title', sortOrder], ['importance', 'DESC'], ['createdAt', 'DESC']];
    }
  }
  
  return {
    ...filters,
    order: orderRules
  };
};

module.exports = {
  buildNoticeFilters,
  applyPagination,
  applySorting
}; 