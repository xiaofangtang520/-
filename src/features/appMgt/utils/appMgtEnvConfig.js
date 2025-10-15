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
      console.log('PM2环境配置已应用');
    }
    return true;
  } catch (pmError) {
    console.error('【应用管理】PM2环境配置失败:', pmError);
    return false;
  }
}

/**
 * 检查配置文件是否存在
 * @param {string} currentDir 当前目录路径
 * @returns {string} 配置文件路径
 */
function checkConfigFile(currentDir) {
  try {
    const configPath = path.join(currentDir, 'appMgtViteConfig.ts');
    if (!fs.existsSync(configPath)) {
      console.error('【应用管理】配置文件不存在: ' + configPath);
      process.exit(1);
    }
    console.log('配置文件检查通过: ' + configPath);
    return configPath;
  } catch (configError) {
    console.error('【应用管理】配置文件检查失败:', configError);
    process.exit(1);
  }
}

/**
 * 准备Vite环境变量
 * @returns {Object} 环境变量对象
 */
function prepareViteEnvironment() {
  try {
    const env = Object.assign({}, process.env, {
      VITE_BASE_URL: process.env.VITE_BASE_URL || '/appMgt/',
      VITE_DEBUG: process.env.VITE_DEBUG || 'true',
      VITE_LOG_LEVEL: process.env.VITE_LOG_LEVEL || 'info'
    });
    console.log('环境变量准备完成');
    return env;
  } catch (envError) {
    console.error('【应用管理】环境变量准备失败:', envError);
    return process.env;
  }
}

/**
 * 检查Vite模块路径
 * @param {string} currentDir 当前目录路径
 * @returns {string} Vite模块路径
 */
function checkViteModulePath(currentDir) {
  try {
    const viteModulePath = path.resolve(currentDir, 'node_modules/vite/bin/vite.js');
    if (!fs.existsSync(viteModulePath)) {
      throw new Error('Vite脚本文件不存在: ' + viteModulePath);
    }
    console.log('Vite路径: ' + viteModulePath);
    return viteModulePath;
  } catch (vitePathError) {
    console.error('【应用管理】Vite路径检查失败:', vitePathError);
    throw vitePathError;
  }
}

/**
 * 准备Vite启动参数
 * @param {string} viteModulePath Vite模块路径
 * @param {string} currentDir 当前目录
 * @returns {Object} 包含command和args的对象
 */
function prepareViteStartArgs(viteModulePath, currentDir) {
  try {
    const command = process.execPath;
    const args = [
      viteModulePath,
      '--config', path.join(currentDir, 'appMgtViteConfig.ts'),
      '--base', '/appMgt',
      '--host',
      '--force'
    ];
    console.log('启动命令: ' + command);
    console.log('启动参数: ' + args.join(' '));
    return { command, args };
  } catch (argsError) {
    console.error('【应用管理】启动参数准备失败:', argsError);
    throw argsError;
  }
}

module.exports = {
  configurePM2Environment,
  checkConfigFile,
  prepareViteEnvironment,
  checkViteModulePath,
  prepareViteStartArgs
}; 