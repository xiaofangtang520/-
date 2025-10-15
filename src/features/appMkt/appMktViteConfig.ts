/**
 * 应用市场模块Vite配置文件
 * 
 * 主要功能：
 * 1. 实现了三个自定义中间件：
 *    - 全局请求日志中间件：记录所有请求信息和响应状态
 *    - 基础URL重定向中间件：将 `/appMkt` 重定向到 `/appMkt/`
 *    - 路由中间件：将根路径和应用市场路径重写到 `/appMktIndex.html`
 * 
 * 2. 配置了全局错误处理机制：
 *    - 捕获并记录致命错误
 *    - 监听未捕获异常和未处理的Promise拒绝
 * 
 * 3. 设置了Vite基本配置：
 *    - 使用Vue插件
 *    - 设置基础路径为`/appMkt`
 *    - 配置构建输出目录
 *    - 配置开发服务器参数(端口、主机等)
 *    - 设置路径别名和其他优化选项
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { APPMKT_MODULE_NAME, APPMKT_SERVER_PORT } from './appMktConstants'
import * as fs from 'fs'
import type { PluginOption } from 'vite'

// 全局请求日志中间件 - 放在所有中间件最前面
const globalRequestLoggerPlugin = () => ({
  name: 'vite-plugin-global-request-logger',
  configureServer(server) {
    server.middlewares.use(function globalRequestLogger(req, res, next) {
      const originalUrl = req.url;
      const method = req.method;
      const headers = req.headers;
      console.log('【全局日志】========================');
      console.log(`【全局日志】收到原始请求: ${method} ${originalUrl}`);
      console.log(`【全局日志】请求头: ${JSON.stringify(headers)}`);
      console.log(`【全局日志】Base配置: ${server.config.base}`);
      console.log(`【全局日志】请求时间: ${new Date().toISOString()}`);
      const originalEnd = res.end;
      res.end = function(...args) {
        console.log(`【全局日志】响应状态码: ${res.statusCode}`);
        if (res.statusCode === 404) {
          console.log(`【全局日志】发生404错误! URL=${originalUrl}, Base=${server.config.base}`);
          console.log(`【全局日志】响应内容: ${args[0]?.toString().substring(0, 200)}...`);
        }
        console.log('【全局日志】========================');
        return originalEnd.apply(res, args);
      };
      next();
    });
  },
});

function handleFatalError(error) {
  console.error('Vite配置文件错误:', error);
  try {
    const logDir = resolve(__dirname, '../../../logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }
    fs.appendFileSync(
      resolve(logDir, 'vite-fatal-errors.log'),
      `[${new Date().toISOString()}] Vite配置文件错误\n` +
      `  消息: ${error.message || String(error)}\n` +
      `  堆栈: ${error.stack || '无堆栈'}\n\n`
    );
  } catch (logErr) {
    console.error('无法写入错误日志:', logErr);
  }
}

process.on('uncaughtException', (err) => {
  handleFatalError(err);
});
process.on('unhandledRejection', (reason) => {
  handleFatalError(reason);
});

const baseUrlRedirectPlugin = () => ({
  name: 'vite-plugin-base-url-redirect',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      let url = req.originalUrl || req.url || '';
      if (url === '/appMkt') {
        res.writeHead(302, { 'Location': '/appMkt/' });
        res.end();
        return;
      }
      next();
    });
  }
});

const routeMiddlewarePlugin = () => ({
  name: 'vite-plugin-route-middleware',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const url = req.url || '';
      if (url === '/' || url === '/appMkt/' || url === '/appMkt' || url.startsWith('/appMkt/admin/app/')) {
        req.url = '/appMktIndex.html';
      }
      next();
    });
  }
});

const serveAppMktIndexHtmlPlugin = () => ({
  name: 'vite-plugin-serve-appMktIndexHtml',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/appMktIndex.html') {
        const filePath = resolve(__dirname, 'appMktIndex.html');
        const exists = fs.existsSync(filePath);
        if (!exists) {
          res.statusCode = 404;
          res.end('appMktIndex.html not found');
          return;
        }
        res.setHeader('Content-Type', 'text/html');
        res.end(fs.readFileSync(filePath));
        return;
      }
      next();
    });
  }
});

// 创建配置
const config = {
  root: resolve(__dirname),
  plugins: [
    globalRequestLoggerPlugin(),
    baseUrlRedirectPlugin(),
    routeMiddlewarePlugin(),
    serveAppMktIndexHtmlPlugin(),
    vue(),
  ],
  base: `/appMkt/`,
  build: {
    outDir: resolve(__dirname, '../../../dist/appMkt'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'appMktIndex.html')
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, '../../../src'),
      '@appMkt': resolve(__dirname, './'),
      '@appMktAssets': resolve(__dirname, './assets'),
      '@icons': resolve(__dirname, './assets/icons')
    },
  },
  server: {
    port: APPMKT_SERVER_PORT,
    host: '0.0.0.0',
    open: false
  },
  optimizeDeps: {
    include: ['axios', 'pinia', 'vue', 'vue-router', 'element-plus'],
  },
};

export default defineConfig(config); 