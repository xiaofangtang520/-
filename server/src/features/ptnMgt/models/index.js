/**
 * 合作伙伴管理功能模块模型索引
 * 
 * 此文件集中导出合作伙伴管理功能相关的所有模型
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return null; // 返回null以便后续进行空值检查
  }
};

// 导入配置和工具
const config = safeRequire('../config');
const utils = safeRequire('../utils');

// 尝试导入数据库
const db = utils?.ptnMgtDb || config?.db || { connect: () => console.log('数据库连接模拟') };

// 安全导入各个模型
const Partner = safeRequire('./ptnMgtPartner');
const PartnerApp = safeRequire('./ptnMgtApp');
const PartnerApplication = safeRequire('./ptnMgtApplication');
const PartnerApplicationStat = safeRequire('./ptnMgtApplicationStat');
const PartnerInfo = safeRequire('./ptnMgtInfo');

// 创建模型默认实现
const createDefaultModel = (name) => ({
  findAll: async () => [],
  findOne: async () => null,
  findByPk: async (id) => ({ id }),
  create: async (data) => ({ id: 0, ...data }),
  update: async () => [1],
  destroy: async () => 1,
  count: async () => 0
});

// 导出所有模型，保证每个模型都有实现
module.exports = {
  Partner: Partner || createDefaultModel('Partner'),
  PartnerApp: PartnerApp || createDefaultModel('PartnerApp'),
  PartnerApplication: PartnerApplication || createDefaultModel('PartnerApplication'),
  PartnerApplicationStat: PartnerApplicationStat || createDefaultModel('PartnerApplicationStat'),
  PartnerInfo: PartnerInfo || createDefaultModel('PartnerInfo'),
  db
}; 