/**
 * 应用管理模块启动脚本
 */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const port = process.env.PORT || 6000;

// 简单日志记录函数
function writeLog(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${message}`);
}

// 防止不必要的CMD窗口弹出 (针对PM2)
if (process.env.PM2_USAGE) {
  process.env.ELECTRON_RUN_AS_NODE = '1';
  process.env.CHILD_PROCESS_SILENT = '1';
}

// 启动Vite服务函数
function startViteService() {
  try {
    const currentDir = __dirname;
    writeLog('启动脚本目录: ' + currentDir);

    // 检查配置文件
    const configPath = path.join(currentDir, 'admAppViteConfig.ts');
    if (!fs.existsSync(configPath)) {
      console.error('配置文件不存在: ' + configPath);
      process.exit(1);
    }

    // 构建环境变量
    const env = Object.assign({}, process.env, {
      VITE_BASE_URL: process.env.VITE_BASE_URL || '/admApp/',
      VITE_DEBUG: process.env.VITE_DEBUG || 'true',
      VITE_LOG_LEVEL: process.env.VITE_LOG_LEVEL || 'info'
    });

    // 准备Vite路径
    const viteModulePath = path.resolve(__dirname, '../../../node_modules/vite/bin/vite.js');
    if (!fs.existsSync(viteModulePath)) {
      throw new Error('Vite脚本文件不存在: ' + viteModulePath);
    }
    
    // 准备启动参数
    const command = process.execPath;
    const args = [
      viteModulePath,
      '--config', path.join(currentDir, 'admAppViteConfig.ts'),
      '--base', '/admApp',
      '--host',
      '--force'
    ];

    // 启动服务
    const viteProcess = spawn(command, args, {
      cwd: currentDir,
      env: env,
      stdio: 'inherit',
      shell: false,
      windowsHide: true,
      detached: process.platform === 'win32' ? false : true
    });
    
    writeLog('Vite进程已启动');

    // 错误处理
    viteProcess.on('error', (err) => {
      console.error('Vite进程错误:', err.message);
      process.exit(1);
    });

    // 退出处理
    viteProcess.on('close', (code) => {
      if (code !== 0) {
        console.error('Vite进程异常退出，退出码:', code);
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
    
    return true;
  } catch (err) {
    console.error('启动失败:', err.message);
    process.exit(1);
  }
}

// 直接启动服务
try {
  startViteService();
} catch (err) {
  console.error('致命错误:', err.message);
  process.exit(1);
} 