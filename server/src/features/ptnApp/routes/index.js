const express = require('express');
// 引入tokenUtils中的authMiddleware来替代auth.js中的authenticateToken
const { authMiddleware } = require('../../login/utils/loginToken');
const applicationController = require('../controllers/ptnAppApplication');

const router = express.Router();

// 添加一个可公开访问的测试路由
router.get('/test', (req, res) => {
  return res.json({
    success: true,
    message: '测试路由正常访问'
  });
});

// 使用统一的验证中间件
router.get('/check-status', authMiddleware, applicationController.checkIsPartner);

// 其他路由使用标准方式
// 所有路由都需要身份验证
const securedRouter = express.Router();
securedRouter.use(authMiddleware);

// 检查用户是否有进行中的申请 - 原始路由
securedRouter.get('/application/check', applicationController.checkHasApplication);

// 添加与前端匹配的别名路由
securedRouter.get('/check-application', applicationController.checkHasApplication);

// 提交合作伙伴申请 - 原始路由
securedRouter.post('/application/apply', applicationController.applyForPartnership);

// 添加与前端匹配的别名路由
securedRouter.post('/submit-application', applicationController.applyForPartnership);

// 获取申请状态详情
securedRouter.get('/application/status', applicationController.getApplicationStatus);

// 将安全路由合并到主路由
router.use(securedRouter);

module.exports = router; 