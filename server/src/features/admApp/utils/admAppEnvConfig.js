/**
 * 应用管理模块 - 环境配置工具
 */
const path = require('path');
const fs = require('fs');

/**
 * 配置PM2环境变量
 * @returns {boolean} 配置是否成功
 */
function configurePM2Environment() {
  try {
    if (process.env.PM2_USAGE) {
      process.env.ELECTRON_RUN_AS_NODE = '1';
      process.env.CHILD_PROCESS_SILENT = '1';
    }
    return true;
  } catch (pmError) {
    console.error('PM2环境配置失败:', pmError);
    return false;
  }
}

/**
 * 检查配置文件是否存在
 * @returns {Object} 配置对象
 */
function checkConfig() {
  const configPath = path.join(path.dirname(__dirname), 'config/admAppConfig.js');
  
  if (!fs.existsSync(configPath)) {
    console.error('配置文件不存在:', configPath);
    process.exit(1);
  }
  
  try {
    // 删除缓存确保重新加载最新配置
    delete require.cache[require.resolve(configPath)];
    // 加载配置
    const config = require(configPath);
    return config;
  } catch (err) {
    console.error('加载配置文件失败:', err.message);
    process.exit(1);
  }
}

/**
 * 准备Express环境变量
 * @returns {Object} 环境变量对象
 */
function prepareExpressEnvironment() {
  const config = checkConfig();
  const env = Object.assign({}, process.env, {
    NODE_ENV: process.env.NODE_ENV || config.environment || 'development',
    DEBUG: process.env.DEBUG || config.debug || 'admApp:*'
  });
  return env;
}

module.exports = {
  configurePM2Environment,
  checkConfig,
  prepareExpressEnvironment
}; 