/**
 * 应用管理主路由配置
 */

const express = require('express');
const router = express.Router();
const appController = require('../controllers');
const { auth } = require('../middleware');

// 所有应用管理路由需要管理员权限
router.use(auth.verifyToken);
router.use(auth.isAdmin);

// 应用CRUD操作路由
router.get('/apps', appController.getAllApps);
router.get('/apps/:appId', appController.getAppById);
router.post('/apps', appController.createApp);
router.put('/apps/:appId', appController.updateApp);
router.delete('/apps/:appId', appController.deleteApp);

// 特殊查询路由
router.get('/apps/recommended', appController.getRecommendedApps);
router.get('/apps/category/:category', appController.getAppsByCategory);

module.exports = router; 