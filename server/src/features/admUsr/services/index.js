/**
 * 管理员用户服务模块索引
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

// 尝试导入不同命名的服务
const usersService = safeRequire('./admUsrUsers') || 
                   safeRequire('./adminUsers');

// 默认用户服务实现
const defaultUsersService = {
  getAllUsers: async () => {
    console.warn('使用默认用户服务 getAllUsers - 应由实际实现替换');
    return [];
  },
  getUserById: async (id) => {
    console.warn('使用默认用户服务 getUserById - 应由实际实现替换');
    return null;
  },
  createUser: async (userData) => {
    console.warn('使用默认用户服务 createUser - 应由实际实现替换');
    return { id: 0, ...userData };
  },
  updateUser: async (id, userData) => {
    console.warn('使用默认用户服务 updateUser - 应由实际实现替换');
    return { id, ...userData };
  },
  deleteUser: async (id) => {
    console.warn('使用默认用户服务 deleteUser - 应由实际实现替换');
    return true;
  }
};

// 导出服务
module.exports = {
  // 用户管理服务
  ...defaultUsersService,
  ...usersService
}; 