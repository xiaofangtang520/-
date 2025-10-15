const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const { verifyAdminRole } = require('../middleware/admRole');

// 这里可以添加正式的合作伙伴管理功能

module.exports = router; 