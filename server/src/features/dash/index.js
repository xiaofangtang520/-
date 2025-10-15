/**
 * 仪表盘功能模块索引
 * 
 * 此文件作为仪表盘功能模块的胶水层，负责:
 * 1. 导入和组织该功能下的所有组件
 * 2. 建立组件之间的依赖关系
 * 3. 将功能作为一个整体导出
 */

// 通过各目录的index.js导入组件
const controllers = require('./controllers');
const services = require('./services');

// 导出为一个统一的模块，符合features/index.js引用方式
module.exports = {
  name: 'dashboard',
  title: '仪表盘',
  group: '数据展示',
  
  // 主要导出用于外部直接引用的组件
  controllers,
  
  // 内部组件，可供其他模块使用
  services
}; 