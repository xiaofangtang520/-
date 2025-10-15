/**
 * 功能模块索引
 * 仅用于引用各功能模块的index.js文件
 * 使用安全引用机制确保单个模块错误不影响整体系统
 */

// 安全引用函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`引用模块 ${modulePath} 失败:`, error.message);
    // 返回空对象，确保引用不会完全失败
    return {
      name: modulePath.split('/').pop(),
      status: 'error',
      error: error.message,
      isError: true
    };
  }
};

// 安全引用各功能模块
const modules = {
  adm: safeRequire('./adm'),
  admInv: safeRequire('./admInv'),
  admPApp: safeRequire('./admPApp'),
  admPtn: safeRequire('./admPtn'),
  admUsr: safeRequire('./admUsr'),
  dash: safeRequire('./dash'),
  fgtPwd: safeRequire('./fgtPwd'),
  inv: safeRequire('./inv'),
  login: safeRequire('./login'),
  notc: safeRequire('./notc'),
  ptnApp: safeRequire('./ptnApp'),
  ptnMgt: safeRequire('./ptnMgt'),
  ptnSt: safeRequire('./ptnSt'),
  reg: safeRequire('./reg'),
  user: safeRequire('./user')
};

// 记录模块加载状态
const loadedModules = Object.entries(modules).filter(([_, mod]) => !mod.isError).length;
const failedModules = Object.entries(modules).filter(([_, mod]) => mod.isError).length;

console.log(`模块加载状态: 成功 ${loadedModules}, 失败 ${failedModules}`);
if (failedModules > 0) {
  console.log('失败模块列表:');
  Object.entries(modules)
    .filter(([_, mod]) => mod.isError)
    .forEach(([name, mod]) => {
      console.log(`- ${name}: ${mod.error}`);
    });
}

// 导出所有模块
module.exports = modules; 