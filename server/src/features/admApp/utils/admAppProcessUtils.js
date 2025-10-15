/**
 * 应用管理模块 - 进程管理工具
 */

/**
 * 设置进程事件处理器
 * @param {Object} server Express服务器实例
 */
function setupProcessEventHandlers(server) {
  // 处理未捕获的异常
  process.on('uncaughtException', (err) => {
    console.error('未捕获的异常:', err);
    gracefulShutdown(server);
  });

  // 处理未处理的Promise拒绝
  process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
  });

  // 处理SIGTERM信号
  process.on('SIGTERM', () => {
    console.log('收到SIGTERM信号，准备关闭服务...');
    gracefulShutdown(server);
  });

  // 处理SIGINT信号 (Ctrl+C)
  process.on('SIGINT', () => {
    console.log('收到SIGINT信号，准备关闭服务...');
    gracefulShutdown(server);
  });
}

/**
 * 优雅关闭服务
 * @param {Object} server Express服务器实例
 */
function gracefulShutdown(server) {
  console.log('正在优雅关闭服务...');
  
  if (server) {
    server.close(() => {
      console.log('已关闭所有连接');
      process.exit(0);
    });

    // 超时强制关闭
    setTimeout(() => {
      console.error('关闭超时，强制退出');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
}

/**
 * 发送PM2就绪信号
 */
function sendPM2ReadySignal() {
  if (process.send) {
    console.log('发送ready信号到PM2');
    process.send('ready');
    return true;
  }
  return false;
}

module.exports = {
  setupProcessEventHandlers,
  gracefulShutdown,
  sendPM2ReadySignal
}; 