const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const { verifyAdminRole } = require('../middleware/admRole');
const { getOperationLogs, getLoginLogs } = require('../controllers/admLog');

// 操作日志
router.get('/operation', authMiddleware, verifyAdminRole, getOperationLogs);

// 登录日志
router.get('/login', authMiddleware, verifyAdminRole, getLoginLogs);

module.exports = router; 