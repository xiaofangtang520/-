/**
 * 仪表盘模块 - 环境配置工具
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
 * @param {string} currentDir 当前目录路径
 * @returns {string} 配置文件路径
 */
function checkConfigFile(currentDir) {
  const configPath = path.join(currentDir, 'admDashViteConfig.ts');
  if (!fs.existsSync(configPath)) {
    console.error('配置文件不存在: ' + configPath);
    process.exit(1);
  }
  return configPath;
}

/**
 * 准备Vite环境变量
 * @returns {Object} 环境变量对象
 */
function prepareViteEnvironment() {
  const env = Object.assign({}, process.env, {
    VITE_BASE_URL: process.env.VITE_BASE_URL || '/admDash/',
    VITE_DEBUG: process.env.VITE_DEBUG || 'true',
    VITE_LOG_LEVEL: process.env.VITE_LOG_LEVEL || 'info'
  });
  return env;
}

/**
 * 检查Vite模块路径
 * @param {string} currentDir 当前目录路径
 * @returns {string} Vite模块路径
 */
function checkViteModulePath(currentDir) {
  const viteModulePath = path.resolve(currentDir, 'node_modules/vite/bin/vite.js');
  if (!fs.existsSync(viteModulePath)) {
    throw new Error('Vite脚本文件不存在: ' + viteModulePath);
  }
  return viteModulePath;
}

/**
 * 准备Vite启动参数
 * @param {string} viteModulePath Vite模块路径
 * @param {string} currentDir 当前目录
 * @returns {Object} 包含command和args的对象
 */
function prepareViteStartArgs(viteModulePath, currentDir) {
  const command = process.execPath;
  const args = [
    viteModulePath,
    '--config', path.join(currentDir, 'admDashViteConfig.ts'),
    '--base', '/admDash',
    '--host',
    '--force'
  ];
  return { command, args };
}

module.exports = {
  configurePM2Environment,
  checkConfigFile,
  prepareViteEnvironment,
  checkViteModulePath,
  prepareViteStartArgs
}; 