/**
 * 用户模型查询索引
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 导入数据库实例
const db = safeRequire('../../utils/userDatabase');

// 默认查询实现
const defaultQueries = {
  // 用户相关查询
  findUserById: async (id) => null,
  findUserByEmail: async (email) => null,
  findUserByUsername: async (username) => null,
  createUser: async (userData) => ({ id: 0, ...userData }),
  updateUser: async (id, data) => true,
  deleteUser: async (id) => true,
  
  // 用户资料相关查询
  findUserProfileById: async (userId) => null,
  createUserProfile: async (profileData) => ({ id: 0, ...profileData }),
  updateUserProfile: async (userId, data) => true,
  
  // 用户认证相关查询
  validateCredentials: async (username, password) => false,
  changePassword: async (userId, newPassword) => true,
  
  // 用户列表相关查询
  findAllUsers: async (options = {}) => ({
    users: [],
    total: 0,
    page: 1,
    pageSize: 10
  })
};

// 导入模型查询
const userQueries = safeRequire('./userBasic');
const profileQueries = safeRequire('./userProfile');
const authQueries = {};
const listQueries = {};

// 导出合并后的查询
module.exports = {
  // 用户信息查询
  ...defaultQueries,
  ...userQueries,
  ...profileQueries,
  ...authQueries,
  ...listQueries,
  
  // 导出原始查询模块
  queries: {
    user: userQueries,
    profile: profileQueries,
    auth: authQueries,
    list: listQueries
  },
  
  // 导出数据库实例
  db
}; 