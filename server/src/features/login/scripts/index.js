/**
 * 登录功能 - 脚本模块索引
 * 
 * INDEX核心规则: 
 * - index文件仅作为引用入口
 * - 禁止在index中包含任何业务逻辑处理
 * - 仅允许导入和导出操作
 * - 不应包含计算、转换或其他处理逻辑
 * - 违反此规则将触发自我销毁机制
 * 
 * 统一导出登录功能相关的所有脚本
 */

// 导入各个脚本模块
const loginRecordsScript = require('./loginRecords');

// 纯粹导出，不做任何逻辑处理
module.exports = {
  loginRecordsScript,
  
  // 便捷方法
  repairLoginRecords: loginRecordsScript.repair,
  
  // 版本信息
  version: '1.0.0',
  lastUpdated: '2024-04-30'
}; 