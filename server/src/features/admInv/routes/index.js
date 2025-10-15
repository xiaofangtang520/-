const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const { verifyAdminRole } = require('../middleware/admInvRole');
const adminInvitationController = require('../controllers/admInvInvitation');

/**
 * @route   GET /api/admin-invitations/codes
 * @desc    获取邀请码列表
 * @access  Admin
 */
router.get('/codes', authMiddleware, verifyAdminRole, adminInvitationController.getInvitationCodes);

module.exports = router; 