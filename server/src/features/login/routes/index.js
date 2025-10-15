/**
 * 登录功能 - 路由模块索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有路由
 */

const express = require('express');
const router = express.Router();

// 导入路由模块
const authRoutes = require('./loginAuth');
const loginRoutes = require('./login');
const tokenRoutes = require('./loginToken');

// 注册路由
router.use('/auth', authRoutes);
router.use('/login', loginRoutes);
router.use('/token', tokenRoutes);

// 纯粹导出路由，不做任何逻辑处理
module.exports = router; 