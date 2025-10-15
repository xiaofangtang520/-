/**
 * 管理员合作伙伴申请功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员合作伙伴申请相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - admPAppDb: 数据库相关工具函数
 *    - admPAppErrorHandler: 错误处理工具函数
 */

// 只做引用和导出
module.exports = {
  ...require('./admPAppDb'),
  ...require('./admPAppErrorHandler')
}; 