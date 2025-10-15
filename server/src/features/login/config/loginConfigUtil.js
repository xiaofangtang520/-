/**
 * 登录配置工具函数
 * 
 * 提供配置相关的辅助功能，避免配置模块与其他模块之间的循环依赖
 */

/**
 * 记录配置信息日志
 * @param {string} message 日志信息
 */
const logConfigInfo = (message) => {
  console.info(`[${new Date().toISOString()}] [INFO] [CONFIG_UTIL] ${message}`);
};

/**
 * 记录配置警告日志
 * @param {string} message 警告信息
 */
const logConfigWarning = (message) => {
  console.warn(`[${new Date().toISOString()}] [WARN] [CONFIG_UTIL] ${message}`);
};

/**
 * 记录配置错误日志
 * @param {string} message 错误信息
 * @param {Error} [error] 错误对象
 */
const logConfigError = (message, error) => {
  console.error(`[${new Date().toISOString()}] [ERROR] [CONFIG_UTIL] ${message}`, error || '');
};

// JWT警告标志，避免重复警告
let hasWarnedAboutJWTSecret = false;

// 导出工具函数
module.exports = {
  logConfigInfo,
  logConfigWarning,
  logConfigError,
  markJWTWarningShown: () => { hasWarnedAboutJWTSecret = true; },
  hasJWTWarningShown: () => hasWarnedAboutJWTSecret
}; 