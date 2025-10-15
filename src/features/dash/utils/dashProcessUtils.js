/**
 * 仪表盘模块 - 进程管理工具
 */
const { spawn } = require('child_process');

/**
 * 启动Vite进程
 * @param {string} command 命令
 * @param {Array} args 参数数组
 * @param {string} currentDir 当前目录
 * @param {Object} env 环境变量
 * @returns {Object} 进程对象
 */
function startViteProcess(command, args, currentDir, env) {
  const viteProcess = spawn(command, args, {
    cwd: currentDir,
    env: env,
    stdio: 'inherit',
    shell: false,
    windowsHide: true,
    detached: process.platform === 'win32' ? false : true
  });
  
  console.log('Vite仪表盘进程已启动');
  return viteProcess;
}

/**
 * 设置进程事件处理器
 * @param {Object} viteProcess Vite进程对象
 */
function setupProcessEventHandlers(viteProcess) {
  // 错误处理
  viteProcess.on('error', (err) => {
    console.error('Vite仪表盘进程错误:', err.message);
    process.exit(1);
  });

  // 退出处理
  viteProcess.on('close', (code) => {
    if (code !== 0) {
      console.error('Vite仪表盘进程异常退出，退出码:', code);
    }
    process.exit(code || 0);
  });

  // 捕获信号并传递
  process.on('SIGINT', () => {
    viteProcess.kill('SIGINT');
  });
  
  // 支持PM2的ready事件
  if (process.send) {
    process.send('ready');
  }
}

module.exports = {
  startViteProcess,
  setupProcessEventHandlers
}; 