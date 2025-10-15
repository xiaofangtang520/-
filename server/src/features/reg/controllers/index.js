/**
 * 注册功能模块控制器索引
 * 
 * 本文件负责集中导出所有与注册相关的控制器
 */

const registerController = require('./regRegister');

module.exports = {
  // 用户注册控制器
  register: registerController.register,
  
  // 直接导出控制器对象，便于直接引用
  registerController
}; 