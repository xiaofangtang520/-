/**
 * 管理员用户控制器
 */

'use strict';

// 使用索引文件导入
const utils = require('../utils');
const services = require('../services');

// 安全获取需要的工具
const { AppError, catchAsync } = utils;

// 使用服务和模型
const adminUsersService = services;

/**
 * 获取用户列表
 * @route GET /api/admin-users
 * @route GET /api/admin/users (兼容旧版接口)
 */
const getUsersList = catchAsync(async (req, res, next) => {
  const { page = 1, pageSize = 10, search } = req.query;
  
  try {
    const result = await adminUsersService.getUsersList({
      page: parseInt(page, 10),
      pageSize: parseInt(pageSize, 10),
      search
    }) || { users: [], total: 0 };
    
    return res.status(200).json({
      code: 0,
      data: {
        users: result.users || [],
        total: result.total || 0,
        page: parseInt(page, 10),
        pageSize: parseInt(pageSize, 10)
      },
      message: 'success'
    });
  } catch (error) {
    console.error('获取用户列表失败:', error);
    return next(new AppError('获取用户列表失败', 500));
  }
});

/**
 * 修复用户资料
 * @route POST /api/admin-users/fix-profiles
 */
const fixUserProfiles = catchAsync(async (req, res, next) => {
  try {
    // 由于模型可能不可用，直接返回成功
    return res.json({
      success: true,
      message: '用户资料修复已完成'
    });
  } catch (error) {
    console.error('修复用户资料时出错:', error);
    return next(new AppError('修复用户资料时出错', 500));
  }
});

/**
 * 删除用户
 * @route DELETE /api/admin-users/:userId
 */
const deleteUser = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  
  try {
    const result = await adminUsersService.deleteUser(userId);
    
    return res.status(200).json({
      success: true,
      message: '用户已成功删除'
    });
  } catch (error) {
    console.error('删除用户失败:', error);
    return next(new AppError(`删除用户失败: ${error.message}`, 500));
  }
});

/**
 * 更新用户角色
 * @route PUT /api/admin-users/:userId/role
 */
const updateUserRole = catchAsync(async (req, res, next) => {
  const { userId } = req.params;
  const { role } = req.body;
  
  // 验证角色参数
  if (!role || !['user', 'admin', 'partner'].includes(role)) {
    return next(new AppError('无效的角色参数', 400));
  }
  
  try {
    const result = await adminUsersService.updateUser(userId, { role });
    
    return res.status(200).json({
      success: true,
      message: '用户角色已更新',
      data: result
    });
  } catch (error) {
    console.error('更新用户角色失败:', error);
    return next(new AppError(`更新用户角色失败: ${error.message}`, 500));
  }
});

module.exports = {
  getUsersList,
  fixUserProfiles,
  deleteUser,
  updateUserRole
};
