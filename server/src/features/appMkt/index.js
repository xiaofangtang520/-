const express = require('express');
const router = express.Router();

router.use('/appMarket', require('./routes/appMarket'));
 
module.exports = router; 