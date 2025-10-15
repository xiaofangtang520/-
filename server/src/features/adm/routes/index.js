const express = require('express');
const router = express.Router();

// 移除不存在的模块引用
// const userManagementRoutes = require('./userManagementRoutes');
const adminRoutes = require('./admAdmin');
const adminPartnerRoutes = require('./admPartner');
// const invitationRoutes = require('./invitationRoutes');
const logRoutes = require('./admLog');

// 调试路由已移除

// 移除使用不存在模块的行
// router.use('/user', userManagementRoutes);
router.use('/partner', adminPartnerRoutes);
// router.use('/invitation', invitationRoutes);
router.use('/log', logRoutes);
router.use('/', adminRoutes);

// 注意：
// - 用户管理功能已移至admin-users模块
// - 基本管理员功能通过 /api/admin/* 访问
// - 其他模块化功能通过独立的路径访问

module.exports = router; 