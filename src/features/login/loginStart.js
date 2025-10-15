/**
 * 登录模块启动脚本
 */
const path = require('path');

// 引入拆分后的模块
const portUtils = require('./utils/loginPortUtils');
const envConfig = require('./utils/loginEnvConfig');
const processUtils = require('./utils/loginProcessUtils');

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
      const freed = await portUtils.killProcessOnPort(port);
      if (!freed) {
        console.log(`无法释放端口 ${port}，将尝试继续启动服务...`);
      } else {
        console.log(`端口 ${port} 已成功释放`);
      }
    }

    // 检查配置文件
    envConfig.checkConfigFile(currentDir);

    // 准备环境变量
    const env = envConfig.prepareViteEnvironment();

    // 获取Vite模块路径
    const viteModulePath = envConfig.checkViteModulePath(currentDir);
    
    // 准备启动参数
    const { command, args } = envConfig.prepareViteStartArgs(viteModulePath, currentDir);

    // 启动Vite进程
    const viteProcess = processUtils.startViteProcess(command, args, currentDir, env);
    
    // 设置进程事件处理器
    processUtils.setupProcessEventHandlers(viteProcess);
    
    return true;
  } catch (err) {
    console.error('启动失败:', err.message);
    process.exit(1);
  }
}

// 启动服务
try {
  console.log('===== 登录模块启动 =====');
  // 改为异步调用
  (async () => {
    await startViteService();
  })();
} catch (err) {
  console.error('【loginStart.js】致命错误:', err && err.stack ? err.stack : err);
  process.exit(1);
} 