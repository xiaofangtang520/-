/**
 * 应用管理模块独立服务
 */

const express = require('express');
const app = express();
const router = require('./routes');
const seedData = require('./admAppSeedData');

// 引入拆分后的工具模块
const portUtils = require('./utils/admAppPortUtils');
const envConfig = require('./utils/admAppEnvConfig');
const processUtils = require('./utils/admAppProcessUtils');
const dbInit = require('./utils/admAppDbInit');
const middleware = require('./utils/admAppMiddleware');
const errorHandler = require('./utils/admAppErrorHandler');
const config = require('./config/admAppConfig');

// 配置PM2环境
envConfig.configurePM2Environment();

// 配置中间件
middleware.setupBasicMiddleware(app);

// 配置路由
middleware.setupRoutes(app, router);

// 配置错误处理
errorHandler.setupErrorHandler(app);

// 配置404处理
middleware.setup404Handler(app);

// 保存服务器实例以便优雅关闭
let server = null;

/**
 * 优雅关闭服务器
 */
function gracefulShutdown() {
  console.log('正在优雅关闭服务器...');
  if (server) {
    server.close(() => {
      console.log('服务器已关闭');
      process.exit(0);
    });
    
    // 如果10秒后服务器仍未关闭，则强制退出
    setTimeout(() => {
      console.log('服务器关闭超时，强制退出');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

// 设置进程事件处理
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// 增加进程未捕获异常处理
process.on('uncaughtException', (err) => {
  console.error(`未捕获的异常: ${err.message}`);
  console.error(err.stack);
  gracefulShutdown();
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason);
});

/**
 * 启动Express服务器
 * @param {number} port 端口号
 * @returns {Promise<boolean>} 成功返回true
 */
async function startExpressServer(port) {
  return new Promise((resolve) => {
    try {
      console.log(`尝试在端口 ${port} 上启动服务...`);
      
      // 创建HTTP服务器并捕获错误
      server = app.listen(port, () => {
        console.log(`===========================================`);
        console.log(`应用管理服务已启动，监听端口 ${port}`);
        console.log(`API基础路径: /api/admApp`);
        console.log(`===========================================`);
        
        // 发送PM2就绪信号
        processUtils.sendPM2ReadySignal();
        
        resolve(true);
      });
      
      // 添加错误处理
      server.on('error', (err) => {
        console.error(`服务器启动错误: ${err.message}`);
        
        if (err.code === 'EADDRINUSE') {
          console.error(`端口 ${port} 仍然被占用，无法启动服务`);
        }
        
        server = null;
        resolve(false);
      });
      
    } catch (error) {
      console.error(`启动服务器异常: ${error.message}`);
      resolve(false);
    }
  });
}

// 启动服务器
async function startServer() {
  try {
    console.log('===== 应用管理模块启动 =====');
    
    // 检查配置
    const config = envConfig.checkConfig();
    console.log('配置加载成功');
    
    // 初始化数据库表结构
    await dbInit.initTables();
    
    // 初始化种子数据
    await seedData();
    
    // 从配置获取端口
    const port = config.port || 3010;
    console.log(`检测到配置的端口: ${port}`);
    
    // 开始重试循环
    const maxRetries = 15; // 增加到15次重试
    let serverStarted = false;
    
    console.log(`开始检查并释放端口 ${port}...`);
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`尝试启动服务 (尝试 ${attempt}/${maxRetries})...`);
      
      // 检查端口是否被占用
      const portInUse = await portUtils.isPortInUse(port);
      
      if (portInUse) {
        console.log(`端口 ${port} 被占用，尝试释放...`);
        await portUtils.killProcessOnPort(port);
        
        // 等待一段时间后再次检查
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // 再次检查端口
        const stillInUse = await portUtils.isPortInUse(port);
        if (stillInUse) {
          console.log(`端口 ${port} 仍被占用，尝试启动看能否成功...`);
        } else {
          console.log(`端口 ${port} 已成功释放`);
        }
      } else {
        console.log(`端口 ${port} 当前可用`);
      }
      
      // 尝试启动服务器
      serverStarted = await startExpressServer(port);
      if (serverStarted) {
        break;
      }
      
      // 如果启动失败，等待一段时间后重试
      console.log(`服务启动失败，等待重试...`);
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    if (!serverStarted) {
      console.error(`在 ${maxRetries} 次尝试后无法启动服务`);
      console.error(`请手动终止占用端口 ${port} 的进程后重试`);
      console.error(`可以使用管理员权限执行以下命令查找并终止进程:`);
      console.error(`  1. netstat -ano | findstr :${port}`);
      console.error(`  2. taskkill /F /PID <进程ID>`);
      console.error(`或者修改 config/admAppConfig.js 中的端口配置`);
      
      process.exit(1);
    }
    
  } catch (error) {
    console.error('启动应用管理服务失败:', error);
    process.exit(1);
  }
}

// 启动服务
startServer(); 