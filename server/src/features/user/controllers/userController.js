/**
 * 用户控制器
 * 
 * 文件说明：
 * 此控制器处理与用户相关的所有HTTP请求，包括用户信息查询、资料更新等功能。
 * 作为MVC架构中的控制器层，负责接收请求、调用服务层、返回响应。
 * 
 * 主要职责：
 * 1. 接收和验证来自路由的HTTP请求
 * 2. 调用用户服务层处理业务逻辑
 * 3. 格式化响应数据并返回给客户端
 * 4. 处理请求过程中的异常情况
 * 
 * 支持的API端点：
 * - GET /api/user/current: 获取当前登录用户信息
 * - GET /api/user/profile: 获取用户的详细资料
 * - POST /api/user/profile/update: 更新用户资料
 * - GET /api/user/stats: 获取用户相关统计数据
 */

try {
  const { AppError } = require('../utils/userError');
  const { catchAsync } = require('../utils/userError');
  const { userService } = require('../services');

  /**
   * 获取当前登录用户信息
   * @route GET /api/user/current
   */
  const getCurrentUser = catchAsync(async (req, res, next) => {
    try {
      // 获取当前用户ID（从JWT令牌中解析）
      const userId = req.user.id;
      
      // 使用用户服务获取用户信息（使用缓存）
      const user = await userService.getUserById(userId);
      
      // 如果用户不存在，返回404错误
      if (!user) {
        return next(new AppError('用户不存在', 404));
      }
      
      // 返回用户信息
      return res.status(200).json({
        success: true,
        data: {
          id: user.id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
          lastLoginAt: user.updatedAt // 使用updatedAt作为最后登录时间的近似值
        }
      });
    } catch (error) {
      return next(new AppError(`获取当前用户信息失败: ${error.message}`, 500));
    }
  });

  /**
   * 获取用户资料
   * @route GET /api/user/profile
   */
  const getUserProfile = catchAsync(async (req, res, next) => {
    try {
      const userId = req.user.id;
      
      const profile = await userService.getUserProfile(userId);
      
      if (!profile) {
        return next(new AppError('用户资料不存在', 404));
      }
      
      return res.status(200).json({
        success: true,
        data: profile
      });
    } catch (error) {
      return next(new AppError(`获取用户资料失败: ${error.message}`, 500));
    }
  });

  /**
   * 更新用户资料
   * @route POST /api/user/profile/update
   */
  const updateUserProfile = catchAsync(async (req, res, next) => {
    try {
      const userId = req.user.id;
      const profileData = req.body;
      
      console.log('更新用户资料请求数据:', profileData);
      
      // 调用用户服务进行更新
      const updatedProfile = await userService.updateUserProfile(userId, profileData);
      
      if (!updatedProfile) {
        return next(new AppError('更新用户资料失败', 500));
      }
      
      return res.status(200).json({
        success: true,
        message: '更新用户资料成功',
        data: updatedProfile
      });
    } catch (error) {
      console.error('更新用户资料失败:', error);
      return next(new AppError('更新用户资料失败: ' + error.message, 500));
    }
  });

  /**
   * 获取用户统计数据
   * @route GET /api/user/stats
   */
  const getUserStats = catchAsync(async (req, res, next) => {
    try {
      const userId = req.user.id;
      
      const stats = await userService.getUserStats(userId);
      
      return res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      return next(new AppError(`获取用户统计数据失败: ${error.message}`, 500));
    }
  });

  module.exports = {
    getCurrentUser,
    getUserProfile,
    getUserStats,
    updateUserProfile
  };
} catch (error) {
  console.error('用户控制器模块加载失败:', error.message);
  // 导出空方法避免引用出错
  module.exports = {
    getCurrentUser: (req, res, next) => next(new Error('用户控制器加载失败')),
    getUserProfile: (req, res, next) => next(new Error('用户控制器加载失败')),
    getUserStats: (req, res, next) => next(new Error('用户控制器加载失败')),
    updateUserProfile: (req, res, next) => next(new Error('用户控制器加载失败'))
  };
} 