const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const invitationController = require('../controllers/invInvitation');
const userInvitationController = require('../controllers/invUserInvitation');
const { verifyInvitationCodeValidation } = require('../middleware/validators');
const { invitationLimiter } = require('../middleware/rateLimiter');

/**
 * @route   GET /api/invitation/records
 * @desc    获取用户邀请记录
 * @access  Private
 */
router.get('/records', authMiddleware, invitationController.getInvitationRecords);

/**
 * @route   GET /api/invitation/code
 * @desc    获取用户邀请码
 * @access  Private
 */
router.get('/code', authMiddleware, userInvitationController.getUserInvitationCode);

/**
 * @route   GET /api/invitation/code/stats
 * @desc    获取邀请码使用统计
 * @access  Private
 */
router.get('/code/stats', authMiddleware, userInvitationController.getInvitationStats);

/**
 * @route   POST /api/invitation/verify-code
 * @desc    验证邀请码
 * @access  Public
 */
router.post('/verify-code', invitationLimiter, verifyInvitationCodeValidation, invitationController.verifyInvitationCode);

module.exports = router; 