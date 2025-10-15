/**
 * 邀请功能模块模型索引
 * 
 * 此文件集中导出邀请功能相关的所有模型
 * 所有具体模型实现均已移至各自的文件中
 */

// 安全引用函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`引用模型 ${modulePath} 失败:`, error.message);
    // 返回空对象，确保引用不会完全失败
    return {
      name: modulePath.split('/').pop(),
      isError: true,
      error: error.message
    };
  }
};

// 引用各个模型文件
const InvitationCode = safeRequire('./invitationCode');
const InvitationRecord = safeRequire('./invitationRecord');
const InvUserCode = safeRequire('./invUserCode');

// 引用查询
const queries = safeRequire('./queries');

// 导出所有模型
module.exports = {
  InvitationCode,
  InvitationRecord,
  InvUserCode,
  queries
}; 