/**
 * 用户功能模块模型索引
 * 
 * 文件说明：
 * 此文件是用户功能模块的数据模型汇总点，负责集中定义、初始化和关联所有用户相关的数据库模型。
 * 
 * 主要职责：
 * 1. 导入所有用户相关的数据模型定义
 * 2. 统一初始化这些模型，建立与数据库的映射关系
 * 3. 配置模型之间的关联关系（一对一、一对多等）
 * 4. 将初始化好的模型统一导出，供服务层使用
 * 
 * 包含模型：
 * - User: 用户基本信息模型，存储账户核心数据
 * - UserProfile: 用户详细资料模型，存储用户扩展信息
 */

// 只做引用和导出
module.exports = {
  User: require('./usermodel'),
  UserProfile: require('./userprofilemodel'),
  queries: require('./queries'),
  db: require('../utils/userDatabase')
}; 