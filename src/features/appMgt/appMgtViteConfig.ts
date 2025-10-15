/**
 * 应用管理模块Vite配置文件
 * 
 * 主要功能：
 * 1. 实现了三个自定义中间件：
 *    - 全局请求日志中间件：记录所有请求信息和响应状态
 *    - 基础URL重定向中间件：将 `/appMgt` 重定向到 `/appMgt/`
 *    - 路由中间件：将根路径和应用管理路径重写到 `/appMgtIndex.html`
 * 
 * 2. 配置了全局错误处理机制：
 *    - 捕获并记录致命错误
 *    - 监听未捕获异常和未处理的Promise拒绝
 * 
 * 3. 设置了Vite基本配置：
 *    - 使用Vue插件
 *    - 设置基础路径为`/appMgt`
 *    - 配置构建输出目录
 *    - 配置开发服务器参数(端口、主机等)
 *    - 设置路径别名和其他优化选项
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { APPMGT_MODULE_NAME, APPMGT_SERVER_PORT } from './appMgtConstants'
import * as fs from 'fs'
import type { PluginOption } from 'vite'

// 全局请求日志中间件 - 放在所有中间件最前面
const globalRequestLoggerPlugin = () => ({
  name: 'vite-plugin-global-request-logger',
  configureServer(server) {
    // 确保这个中间件是第一个执行的
    server.middlewares.use(function globalRequestLogger(req, res, next) {
      // 记录原始请求信息
      const originalUrl = req.url;
      const method = req.method;
      const headers = req.headers;
      
      console.log('【全局日志】========================');
      console.log(`【全局日志】收到原始请求: ${method} ${originalUrl}`);
      console.log(`【全局日志】请求头: ${JSON.stringify(headers)}`);
      console.log(`【全局日志】Base配置: ${server.config.base}`);
      console.log(`【全局日志】请求时间: ${new Date().toISOString()}`);
      
      // 为了查看Vite内部404处理，拦截响应end方法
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

// 全局错误处理函数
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

// 监听未捕获异常
process.on('uncaughtException', (err) => {
  handleFatalError(err);
});

// 监听未处理的Promise拒绝
process.on('unhandledRejection', (reason) => {
  handleFatalError(reason);
});

// 基础URL重定向中间件 - 在所有中间件之前执行
const baseUrlRedirectPlugin = () => ({
  name: 'vite-plugin-base-url-redirect',
  configureServer(server) {
    try {
      console.log('【基础URL重定向】配置基础URL重定向中间件');
      
      try {
        server.middlewares.use((req, res, next) => {
          try {
            // 获取请求URL
            let url = '';
            try {
              url = req.originalUrl || req.url || '';
              console.log(`【基础URL重定向】收到请求: ${url}, 方法: ${req.method}, IP: ${req.ip || '未知'}`);
            } catch (urlErr) {
              console.error('【基础URL重定向】获取URL失败:', urlErr);
              url = req.url || '';
            }
            
            try {
              // 如果是 /appMgt 结尾没有斜杠，重定向到 /appMgt/
              if (url === '/appMgt') {
                console.log(`【基础URL重定向】执行重定向: ${url} => /appMgt/`);
                try {
                  res.writeHead(302, { 'Location': '/appMgt/' });
                  res.end();
                  console.log('【基础URL重定向】重定向完成');
                  return;
                } catch (redirectErr) {
                  console.error('【基础URL重定向】执行重定向失败:', redirectErr);
                  // 尝试使用替代方法重定向
                  try {
                    res.statusCode = 302;
                    res.setHeader('Location', '/appMgt/');
                    res.end();
                    console.log('【基础URL重定向】使用替代方法重定向完成');
                    return;
                  } catch (altRedirectErr) {
                    console.error('【基础URL重定向】替代重定向失败:', altRedirectErr);
                  }
                }
              }
            } catch (logicErr) {
              console.error('【基础URL重定向】处理重定向逻辑失败:', logicErr);
            }
            
            console.log(`【基础URL重定向】无需重定向，URL: ${url}`);
            next();
          } catch (reqErr) {
            console.error('【基础URL重定向】处理请求错误:', reqErr);
            try {
              next(reqErr);
            } catch (nextErr) {
              console.error('【基础URL重定向】调用next失败:', nextErr);
            }
          }
        });
        console.log('【基础URL重定向】中间件安装成功');
      } catch (useErr) {
        console.error('【基础URL重定向】安装中间件失败:', useErr);
      }
      
      console.log('【基础URL重定向】基础URL重定向中间件配置完成');
    } catch (err) {
      console.error('【基础URL重定向】配置基础URL重定向中间件时发生错误:', err);
    }
  }
});

// 简化的路由中间件插件
const routeMiddlewarePlugin = () => ({
  name: 'vite-plugin-route-middleware',
  configureServer(server) {
    try {
      console.log('【中间件】开始配置路由中间件');
      
      server.middlewares.use((req, res, next) => {
        try {
          const url = req.url || '';
          console.log(`【中间件】收到请求: ${url}, 完整URL: ${req.originalUrl || '未知'}, 方法: ${req.method}`);
          
          // 路径匹配规则 - 精确匹配各种路径模式
          if (url === '/' || 
              url === '/appMgt/' || 
              url === '/appMgt' || 
              url.startsWith('/appMgt/admin/app/')) {
            console.log(`【中间件】重写URL: ${url} => /appMgtIndex.html`);
            req.url = '/appMgtIndex.html';
          } else {
            console.log(`【中间件】URL不匹配规则，保持不变: ${url}`);
          }
          
          console.log(`【中间件】处理后的URL: ${req.url}`);
          next();
        } catch (err) {
          console.error(`【中间件】请求处理错误:`, err);
          next(err);
        }
      });
      
      console.log('【中间件】路由中间件配置完成');
    } catch (err) {
      console.error('【中间件】配置中间件时发生错误:', err);
    }
  }
});

const serveAppMgtIndexHtmlPlugin = () => ({
  name: 'vite-plugin-serve-appMgtIndexHtml',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/appMgtIndex.html') {
        const filePath = resolve(__dirname, 'appMgtIndex.html');
        const exists = fs.existsSync(filePath);
        console.log(`[appMgtIndex.html静态资源] 请求/appMgtIndex.html，文件是否存在: ${exists}`);
        if (!exists) {
          res.statusCode = 404;
          res.end('appMgtIndex.html not found');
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
    globalRequestLoggerPlugin() as PluginOption,
    baseUrlRedirectPlugin() as PluginOption,
    routeMiddlewarePlugin() as PluginOption,
    serveAppMgtIndexHtmlPlugin() as PluginOption,
    vue(),
  ],
  base: `/appMgt/`,
  build: {
    outDir: resolve(__dirname, '../../../dist/appMgt'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'appMgtIndex.html')
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, '../../../src'),
      '@appMgt': resolve(__dirname, './'),
      '@appMgtAssets': resolve(__dirname, './assets'),
      '@icons': resolve(__dirname, './assets/icons')
    },
  },
  server: {
    port: APPMGT_SERVER_PORT,
    strictPort: true,
    host: '0.0.0.0',
    open: false,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    include: ['axios', 'pinia', 'vue', 'vue-router', 'element-plus'],
  },
};

export default defineConfig(config);
