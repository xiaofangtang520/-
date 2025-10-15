const express = require('express');
const router = express.Router();
const appMarketController = require('../controllers/appMarket');

// 获取应用市场列表
router.get('/list', appMarketController.getAppList);

module.exports = router; 