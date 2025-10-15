const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/ptnMgtApp');
const { authMiddleware } = require('../../login/utils/loginToken');
const { AppError } = require('../utils/ptnMgtError');



// 合作伙伴检查中间件
const checkPartnerStatus = (req, res, next) => {


  if (!req.user || !req.user.id) {
    console.log('【后端路由】用户未登录，拒绝访问');
    return next(new AppError('请先登录', 401));
  }
  
  // 直接从用户对象中获取is_partner标志
  if (!req.user.is_partner) {
    console.log('【后端路由】用户不是合作伙伴，拒绝访问');
    return next(new AppError('您不是合作伙伴，无法访问此功能', 403));
  }
  
  // 用户是合作伙伴，允许继续

  next();
};

// 添加专门的合作伙伴状态检查路由
// GET /api/partner/check-partner-status

router.get('/check-partner-status', 
  authMiddleware,
  applicationController.checkPartnerStatus
);

// 应用管理路由 - 路径与前端匹配

// 应用列表 - GET /api/partner/applications
router.get('/applications', 
  (req, res, next) => {
   
    next();
  },
  authMiddleware, 
  (req, res, next) => {
    
    next();
  },
  checkPartnerStatus, 
  (req, res, next) => {
    
    next();
  },
  applicationController.getApplications
);

// 创建应用 - POST /api/partner/applications

router.post('/applications', 
  (req, res, next) => {

    next();
  },
  authMiddleware, 
  checkPartnerStatus, 
  applicationController.createApplication
);

// 获取应用详情 - GET /api/partner/applications/:id

router.get('/applications/:id', 
  (req, res, next) => {

    next();
  },
  authMiddleware, 
  checkPartnerStatus, 
  applicationController.getApplicationDetail
);

// 更新应用 - PUT /api/partner/applications/:id

router.put('/applications/:id', 
  (req, res, next) => {

    next();
  },
  authMiddleware, 
  checkPartnerStatus, 
  applicationController.updateApplication
);

// 删除应用 - DELETE /api/partner/applications/:id

router.delete('/applications/:id', 
  (req, res, next) => {

    next();
  },
  authMiddleware, 
  checkPartnerStatus, 
  applicationController.deleteApplication
);


module.exports = router; 