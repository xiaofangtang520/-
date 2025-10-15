/**
 * 应用市场模块 - 进程管理工具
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
  try {
    console.log('尝试启动Vite服务...');
    const viteProcess = spawn(command, args, {
      cwd: currentDir,
      env: env,
      stdio: 'inherit',
      shell: false,
      windowsHide: true,
      detached: process.platform === 'win32' ? false : true
    });
    console.log('Vite进程已启动');
    return viteProcess;
  } catch (spawnError) {
    console.error('【应用市场】启动进程失败:', spawnError);
    throw spawnError;
  }
}

/**
 * 设置进程事件处理器
 * @param {Object} viteProcess Vite进程对象
 */
function setupProcessEventHandlers(viteProcess) {
  // 错误处理
  try {
    viteProcess.on('error', (err) => {
      console.error('【应用市场】Vite进程错误:', err.message);
      process.exit(1);
    });
  } catch (errorHandlerError) {
    console.error('【应用市场】设置错误处理器失败:', errorHandlerError);
  }

  // 关闭处理
  try {
    viteProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('【应用市场】Vite进程异常退出，退出码:', code);
      }
      process.exit(code || 0);
    });
  } catch (closeHandlerError) {
    console.error('【应用市场】设置关闭处理器失败:', closeHandlerError);
  }

  // SIGINT信号处理
  try {
    process.on('SIGINT', () => {
      try {
        console.log('收到SIGINT信号，准备终止Vite进程');
        viteProcess.kill('SIGINT');
      } catch (killError) {
        console.error('【应用市场】终止Vite进程失败:', killError);
        process.exit(1);
      }
    });
  } catch (sigintHandlerError) {
    console.error('【应用市场】设置SIGINT处理器失败:', sigintHandlerError);
  }

  // 支持PM2的ready事件
  try {
    if (process.send) {
      process.send('ready');
      console.log('已发送PM2 ready信号');
    }
  } catch (sendError) {
    console.error('【应用市场】发送PM2 ready信号失败:', sendError);
  }
}

module.exports = {
  startViteProcess,
  setupProcessEventHandlers
}; 