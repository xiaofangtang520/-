const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');
const { verifyAdminRole } = require('../middleware/admPAppRole');

// 安全引入控制器
const safeRequire = (path) => {
  try {
    return require(path);
  } catch (error) {
    console.error(`加载管理员合作伙伴应用控制器失败: ${error.message}`);
    // 返回模拟控制器，确保路由可用
    return {
      getPartnerApplications: (req, res) => res.status(501).json({ 
        success: false, 
        message: '管理员合作伙伴应用控制器未实现' 
      }),
      getPartnerApplication: (req, res) => res.status(501).json({ 
        success: false, 
        message: '管理员合作伙伴应用控制器未实现' 
      }),
      reviewPartnerApplication: (req, res) => res.status(501).json({ 
        success: false, 
        message: '管理员合作伙伴应用控制器未实现' 
      })
    };
  }
};

// 尝试多个可能的控制器名称
const adminPartnerController = safeRequire('../controllers/admPAppController') || 
                               safeRequire('../controllers/adminPartnerApplicationController');

/**
 * @route   GET /api/admin-partner-applications
 * @desc    获取合作伙伴申请列表
 * @access  Admin
 */
router.get('/', authMiddleware, verifyAdminRole, adminPartnerController.getPartnerApplications);

/**
 * @route   GET /api/admin-partner-applications/:id
 * @desc    获取单个申请详情
 * @access  Admin
 */
router.get('/:id', authMiddleware, verifyAdminRole, adminPartnerController.getPartnerApplication);

/**
 * @route   POST /api/admin-partner-applications/:id/review
 * @desc    审核合作伙伴申请
 * @access  Admin
 */
router.post('/:id/review', authMiddleware, verifyAdminRole, adminPartnerController.reviewPartnerApplication);

module.exports = router;
