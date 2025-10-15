/**
 * 用户模块控制器索引
 * 
 * 文件说明：
 * 此文件是用户模块所有控制器的集合点，统一管理和导出所有与用户相关的控制器组件。
 * 
 * 主要职责：
 * 1. 导入用户功能下的所有控制器组件
 * 2. 将这些控制器以结构化的方式导出，便于其他模块引用
 * 3. 提供模块化的控制器访问接口，增强代码组织性
 * 
 * 包含控制器：
 * - userController: 处理用户基本操作（查询、创建、更新等）
 */

try {
  // 导入各控制器
  const userController = require('./userController');

  // 导出所有控制器
  module.exports = {
    user: userController,
    // 可以添加其他控制器
  };
} catch (error) {
  console.error('用户控制器加载失败:', error.message);
  // 导出空对象避免引用出错
  module.exports = {
    user: {}
  };
}