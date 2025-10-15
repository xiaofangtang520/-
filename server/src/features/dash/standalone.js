/**
 * dash模块独立服务
 * 仪表盘功能模块独立服务启动脚本
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const port = process.env.DASH_PORT || 3015;

// 简单日志记录函数
function writeLog(message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [DASH] ${message}`);
}

try {
  writeLog('正在初始化仪表盘模块独立服务...');
  
  // 使用控制器而不是不存在的路由
  const controllers = require('./controllers');
  writeLog('已加载控制器');

  // 基础中间件
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 记录所有请求的中间件
  app.use((req, res, next) => {
    writeLog(`=== 请求日志 ===`);
    writeLog(`请求方法: ${req.method}`);
    writeLog(`请求路径: ${req.path}`);
    writeLog(`请求头: ${JSON.stringify(req.headers)}`);
    if (req.method !== 'GET') {
      writeLog(`请求体: ${JSON.stringify(req.body)}`);
    }
    writeLog('=== 请求日志结束 ===');
    next();
  });

  // 静态文件服务 - 提供前端构建的静态文件
  const distPath = path.resolve(__dirname, '../../../../dist/dash');
  app.use('/dashboard', express.static(distPath));
  writeLog(`已配置静态文件服务: ${distPath}`);

  // 创建基本路由
  const router = express.Router();
  
  // 添加健康检查路由
  router.get('/status', (req, res) => {
    try {
      res.status(200).json({ status: 'online', message: '仪表盘服务正常运行', serverTime: new Date().toISOString() });
      writeLog('健康检查响应成功');
    } catch (err) {
      console.error('状态路由错误:', err);
      res.status(500).json({ status: 'error', message: '服务内部错误' });
    }
  });

  // 注册路由
  app.use('/api/dash', router);
  writeLog('已注册API路由: /api/dash');

  // 404处理
  app.use((req, res) => {
    writeLog(`404未找到: ${req.method} ${req.path}`);
    res.status(404).json({ status: 'fail', message: '路径不存在' });
  });

  // 全局错误处理
  app.use((err, req, res, next) => {
    console.error('仪表盘服务错误:', err);
    res.status(500).json({
      status: 'error',
      message: '服务器内部错误',
      error: err.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
    });
  });

  // 对于其他所有请求，返回index.html (SPA支持)
  app.get('*', (req, res) => {
    writeLog(`【通配路由】返回SPA首页: ${req.path}`);
    res.sendFile(path.join(distPath, 'index.html'));
  });

  // 启动服务器
  app.listen(port, () => {
    writeLog(`===========================================`);
    writeLog(`仪表盘独立服务运行在端口 ${port}`);
    writeLog(`API基础路径: /api/dash`);
    writeLog(`===========================================`);
    
    // 准备就绪信号 - 用于PM2 wait_ready特性
    if (process.send) {
      writeLog('发送ready信号到PM2');
      process.send('ready');
    }
  });
} catch (error) {
  console.error('dash服务启动失败:', error);
  process.exit(1);
} 