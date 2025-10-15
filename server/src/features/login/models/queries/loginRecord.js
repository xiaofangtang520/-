/**
 * 登录记录查询 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 创建登录记录
 *    - 查询登录历史
 *    - 分析登录行为
 * 
 * 2. 查询接口：
 *    - createLoginRecord: 创建记录
 *    - getUserLoginRecords: 获取用户记录
 *    - getRecentLoginRecords: 获取最近记录
 *    - getLoginRecordsByDateRange: 按日期查询
 * 
 * 3. 数据处理：
 *    - 数据验证
 *    - 分页处理
 *    - 排序功能
 * 
 * 4. 性能优化：
 *    - 查询缓存
 *    - 索引使用
 *    - 结果限制
 */

const { LoginRecord, User, sequelize } = require('../index');
const { Op } = require('sequelize');
const logger = require('../../utils/loginLogger').forModule('MODEL_QUERY_LOGINRECORD');

/**
 * 创建登录记录
 * @param {Object} loginData - 登录数据
 * @param {number} loginData.userId - 用户ID
 * @param {string} loginData.ipAddress - IP地址
 * @param {string} loginData.userAgent - 用户代理字符串
 * @param {string} [loginData.device] - 设备类型
 * @param {string} [loginData.location] - 登录地点
 * @returns {Promise<Object>} 创建的登录记录
 * @throws {Error} 创建失败时抛出错误
 */
const createLoginRecord = async (loginData) => {
  try {
    // 数据验证
    if (!loginData.userId) {
      throw new Error('用户ID不能为空');
    }
    
    if (!loginData.ipAddress) {
      throw new Error('IP地址不能为空');
    }
    
    if (!loginData.userAgent) {
      throw new Error('用户代理信息不能为空');
    }
    
    // 解析设备类型（可选）
    const device = loginData.device || parseDeviceFromUserAgent(loginData.userAgent);
    
    // 创建登录记录
    const loginRecord = await LoginRecord.create({
      user_id: loginData.userId,
      ip_address: loginData.ipAddress,
      user_agent: loginData.userAgent,
      device,
      location: loginData.location || null,
      login_time: new Date()
    });
    
    // 更新用户的最后登录时间
    await User.update(
      { last_login_at: loginRecord.login_time },
      { where: { id: loginData.userId } }
    );
    
    return loginRecord;
  } catch (error) {
    logger.error('创建登录记录失败:', error);
    throw error;
  }
};

/**
 * 获取用户的登录历史记录（分页）
 * @param {number} userId - 用户ID
 * @param {Object} options - 查询选项
 * @param {number} [options.page=1] - 页码
 * @param {number} [options.limit=10] - 每页记录数
 * @param {string} [options.orderBy='login_time'] - 排序字段
 * @param {string} [options.order='DESC'] - 排序方向
 * @returns {Promise<Object>} 分页结果对象
 */
const getUserLoginRecords = async (userId, options = {}) => {
  try {
    if (!userId) {
      throw new Error('用户ID不能为空');
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const offset = (page - 1) * limit;
    const orderBy = options.orderBy || 'login_time';
    const order = options.order || 'DESC';
    
    // 查询总记录数
    const count = await LoginRecord.count({
      where: { user_id: userId }
    });
    
    // 查询记录
    const records = await LoginRecord.findAll({
      where: { user_id: userId },
      order: [[orderBy, order]],
      limit,
      offset
    });
    
    // 计算总页数
    const totalPages = Math.ceil(count / limit);
    
    return {
      records,
      total: count,
      page,
      limit,
      totalPages
    };
  } catch (error) {
    logger.error('获取用户登录记录失败:', error);
    throw error;
  }
};

/**
 * 获取用户最近的N条登录记录
 * @param {number} userId - 用户ID
 * @param {number} [limit=5] - 记录数量
 * @returns {Promise<Object[]>} 登录记录数组
 */
const getRecentLoginRecords = async (userId, limit = 5) => {
  try {
    if (!userId) {
      throw new Error('用户ID不能为空');
    }

    if (limit < 1) {
      throw new Error('记录数量必须大于0');
    }

    const records = await LoginRecord.findAll({
      where: { user_id: userId },
      order: [['login_time', 'DESC']],
      limit
    });
    
    return records;
  } catch (error) {
    logger.error('获取最近登录记录失败:', error);
    throw error;
  }
};

/**
 * 获取指定时间范围内的登录记录
 * @param {number} userId - 用户ID
 * @param {Date} startDate - 开始日期
 * @param {Date} endDate - 结束日期
 * @param {Object} options - 查询选项
 * @param {number} [options.page=1] - 页码
 * @param {number} [options.limit=10] - 每页记录数
 * @returns {Promise<Object>} 分页结果对象
 */
const getLoginRecordsByDateRange = async (userId, startDate, endDate, options = {}) => {
  try {
    if (!userId) {
      throw new Error('用户ID不能为空');
    }

    if (!startDate || !endDate) {
      throw new Error('开始日期和结束日期不能为空');
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const offset = (page - 1) * limit;
    
    const whereClause = {
      user_id: userId,
      login_time: {
        [Op.between]: [startDate, endDate]
      }
    };
    
    // 查询总记录数
    const count = await LoginRecord.count({
      where: whereClause
    });
    
    // 查询记录
    const records = await LoginRecord.findAll({
      where: whereClause,
      order: [['login_time', 'DESC']],
      limit,
      offset
    });
    
    // 计算总页数
    const totalPages = Math.ceil(count / limit);
    
    return {
      records,
      total: count,
      page,
      limit,
      totalPages,
      dateRange: { startDate, endDate }
    };
  } catch (error) {
    logger.error('按日期范围获取登录记录失败:', error);
    throw error;
  }
};

/**
 * 从用户代理字符串中解析设备类型
 * @param {string} userAgent - 用户代理字符串
 * @returns {string} 设备类型描述
 */
const parseDeviceFromUserAgent = (userAgent) => {
  try {
    if (!userAgent) return 'Unknown';
    
    // 简单的设备类型判断逻辑
    if (/iPhone|iPad|iPod/i.test(userAgent)) {
      return 'iOS';
    } else if (/Android/i.test(userAgent)) {
      return 'Android';
    } else if (/Windows Phone/i.test(userAgent)) {
      return 'Windows Phone';
    } else if (/Windows/i.test(userAgent)) {
      return 'Windows PC';
    } else if (/Macintosh|MacIntel|MacPPC|Mac68K/i.test(userAgent)) {
      return 'Mac';
    } else if (/Linux/i.test(userAgent)) {
      return 'Linux';
    }
    
    return 'Other';
  } catch (error) {
    logger.error('解析用户代理字符串失败:', error);
    return 'Unknown';
  }
};

module.exports = {
  createLoginRecord,
  getUserLoginRecords,
  getRecentLoginRecords,
  getLoginRecordsByDateRange
}; 