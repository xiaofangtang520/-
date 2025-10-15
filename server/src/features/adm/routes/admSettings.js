const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const { verifyAdminRole } = require('../middleware/admRole');
const {
  getSystemSettings,
  updateSystemSettings
} = require('../controllers/admSettings');

/**
 * @route   GET /api/admin/settings
 * @desc    获取系统设置
 * @access  Private (Admin)
 */
router.get('/', authMiddleware, verifyAdminRole, getSystemSettings);

/**
 * @route   PUT /api/admin/settings
 * @desc    更新系统设置
 * @access  Private (Admin)
 */
router.put('/', authMiddleware, verifyAdminRole, updateSystemSettings);

module.exports = router; 