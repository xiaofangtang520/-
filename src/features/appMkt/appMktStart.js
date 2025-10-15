/**
 * 应用市场模块启动脚本
 */
const path = require('path');

// 引入拆分后的模块
const portUtils = require('./utils/appMktPortUtils');
const envConfig = require('./utils/appMktEnvConfig');
const processUtils = require('./utils/appMktProcessUtils');

// 配置PM2环境
envConfig.configurePM2Environment();

/**
 * 启动Vite服务主函数
 */
async function startViteService() {
  try {
    const currentDir = __dirname;
    console.log('启动脚本目录: ' + currentDir);
    
    // 从配置文件读取Vite端口
    const vitePort = portUtils.getPortFromConstants();
    console.log(`检测到配置的Vite端口: ${vitePort}`);
    
    // 确保端口可用，最多尝试999次释放端口
    console.log(`确保端口 ${vitePort} 可用...`);
    const portAvailable = await portUtils.ensurePortAvailable(vitePort, 999);
    if (!portAvailable) {
      throw new Error(`端口 ${vitePort} 无法释放，请手动关闭占用该端口的进程后重试`);
    }
    
    console.log(`端口 ${vitePort} 已可用，将继续启动服务`);
    
    // 检查配置文件
    envConfig.checkConfigFile(currentDir);
    
    // 准备环境变量
    const env = envConfig.prepareViteEnvironment();
    
    // 获取Vite模块路径
    const viteModulePath = envConfig.checkViteModulePath(currentDir);
    
    // 准备启动参数 - 确保明确指定端口
    const { command, args } = envConfig.prepareViteStartArgs(viteModulePath, currentDir, vitePort);
    
    console.log(`尝试在端口 ${vitePort} 上启动Vite服务...`);
    
    // 启动Vite进程 - 最多尝试3次
    let viteProcess = null;
    let attempts = 0;
    const maxAttempts = 3;
    
    while (attempts < maxAttempts && !viteProcess) {
      try {
        attempts++;
        viteProcess = processUtils.startViteProcess(command, args, currentDir, env);
        console.log(`Vite进程已启动 (尝试 ${attempts}/${maxAttempts})`);
      } catch (err) {
        console.error(`【应用市场】启动失败 (尝试 ${attempts}/${maxAttempts}):`, err.message);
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
    console.error('【应用市场】启动失败:', err.message);
    
    // 即使启动失败，也向PM2发送ready信号，避免PM2卡住等待
    if (process.send) {
      console.log('【应用市场】尽管启动失败，但发送ready信号到PM2以避免阻塞');
      process.send('ready');
    }
    
    // 不要立即退出，让PM2自行处理
    console.error('【应用市场】服务将保持运行状态，但不提供功能');
    return false;
  }
}

// 启动服务
try {
  console.log('===== 应用市场模块启动 =====');
  // 异步调用启动函数
  (async () => {
    await startViteService();
  })();
} catch (err) {
  console.error('【应用市场】致命错误:', err && err.stack ? err.stack : err);
  // 即使出现致命错误，也向PM2发送ready信号，避免PM2卡住等待
  if (process.send) {
    process.send('ready');
  }
} 