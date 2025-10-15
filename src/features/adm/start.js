// 管理员功能启动脚本
const { spawn } = require('child_process');
const path = require('path');

// 获取vite可执行文件的路径
const viteBinPath = path.resolve(process.cwd(), 'node_modules', '.bin', 'vite');

// 设置环境变量，指定只启动adm模块
process.env.VITE_FEATURE_MODULE = 'adm';

console.log('启动前端管理员功能模块');

// 启动vite，指定只构建管理员模块
const viteProcess = spawn(viteBinPath, ['--config', path.resolve(process.cwd(), 'vite.config.js')], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    NODE_ENV: 'development',
    VITE_API_BASE_URL: '/api'
  }
});

// 监听进程退出
viteProcess.on('close', (code) => {
  console.log(`管理员模块前端进程退出，退出码 ${code}`);
}); 