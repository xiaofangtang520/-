const express = require('express');
const router = express.Router();
const noticesController = require('../controllers/notcNotices');
const { optionalAuthMiddleware } = require('../../login/utils/loginToken');
const { handleNoticeErrors } = require('../utils/errors');

// 添加通知模块特定错误处理中间件
router.use(handleNoticeErrors);

/**
 * @route   GET /api/system/notices
 * @desc    获取系统公告
 * @access  Public (Optional Auth)
 */
router.get('/notices', optionalAuthMiddleware, noticesController.getSystemNotices);

/**
 * @route   GET /api/system/notices/unread/count
 * @desc    获取未读通知数量
 * @access  Public (Optional Auth)
 */
router.get('/notices/unread/count', optionalAuthMiddleware, noticesController.getUnreadNoticeCount);

/**
 * @route   POST /api/system/notices/:id/read
 * @desc    标记单个通知为已读
 * @access  Private
 */
router.post('/notices/:id/read', optionalAuthMiddleware, noticesController.markNoticeAsRead);

/**
 * @route   POST /api/system/notices/read-all
 * @desc    标记所有通知为已读
 * @access  Private
 */
router.post('/notices/read-all', optionalAuthMiddleware, noticesController.markAllNoticesAsRead);

module.exports = router; 