/**
 * 应用管理模块 - 错误处理工具
 */

/**
 * 配置全局错误处理中间件
 * @param {Object} app Express应用实例
 */
function setupErrorHandler(app) {
  app.use((err, req, res, next) => {
    // 记录错误
    logError(err, req);
    
    // 发送错误响应
    res.status(500).json({
      status: 'error',
      message: '服务器内部错误',
      error: err.message
    });
  });
  
  console.log('全局错误处理中间件配置完成');
}

/**
 * 记录错误信息
 * @param {Error} err 错误对象
 * @param {Object} req 请求对象
 */
function logError(err, req) {
  const errorInfo = {
    timestamp: new Date().toISOString(),
    error: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    user: req.user ? req.user.id : 'anonymous'
  };
  
  console.error('应用管理服务错误:', errorInfo);
}

/**
 * 处理未捕获的Promise拒绝
 */
function handleUnhandledRejections() {
  process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
  });
}

/**
 * 处理未捕获的异常
 */
function handleUncaughtExceptions() {
  process.on('uncaughtException', (err) => {
    console.error('未捕获的异常:', err);
    // 记录错误后让进程退出
    setTimeout(() => {
      process.exit(1);
    }, 1000);
  });
}

module.exports = {
  setupErrorHandler,
  logError,
  handleUnhandledRejections,
  handleUncaughtExceptions
}; 