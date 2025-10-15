const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../login/utils/loginToken');

// 安全导入控制器
const safeRequire = (path) => {
  try {
    return require(path);
  } catch (error) {
    console.error(`加载合作伙伴状态控制器失败: ${error.message}`);
    // 返回模拟控制器，确保路由可用
    return {
      isPartner: (req, res) => {
        console.log('使用模拟合作伙伴状态控制器');
        return res.status(200).json({
          success: true,
          isPartner: false,
          message: '模拟响应: 不是合作伙伴'
        });
      }
    };
  }
};

// 尝试加载不同可能名称的控制器
const partnerStatusController = safeRequire('../controllers/ptnStController') || 
                               safeRequire('../controllers/partnerStatusController');

/**
 * 简单接口：检查用户是否为合作伙伴
 * GET /api/partner-status/is-partner
 */
router.get('/is-partner', authMiddleware, partnerStatusController.isPartner);

module.exports = router; 