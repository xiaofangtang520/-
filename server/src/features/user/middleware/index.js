/**
 * 用户模块中间件索引
 * 
 * 此文件负责集中导出用户功能下的所有中间件
 */

// 只做引用和导出
module.exports = {
  auth: require('./userauth'),
  rateLimiter: require('./userratelimit'),
  validators: require('./uservalidators')
}; 