/**
 * 应用市场服务极简版
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const config = require('./config/appMktConfig');
const portUtils = require('./utils/appMktPortUtils');
const initAppMarketTable = require('./scripts/appMktInitAppMarketTable');

// 导入控制器和路由
const appMarketRouter = require('./routes/appMarket');

// 基础中间件
app.use(cors());
app.use(express.json());

// 记录所有请求的中间件
app.use((req, res, next) => {
  console.log(`=== 请求日志 [${new Date().toISOString()}] ===`);
  console.log(`请求方法: ${req.method}`);
  console.log(`请求路径: ${req.path}`);
  console.log(`请求头: ${JSON.stringify(req.headers)}`);
  if (req.method !== 'GET') {
    console.log(`请求体: ${JSON.stringify(req.body)}`);
  }
  console.log('=== 请求日志结束 ===');
  next();
});

// 静态文件服务 - 提供前端构建的静态文件（如有）
const distPath = path.resolve(__dirname, '../../../../dist/appMkt');
app.use('/appMkt', express.static(distPath));

// 应用市场API路由
app.use('/api/appMarket', appMarketRouter);

// 健康检查
app.get('/health', (req, res) => {
  res.status(204).end();
});

// SPA支持 - 其他所有请求返回index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error('【全局错误处理】捕获到错误:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || '服务器内部错误',
    error: err.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
});

/**
 * 启动Express服务器
 * @param {number} port 端口号
 * @returns {Promise<boolean>} 启动是否成功
 */
async function startServer(port) {
  return new Promise((resolve) => {
    try {
      // 启动 express 服务
      const server = app.listen(port, () => {
        console.log('===========================================');
        console.log(`应用市场服务已启动，监听端口 ${port}`);
        console.log('API: /api/appMarket/list');
        console.log('===========================================');
        if (process.send) {
          process.send('ready');
        }
        resolve(true);
      });

      server.on('error', (err) => {
        console.error(`【应用市场】启动失败: ${err.message}`);
        resolve(false);
      });
    } catch (err) {
      console.error(`【应用市场】启动出错: ${err.message}`);
      resolve(false);
    }
  });
}

(async () => {
  try {
    // 初始化应用市场表
    await initAppMarketTable();

    // 获取配置的端口
    const port = portUtils.getPortFromConfig();
    console.log(`检测到配置的端口: ${port}`);

    // 确保端口可用，最多尝试999次释放端口
    console.log(`确保端口 ${port} 可用...`);
    const portAvailable = await portUtils.ensurePortAvailable(port, 999);
    
    if (!portAvailable) {
      console.error(`在999次尝试后仍无法释放端口 ${port}，无法启动服务`);
      // 发送ready信号以避免PM2卡住等待
      if (process.send) {
        process.send('ready');
      }
      return;
    }
    
    console.log(`端口 ${port} 已可用，将继续启动服务`);
    
    // 启动服务器
    const serverStarted = await startServer(port);
    
    if (!serverStarted) {
      console.error(`【应用市场】服务启动失败`);
      // 发送ready信号以避免PM2卡住等待
      if (process.send) {
        process.send('ready');
      }
    }
  } catch (err) {
    console.error(`【应用市场】启动错误: ${err.message}`);
    // 发送ready信号以避免PM2卡住等待
    if (process.send) {
      process.send('ready');
    }
  }
})(); 