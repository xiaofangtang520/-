/**
 * 用户模块工具索引
 * 
 * 此文件负责集中导出用户功能下的所有工具函数
 */

// 只做引用和导出
module.exports = {
  db: require('./userDatabase'),
  errorHandler: require('./userError').userErrorHandler
}; 