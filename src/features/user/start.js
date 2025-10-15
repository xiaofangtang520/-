// 用户功能启动脚本
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// 获取vite可执行文件的路径
const viteBinPath = path.resolve(process.cwd(), 'node_modules', '.bin', 'vite');

// 指定只启动user模块
console.log('启动前端用户功能模块');

// 创建临时配置文件
const configContent = `
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  root: path.resolve(__dirname, '../../..'),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '../../..'),
    }
  },
  server: {
    port: 3101,
    open: '/user',
    proxy: {
      '/api': {
        target: 'http://localhost:3023',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\\/api/, '')
      }
    }
  },
  build: {
    outDir: path.resolve(__dirname, '../../../dist/user'),
  }
});
`;

const tempConfigPath = path.resolve(__dirname, 'vite.config.user.js');
fs.writeFileSync(tempConfigPath, configContent);

// 启动vite，使用用户模块特定的配置
const viteProcess = spawn(viteBinPath, ['--config', tempConfigPath], {
  stdio: 'inherit',
  shell: true,
  env: {
    ...process.env,
    NODE_ENV: 'development',
    VITE_API_BASE_URL: '/api',
    VITE_FEATURE_MODULE: 'user'
  }
});

// 监听进程退出
viteProcess.on('close', (code) => {
  // 清理临时配置文件
  try {
    fs.unlinkSync(tempConfigPath);
  } catch (err) {
    console.error('清理临时配置文件失败:', err);
  }
  console.log(`用户模块前端进程退出，退出码 ${code}`);
}); 