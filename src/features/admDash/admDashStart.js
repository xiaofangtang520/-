/**
 * 仪表盘模块启动脚本
 */
const path = require('path');

// 引入拆分后的模块
const portUtils = require('./utils/admDashPortUtils');
const envConfig = require('./utils/admDashEnvConfig');
const processUtils = require('./utils/admDashProcessUtils');

// 配置PM2环境
envConfig.configurePM2Environment();

/**
 * 启动Vite服务函数
 */
async function startViteService() {
  try {
    const currentDir = __dirname;
    console.log('启动脚本目录: ' + currentDir);
    
    // 从配置文件读取Vite端口
    const port = portUtils.getPortFromConstants();
    console.log(`检测到配置的端口: ${port}`);
    
    // 检查端口占用
    const portInUse = await portUtils.isPortInUse(port);
    if (portInUse) {
      console.log(`端口 ${port} 已被占用，尝试释放...`);
      await portUtils.killProcessOnPort(port);
      
      // 不管是否成功释放端口，都继续尝试启动服务
      // Vite会自动选择下一个可用端口
    }

    // 检查配置文件
    envConfig.checkConfigFile(currentDir);

    // 准备环境变量
    const env = envConfig.prepareViteEnvironment();

    // 获取Vite模块路径
    const viteModulePath = envConfig.checkViteModulePath(currentDir);
    
    // 准备启动参数
    const { command, args } = envConfig.prepareViteStartArgs(viteModulePath, currentDir);
    
    console.log('尝试启动Vite服务...');

    // 启动Vite进程 - 最多尝试3次
    let viteProcess = null;
    let attempts = 0;
    const maxAttempts = 3;
    
    while (attempts < maxAttempts && !viteProcess) {
      try {
        attempts++;
        viteProcess = processUtils.startViteProcess(command, args, currentDir, env);
        console.log(`Vite仪表盘进程已启动 (尝试 ${attempts}/${maxAttempts})`);
      } catch (err) {
        console.error(`启动失败 (尝试 ${attempts}/${maxAttempts}):`, err.message);
        if (attempts < maxAttempts) {
          console.log('等待2秒后重试...');
          await new Promise(resolve => setTimeout(resolve, 2000));
        } else {
          throw new Error(`在${maxAttempts}次尝试后无法启动Vite服务: ${err.message}`);
        }
      }
    }
    
    // 设置进程事件处理器
    processUtils.setupProcessEventHandlers(viteProcess);
    
    return true;
  } catch (err) {
    console.error('启动失败:', err.message);
    
    // 即使启动失败，也向PM2发送ready信号，避免PM2卡住等待
    if (process.send) {
      console.log('尽管启动失败，但发送ready信号到PM2以避免阻塞');
      process.send('ready');
    }
    
    // 不要立即退出，让PM2自行处理
    console.error('服务将保持运行状态，但不提供功能');
    return false;
  }
}

// 启动服务
try {
  console.log('===== 仪表盘模块启动 =====');
  // 改为异步调用
  (async () => {
    await startViteService();
  })();
} catch (err) {
  console.error('【仪表盘】致命错误:', err && err.stack ? err.stack : err);
  // 即使出现致命错误，也向PM2发送ready信号，避免PM2卡住等待
  if (process.send) {
    process.send('ready');
  }
}
