/**
 * 应用管理模块模型导出文件
 */

const admAppList = require('./admAppList');
const admAppGroup = require('./admAppGroup');
const admAppRelation = require('./admAppRelation');

// 定义模型之间的关联关系
admAppRelation.belongsTo(admAppList, { foreignKey: 'app_id', as: 'appInfo' });
admAppRelation.belongsTo(admAppGroup, { foreignKey: 'group_id', as: 'group' });
admAppGroup.hasMany(admAppRelation, { foreignKey: 'group_id', as: 'apps' });

// 导出所有模型
module.exports = {
  AppList: admAppList,
  AppGroup: admAppGroup,
  UserAppRelation: admAppRelation
}; 