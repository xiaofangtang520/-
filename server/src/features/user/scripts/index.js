/**
 * 用户模块脚本索引
 * 
 * 此文件负责集中导出用户功能下的所有脚本
 * 注意：脚本通常不会被直接导入，而是通过命令行运行
 */

// 只做引用和导出
module.exports = {
  fixProfileModel: require('./userfixmodel'),
  fixUserProfiles: require('./userfixprofiles'),
  createTestUser: require('./usercreate'),
  testApi: require('./testApi'),
  runUserCenterMigrations: require('./usermigrate'),
  runProfileMigrations: require('./userprofilemigrate'),
  addProfileFields: require('./useraddfields')
}; 