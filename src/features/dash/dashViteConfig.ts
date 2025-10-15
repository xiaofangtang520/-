/**
 * 仪表盘模块的 Vite 配置文件
 * 
 * 主要功能：
 * 1. 实现了三个自定义中间件：
 *    - 全局请求日志中间件：记录所有请求信息和响应状态
 *    - 基础URL重定向中间件：将 `/dashboard` 重定向到 `/dashboard/`
 *    - 路由中间件：将根路径和仪表盘路径重写到 `/dashIndex.html`
 * 
 * 2. 配置了全局错误处理机制：
 *    - 捕获并记录致命错误
 *    - 监听未捕获异常和未处理的Promise拒绝
 * 
 * 3. 设置了Vite基本配置：
 *    - 使用Vue插件
 *    - 设置基础路径为`/dashboard`
 *    - 配置构建输出目录
 *    - 配置开发服务器参数(端口、主机等)
 *    - 设置路径别名和其他优化选项
 *    - 配置SCSS样式处理
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { DASH_MODULE_NAME, DASH_SERVER_PORT } from './dashConstants'
import fs from 'fs'

// 导入模块诊断日志
console.log('【调试】开始导入模块');
console.log('【调试】模块导入完成');

// 全局请求日志中间件 - 放在所有中间件最前面
const globalRequestLoggerPlugin = () => {
  try {
    console.log('【调试】创建全局请求日志中间件');
    return {
      name: 'vite-plugin-global-request-logger',
      configureServer(server) {
        try {
          console.log('【调试】配置全局请求日志中间件');
          // 确保这个中间件是第一个执行的
          server.middlewares.use(function globalRequestLogger(req, res, next) {
            try {
              console.log('【调试】执行全局请求日志中间件');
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
                try {
                  console.log(`【全局日志】响应状态码: ${res.statusCode}`);
                  if (res.statusCode === 404) {
                    console.log(`【全局日志】发生404错误! URL=${originalUrl}, Base=${server.config.base}`);
                    console.log(`【全局日志】响应内容: ${args[0]?.toString().substring(0, 200)}...`);
                  }
                  console.log('【全局日志】========================');
                  return originalEnd.apply(res, args);
                } catch (endErr) {
                  console.error('【调试-错误】处理响应结束时发生错误:', endErr);
                  return originalEnd.apply(res, args);
                }
              };
              
              next();
            } catch (middlewareErr) {
              console.error('【调试-错误】全局请求日志中间件执行失败:', middlewareErr);
              next(middlewareErr);
            }
          });
          console.log('【调试】全局请求日志中间件配置完成');
        } catch (configErr) {
          console.error('【调试-错误】配置全局请求日志中间件失败:', configErr);
        }
      },
    };
  } catch (createErr) {
    console.error('【调试-错误】创建全局请求日志中间件失败:', createErr);
    return {
      name: 'vite-plugin-global-request-logger-fallback',
      configureServer(server) {
        console.error('【调试-错误】使用备用全局请求日志中间件');
      }
    };
  }
};

// 全局错误处理函数
function handleFatalError(error) {
  try {
    console.log('【调试】执行全局错误处理函数');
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
      console.error('【调试-错误】无法写入错误日志:', logErr);
    }
  } catch (handlerErr) {
    console.error('【调试-错误】执行全局错误处理函数失败:', handlerErr);
  }
}

// 设置全局异常处理
console.log('【调试】设置全局异常处理');
try {
  // 监听未捕获异常
  process.on('uncaughtException', (err) => {
    console.log('【调试】捕获到未处理异常');
    handleFatalError(err);
  });

  // 监听未处理的Promise拒绝
  process.on('unhandledRejection', (reason) => {
    console.log('【调试】捕获到未处理的Promise拒绝');
    handleFatalError(reason);
  });
  console.log('【调试】全局异常处理设置完成');
} catch (processErr) {
  console.error('【调试-错误】设置全局异常处理失败:', processErr);
}

// 基础URL重定向中间件 - 在所有中间件之前执行
const baseUrlRedirectPlugin = () => {
  try {
    console.log('【调试】创建基础URL重定向中间件');
    return {
      name: 'vite-plugin-base-url-redirect',
      configureServer(server) {
        try {
          console.log('【调试】配置基础URL重定向中间件');
          console.log('【基础URL重定向】配置基础URL重定向中间件');
          
          try {
            server.middlewares.use((req, res, next) => {
              try {
                console.log('【调试】执行基础URL重定向中间件');
                // 获取请求URL
                let url = '';
                try {
                  url = req.originalUrl || req.url || '';
                  console.log(`【基础URL重定向】收到请求: ${url}, 方法: ${req.method}, IP: ${req.ip || '未知'}`);
                } catch (urlErr) {
                  console.error('【调试-错误】【基础URL重定向】获取URL失败:', urlErr);
                  url = req.url || '';
                }
                
                try {
                  // 如果是 /dashboard 结尾没有斜杠，重定向到 /dashboard/
                  if (url === '/dashboard') {
                    console.log(`【基础URL重定向】执行重定向: ${url} => /dashboard/`);
                    try {
                      res.writeHead(302, { 'Location': '/dashboard/' });
                      res.end();
                      console.log('【基础URL重定向】重定向完成');
                      return;
                    } catch (redirectErr) {
                      console.error('【调试-错误】【基础URL重定向】执行重定向失败:', redirectErr);
                      // 尝试使用替代方法重定向
                      try {
                        res.statusCode = 302;
                        res.setHeader('Location', '/dashboard/');
                        res.end();
                        console.log('【基础URL重定向】使用替代方法重定向完成');
                        return;
                      } catch (altRedirectErr) {
                        console.error('【调试-错误】【基础URL重定向】替代重定向失败:', altRedirectErr);
                      }
                    }
                  }
                } catch (logicErr) {
                  console.error('【调试-错误】【基础URL重定向】处理重定向逻辑失败:', logicErr);
                }
                
                console.log(`【基础URL重定向】无需重定向，URL: ${url}`);
                next();
              } catch (reqErr) {
                console.error('【调试-错误】【基础URL重定向】处理请求错误:', reqErr);
                try {
                  next(reqErr);
                } catch (nextErr) {
                  console.error('【调试-错误】【基础URL重定向】调用next失败:', nextErr);
                }
              }
            });
            console.log('【基础URL重定向】中间件安装成功');
          } catch (useErr) {
            console.error('【调试-错误】【基础URL重定向】安装中间件失败:', useErr);
          }
          
          console.log('【基础URL重定向】基础URL重定向中间件配置完成');
        } catch (configErr) {
          console.error('【调试-错误】【基础URL重定向】配置基础URL重定向中间件时发生错误:', configErr);
        }
      }
    };
  } catch (createErr) {
    console.error('【调试-错误】创建基础URL重定向中间件失败:', createErr);
    return {
      name: 'vite-plugin-base-url-redirect-fallback',
      configureServer(server) {
        console.error('【调试-错误】使用备用基础URL重定向中间件');
      }
    };
  }
};

// 简化的路由中间件插件
const routeMiddlewarePlugin = () => {
  try {
    console.log('【调试】创建路由中间件插件');
    return {
      name: 'vite-plugin-route-middleware',
      configureServer(server) {
        try {
          console.log('【调试】配置路由中间件');
          console.log('【中间件】开始配置路由中间件');
          
          server.middlewares.use((req, res, next) => {
            try {
              console.log('【调试】执行路由中间件');
              const url = req.url || '';
              console.log(`【中间件】收到请求: ${url}, 完整URL: ${req.originalUrl || '未知'}, 方法: ${req.method}`);
              
              // 获取服务器配置的base
              const baseUrl = server.config.base || '/dashboard/';
              console.log(`【调试】服务器base配置: ${baseUrl}`);
              
              // 简化的URL重写规则 - 修复：保留base前缀
              if (url === '/' || url === '/dashboard/' || url === '/dashboard') {
                // 构建正确的路径，保留base前缀
                const newUrl = baseUrl === '/' ? '/dashIndex.html' : `${baseUrl}dashIndex.html`;
                console.log(`【中间件】重写URL: ${url} => ${newUrl}`);
                req.url = newUrl;
                console.log(`【调试】重写后的URL为: ${req.url}`);
                
                // 检查文件是否存在
                try {
                  const targetPath = resolve(__dirname, 'dashIndex.html');
                  const exists = fs.existsSync(targetPath);
                  console.log(`【调试】检查目标文件 ${targetPath} 是否存在: ${exists}`);
                  if (!exists) {
                    console.error(`【调试-错误】目标文件不存在: ${targetPath}`);
                    console.log(`【调试】目录内容:`, fs.readdirSync(__dirname));
                  }
                } catch (checkErr) {
                  console.error(`【调试-错误】检查文件存在性失败:`, checkErr);
                }
              } else {
                console.log(`【中间件】URL不匹配规则，保持不变: ${url}`);
              }
              
              console.log(`【中间件】处理后的URL: ${req.url}`);
              next();
            } catch (reqErr) {
              console.error(`【调试-错误】【中间件】请求处理错误:`, reqErr);
              next(reqErr);
            }
          });
          
          console.log('【中间件】路由中间件配置完成');
        } catch (err) {
          console.error('【调试-错误】【中间件】配置中间件时发生错误:', err);
        }
      }
    };
  } catch (createErr) {
    console.error('【调试-错误】创建路由中间件插件失败:', createErr);
    return {
      name: 'vite-plugin-route-middleware-fallback',
      configureServer(server) {
        console.error('【调试-错误】使用备用路由中间件插件');
      }
    };
  }
};

// 创建Vite配置
console.log('【调试】创建Vite配置');
let config;

try {
  config = {
    plugins: [
      vue(),
      globalRequestLoggerPlugin(),
      baseUrlRedirectPlugin(), // 先添加基础URL重定向中间件
      routeMiddlewarePlugin()
    ],
    root: resolve(__dirname),
    base: `/dashboard/`,
    build: {
      outDir: resolve(__dirname, '../../dist/dash'),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'dashIndex.html')
        }
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          // 不使用additionalData自动导入，避免与组件中的@use冲突
          additionalData: ``
        }
      },
      devSourcemap: true
    },
    server: {
      port: DASH_SERVER_PORT,
      host: true,
      fs: {
        strict: false,
        allow: ['..']
      },
      hmr: {
        overlay: false
      }
    },
    resolve: {
      alias: {
        '@dash': resolve(__dirname),
        '@': resolve(__dirname, '../../'),
        '@styles': resolve(__dirname, 'styles'),
        '@dashStyles': resolve(__dirname, 'styles'), // 添加专门的样式别名
        '@dashVariables': resolve(__dirname, 'styles/dashVariables.scss'), // 直接指向变量文件
        '@components': resolve(__dirname, 'components'),
        '@views': resolve(__dirname, 'views'),
        'vue': 'vue/dist/vue.esm-bundler.js'
      },
      extensions: ['.js', '.ts', '.vue', '.json', '.scss', '.css']
    },
    logLevel: 'info' as const
  };

  console.log('【调试】Vite配置创建完成，准备导出');
  console.log(`【调试】配置详情:
    根目录: ${config.root}
    基础路径: ${config.base}
    输出目录: ${config.build.outDir}
    入口文件: ${config.build.rollupOptions.input.main}
    端口: ${config.server.port}
  `);

  // 检查入口文件是否存在
  try {
    const entryPath = config.build.rollupOptions.input.main;
    const exists = fs.existsSync(entryPath);
    console.log(`【调试】检查入口文件 ${entryPath} 是否存在: ${exists}`);
    if (exists) {
      console.log(`【调试】入口文件内容(前100字符): ${fs.readFileSync(entryPath, 'utf-8').substring(0, 100)}`);
    } else {
      console.error(`【调试-错误】入口文件不存在`);
      console.log(`【调试】目录内容:`, fs.readdirSync(__dirname));
    }
  } catch (entryErr) {
    console.error(`【调试-错误】检查入口文件失败:`, entryErr);
  }
} catch (configErr) {
  console.error('【调试-错误】创建Vite配置失败:', configErr);
  // 提供一个备用配置以防止完全崩溃
  config = {
    plugins: [vue()],
    root: __dirname,
    base: '/dashboard',
    server: { port: DASH_SERVER_PORT }
  };
}

// 导出配置
export default defineConfig(config);
