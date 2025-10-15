/**
 * 用户路由定义
 * 
 * 文件说明：
 * 此文件定义了与用户功能相关的所有HTTP路由，将客户端请求映射到对应的控制器方法。
 * 
 * 主要职责：
 * 1. 创建用户功能的Express路由器实例
 * 2. 定义各个API端点的HTTP方法、URL路径和处理函数
 * 3. 配置每个路由所需的中间件（认证、验证等）
 * 4. 将完整配置的路由器导出供应用程序使用
 * 
 * 包含路由：
 * - GET /api/user/profile: 获取用户详细资料
 * - POST /api/user/profile/update: 更新用户资料
 * - GET /api/user/stats: 获取用户统计数据
 * - GET /api/user/current: 获取当前登录用户基本信息
 */

try {
  const express = require('express');
  const router = express.Router();
  const { authMiddleware } = require('../../login/utils/loginToken');
  const {
    getUserProfile,
    getUserStats,
    getCurrentUser,
    updateUserProfile
  } = require('../controllers/userController');
  const { profileValidation } = require('../middleware/validators');

  try {
    // 用户资料相关路由
    router.get('/profile', authMiddleware, getUserProfile);
    router.post('/profile/update', authMiddleware, profileValidation, updateUserProfile);

    // 用户统计路由
    router.get('/stats', authMiddleware, getUserStats);

    // 当前用户信息
    router.get('/current', authMiddleware, getCurrentUser);
  } catch (error) {
    console.error('用户路由配置失败:', error.message);
    // 添加错误处理路由
    router.use('*', (req, res) => res.status(500).json({
      success: false,
      message: '用户路由配置错误'
    }));
  }

  module.exports = router;
} catch (error) {
  console.error('用户路由模块加载失败:', error.message);
  // 创建空路由器避免引用出错
  const express = require('express');
  const router = express.Router();
  
  router.use('*', (req, res) => res.status(500).json({
    success: false,
    message: '用户路由模块加载失败'
  }));
  
  module.exports = router;
} 