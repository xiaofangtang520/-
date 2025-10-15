const express = require('express');
const router = express.Router();
const registerController = require('../controllers/regRegister');
const { registerValidation } = require('../middleware/regValidators');
const { registerLimiter } = require('../middleware/regRateLimiter');

/**
 * @route   POST /api/register
 * @desc    用户注册
 * @access  Public
 */
router.post('/', registerLimiter, registerValidation, registerController.register);

module.exports = router; 