/**
 * 应用管理模块 - 端口管理工具
 */
const path = require('path');
const fs = require('fs');
const net = require('net');
const { exec } = require('child_process');

/**
 * 从appMgtConstants.ts文件读取端口配置
 * @returns {number} 配置的端口号
 */
function getPortFromConstants() {
  try {
    const constantsPath = path.join(path.dirname(__dirname), 'appMgtConstants.ts');
    if (fs.existsSync(constantsPath)) {
      const content = fs.readFileSync(constantsPath, 'utf-8');
      const portMatch = content.match(/APPMGT_SERVER_PORT\s*=\s*(\d+)/);
      if (portMatch && portMatch[1]) {
        return parseInt(portMatch[1], 10);
      }
    }
    // 如果无法从常量文件读取端口，则报错退出
    console.error('【应用管理】无法从常量文件读取端口配置，请确保appMgtConstants.ts中定义了APPMGT_SERVER_PORT');
    process.exit(1);
  } catch (err) {
    console.error(`【应用管理】读取端口配置失败: ${err.message}`);
    process.exit(1);
  }
}

/**
 * 检查端口是否被占用
 * @param {number} port 要检查的端口号
 * @returns {Promise<boolean>} 如果端口被占用，返回true；否则返回false
 */
function isPortInUse(port) {
  return new Promise((resolve) => {
    const server = net.createServer()
      .once('error', err => {
        if (err.code === 'EADDRINUSE') {
          resolve(true);
        } else {
          resolve(false);
        }
      })
      .once('listening', () => {
        server.close();
        resolve(false);
      })
      .listen(port);
  });
}

/**
 * 查找并杀死占用端口的进程
 * @param {number} port 端口号
 * @returns {Promise<boolean>} 成功释放返回true，否则返回false
 */
async function killProcessOnPort(port) {
  return new Promise((resolve) => {
    console.log(`尝试释放端口 ${port}...`);
    
    // 根据操作系统执行不同命令
    let findCommand;
    
    if (process.platform === 'win32') {
      // Windows
      findCommand = `netstat -ano | findstr :${port}`;
      
      exec(findCommand, (err, stdout) => {
        if (err) {
          console.log(`查找占用端口 ${port} 的进程失败: ${err.message}`);
          return resolve(false);
        }
        
        // 提取PID
        const lines = stdout.trim().split('\n');
        if (lines.length === 0) {
          console.log(`未找到占用端口 ${port} 的进程`);
          return resolve(false);
        }
        
        try {
          const pidMatches = lines[0].match(/\s+(\d+)$/);
          if (pidMatches && pidMatches[1]) {
            const pid = pidMatches[1];
            console.log(`发现占用端口 ${port} 的进程PID: ${pid}`);
            
            // 杀死进程
            exec(`taskkill /F /PID ${pid}`, (killErr) => {
              if (killErr) {
                console.log(`无法终止进程 ${pid}: ${killErr.message}`);
                return resolve(false);
              }
              console.log(`成功终止占用端口 ${port} 的进程 ${pid}`);
              
              // 等待端口释放
              setTimeout(() => resolve(true), 1000);
            });
          } else {
            console.log(`无法从输出中提取PID: ${lines[0]}`);
            resolve(false);
          }
        } catch (parseErr) {
          console.log(`解析PID时出错: ${parseErr.message}`);
          resolve(false);
        }
      });
    } else {
      // Linux/Mac
      findCommand = `lsof -i :${port} -t`;
      
      exec(findCommand, (err, stdout) => {
        if (err) {
          console.log(`查找占用端口 ${port} 的进程失败: ${err.message}`);
          return resolve(false);
        }
        
        const pid = stdout.trim();
        if (!pid) {
          console.log(`未找到占用端口 ${port} 的进程`);
          return resolve(false);
        }
        
        console.log(`发现占用端口 ${port} 的进程PID: ${pid}`);
        
        // 杀死进程
        exec(`kill -9 ${pid}`, (killErr) => {
          if (killErr) {
            console.log(`无法终止进程 ${pid}: ${killErr.message}`);
            return resolve(false);
          }
          console.log(`成功终止占用端口 ${port} 的进程 ${pid}`);
          
          // 等待端口释放
          setTimeout(() => resolve(true), 1000);
        });
      });
    }
  });
}

module.exports = {
  getPortFromConstants,
  isPortInUse,
  killProcessOnPort
}; 