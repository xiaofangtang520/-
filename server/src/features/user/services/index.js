/**
 * 用户模块服务索引
 * 
 * 此文件负责集中导出用户功能下的所有服务
 */

// 只做引用和导出
module.exports = {
  user: require('./useraccount'),
  cache: require('./usercache'),
  redis: require('./userstorage'),
  rateLimit: require('./userrate')
}; 