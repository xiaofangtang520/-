/**
 * 登录模块数据模型 - 功能说明：
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有数据模型
 */

// 导入模型
const LoginUserModel = require('./loginUserModel');
const { LoginTokenModel } = require('./loginToken');
const { LoginRecord } = require('./loginRecord');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  LoginUserModel,
  LoginTokenModel,
  LoginRecord
}; 