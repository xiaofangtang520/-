/**
 * 应用市场模块 - 端口管理工具
 */
const path = require('path');
const fs = require('fs');
const net = require('net');
const { exec, execSync } = require('child_process');
const os = require('os');

/**
 * 从appMktConstants.ts文件读取端口配置
 * @returns {number} 配置的端口号
 */
function getPortFromConstants() {
  try {
    const constantsPath = path.join(path.dirname(__dirname), 'appMktConstants.ts');
    if (fs.existsSync(constantsPath)) {
      const content = fs.readFileSync(constantsPath, 'utf-8');
      const portMatch = content.match(/APPMKT_SERVER_PORT\s*=\s*(\d+)/);
      if (portMatch && portMatch[1]) {
        return parseInt(portMatch[1], 10);
      }
    }
    // 如果无法从常量文件读取端口，则使用默认端口
    console.warn('【应用市场】无法从常量文件读取端口配置，使用默认端口5180');
    return 5180;
  } catch (err) {
    console.error(`【应用市场】读取端口配置失败: ${err.message}`);
    return 5180; // 出错时使用默认端口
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
    
    // 设置超时，避免长时间等待
    setTimeout(() => {
      try {
        server.close();
      } catch (e) {
        // 忽略关闭错误
      }
      resolve(true); // 超时视为端口被占用
    }, 3000);
  });
}

/**
 * 使用多种方法查找占用端口的进程PID (Windows专用)
 * @param {number} port 端口号
 * @returns {Promise<number[]>} PID数组
 */
async function findPidsByPortWindows(port) {
  const pids = new Set();
  
  // 方法1: netstat 改进版 - 支持多种格式
  try {
    console.log(`[方法1] 使用netstat查找占用端口${port}的进程...`);
    const netstatOutput = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    console.log(`[DEBUG] Netstat原始输出:\n${netstatOutput}`);
    
    const lines = netstatOutput.trim().split('\n');
    
    for (const line of lines) {
      // 直接从行末尾获取最后一个数字部分作为PID
      const trimmedLine = line.trim();
      
      // 提取行末尾的数字 (通常是PID)
      const match = trimmedLine.match(/(\d+)(\s*)$/);
      if (match && match[1]) {
        const pid = parseInt(match[1]);
        if (!isNaN(pid) && pid > 0) {
          console.log(`[方法1] 找到PID: ${pid} (${trimmedLine})`);
          pids.add(pid);
        }
      }
    }
  } catch (err) {
    console.log(`[方法1] netstat查找失败: ${err.message}`);
  }
  
  // 方法2: 使用findstr过滤LISTENING状态
  if (pids.size === 0) {
    try {
      console.log(`[方法2] 使用netstat+findstr查找占用端口${port}的进程...`);
      const cmd = `netstat -ano | findstr "LISTENING" | findstr ":${port}"`;
      const output = execSync(cmd, { encoding: 'utf8' });
      
      const lines = output.trim().split('\n');
      for (const line of lines) {
        // 将行分割成列，取最后一列
        const parts = line.trim().split(/\s+/);
        if (parts.length > 0) {
          const lastPart = parts[parts.length - 1];
          const pid = parseInt(lastPart);
          if (!isNaN(pid) && pid > 0) {
            console.log(`[方法2] 找到PID: ${pid}`);
            pids.add(pid);
          }
        }
      }
    } catch (err) {
      console.log(`[方法2] netstat+findstr查找失败: ${err.message}`);
    }
  }
  
  // 方法3: PowerShell 方法
  if (pids.size === 0) {
    try {
      console.log(`[方法3] 使用PowerShell查找占用端口${port}的进程...`);
      const psCmd = `powershell -Command "Get-NetTCPConnection -LocalPort ${port} | Select-Object -ExpandProperty OwningProcess"`;
      const psOutput = execSync(psCmd, { encoding: 'utf8' });
      
      const psLines = psOutput.trim().split('\n');
      for (const line of psLines) {
        const pid = parseInt(line.trim());
        if (!isNaN(pid) && pid > 0) {
          console.log(`[方法3] 找到PID: ${pid}`);
          pids.add(pid);
        }
      }
    } catch (err) {
      console.log(`[方法3] PowerShell查找失败: ${err.message}`);
    }
  }
  
  // 方法4: 使用命令行工具for和find
  if (pids.size === 0) {
    try {
      console.log(`[方法4] 使用for/find查找占用端口${port}的进程...`);
      // 创建临时批处理文件
      const tempBatFile = path.join(os.tmpdir(), `port_finder_${Date.now()}.bat`);
      fs.writeFileSync(tempBatFile, `@echo off\nfor /f "tokens=5" %a in ('netstat -ano ^| find ":${port}" ^| find "LISTENING"') do @echo %a\n`);
      
      try {
        const output = execSync(`cmd /c "${tempBatFile}"`, { encoding: 'utf8' });
        
        const lines = output.trim().split('\n');
        for (const line of lines) {
          const pid = parseInt(line.trim());
          if (!isNaN(pid) && pid > 0) {
            console.log(`[方法4] 找到PID: ${pid}`);
            pids.add(pid);
          }
        }
      } finally {
        // 清理临时文件
        try {
          fs.unlinkSync(tempBatFile);
        } catch (e) {
          // 忽略删除错误
        }
      }
    } catch (err) {
      console.log(`[方法4] for/find查找失败: ${err.message}`);
    }
  }
  
  return Array.from(pids);
}

/**
 * 强制终止进程 (Windows专用)
 * @param {number} pid 进程ID
 * @returns {Promise<boolean>} 成功返回true
 */
async function killProcessWindows(pid) {
  return new Promise((resolve) => {
    console.log(`尝试终止进程 ${pid}...`);
    
    // 方法1: 使用taskkill
    exec(`taskkill /F /PID ${pid}`, (err) => {
      if (err) {
        console.log(`[方法1] taskkill终止进程 ${pid} 失败: ${err.message}`);
        
        // 方法2: 使用PowerShell
        exec(`powershell -Command "Stop-Process -Id ${pid} -Force -ErrorAction SilentlyContinue"`, (err2) => {
          if (err2) {
            console.log(`[方法2] PowerShell终止进程 ${pid} 失败: ${err2.message}`);
            
            // 方法3: 使用wmic
            exec(`wmic process where ProcessID=${pid} delete`, (err3) => {
              if (err3) {
                console.log(`[方法3] wmic终止进程 ${pid} 失败: ${err3.message}`);
                resolve(false);
              } else {
                console.log(`[方法3] wmic成功终止进程 ${pid}`);
                resolve(true);
              }
            });
          } else {
            console.log(`[方法2] PowerShell成功终止进程 ${pid}`);
            resolve(true);
          }
        });
      } else {
        console.log(`[方法1] taskkill成功终止进程 ${pid}`);
        resolve(true);
      }
    });
  });
}

/**
 * 查找并杀死占用端口的进程
 * @param {number} port 端口号
 * @returns {Promise<boolean>} 成功释放返回true，否则返回false
 */
async function killProcessOnPort(port) {
  return new Promise(async (resolve) => {
    console.log(`尝试释放端口 ${port}...`);
    
    let killed = false;
    
    if (process.platform === 'win32') {
      // Windows平台
      try {
        // 获取所有占用该端口的进程
        const pids = await findPidsByPortWindows(port);
        
        if (pids.length === 0) {
          console.log(`未找到占用端口 ${port} 的进程，但端口仍被占用`);
          resolve(false);
          return;
        }
        
        console.log(`找到 ${pids.length} 个占用端口 ${port} 的进程: ${pids.join(', ')}`);
        
        // 逐个终止进程
        for (const pid of pids) {
          const success = await killProcessWindows(pid);
          if (success) {
            killed = true;
          }
        }
        
        // 等待端口释放
        setTimeout(async () => {
          // 再次检查端口是否已释放
          const stillInUse = await isPortInUse(port);
          if (stillInUse) {
            console.log(`尽管尝试终止进程，端口 ${port} 仍被占用`);
            resolve(false);
          } else {
            console.log(`成功释放端口 ${port}`);
            resolve(true);
          }
        }, 2000);
      } catch (error) {
        console.log(`释放端口 ${port} 过程中出错: ${error.message}`);
        resolve(false);
      }
    } else {
      // Linux/Mac
      exec(`lsof -i :${port} -t`, (err, stdout) => {
        if (err) {
          console.log(`查找占用端口 ${port} 的进程失败: ${err.message}`);
          return resolve(false);
        }
        
        const pids = stdout.trim().split('\n').filter(Boolean);
        if (pids.length === 0) {
          console.log(`未找到占用端口 ${port} 的进程`);
          return resolve(false);
        }
        
        let killed = false;
        
        // 处理多个PID的情况
        for (const pid of pids) {
          console.log(`发现占用端口 ${port} 的进程PID: ${pid}`);
          
          // 杀死进程
          exec(`kill -9 ${pid}`, (killErr) => {
            if (killErr) {
              console.log(`无法终止进程 ${pid}: ${killErr.message}`);
            } else {
              console.log(`成功终止占用端口 ${port} 的进程 ${pid}`);
              killed = true;
            }
          });
        }
        
        // 等待端口释放
        setTimeout(() => resolve(killed), 2000);
      });
    }
  });
}

/**
 * 检查并尝试停止PM2管理的占用指定端口的进程
 * @param {number} port 端口号
 * @returns {Promise<boolean>} 是否成功停止
 */
async function stopPM2ProcessOnPort(port) {
  return new Promise((resolve) => {
    try {
      console.log(`尝试通过PM2停止占用端口 ${port} 的应用...`);
      
      // 获取PM2进程列表
      exec('pm2 jlist', (err, stdout) => {
        if (err) {
          console.log(`获取PM2进程列表失败: ${err.message}`);
          return resolve(false);
        }
        
        try {
          const processes = JSON.parse(stdout);
          // 查找名称包含appMkt的进程
          const appMktProcess = processes.find(p => 
            (p.name && p.name.includes('appMkt')) || 
            (p.pm2_env && p.pm2_env.name && p.pm2_env.name.includes('appMkt')));
          
          if (appMktProcess) {
            const processName = appMktProcess.name || (appMktProcess.pm2_env && appMktProcess.pm2_env.name);
            console.log(`找到可能占用端口的PM2应用: ${processName}`);
            
            // 停止该进程
            exec(`pm2 stop ${processName}`, (stopErr, stopOut) => {
              if (stopErr) {
                console.log(`停止PM2应用 ${processName} 失败: ${stopErr.message}`);
                return resolve(false);
              }
              
              console.log(`已停止PM2应用 ${processName}`);
              // 等待一段时间确保端口释放
              setTimeout(async () => {
                const portStillInUse = await isPortInUse(port);
                resolve(!portStillInUse);
              }, 2000);
            });
          } else {
            console.log(`未找到名称包含appMkt的PM2应用`);
            resolve(false);
          }
        } catch (parseErr) {
          console.log(`解析PM2进程列表失败: ${parseErr.message}`);
          resolve(false);
        }
      });
    } catch (error) {
      console.log(`停止PM2进程时出错: ${error.message}`);
      resolve(false);
    }
  });
}

/**
 * 确保端口可用，尝试多次释放端口
 * @param {number} port 端口号
 * @param {number} maxRetries 最大尝试次数
 * @returns {Promise<boolean>} 端口是否可用
 */
async function ensurePortAvailable(port, maxRetries = 999) {
  console.log(`开始确保端口 ${port} 可用，最多尝试 ${maxRetries} 次...`);
  
  // 首先检查端口是否已经可用
  let portInUse = await isPortInUse(port);
  if (!portInUse) {
    console.log(`端口 ${port} 已经可用，无需释放`);
    return true;
  }
  
  // 先尝试通过PM2停止可能占用端口的应用
  console.log(`端口 ${port} 被占用，首先尝试通过PM2停止相关应用...`);
  const stoppedByPM2 = await stopPM2ProcessOnPort(port);
  
  if (stoppedByPM2) {
    console.log(`成功通过PM2停止占用端口 ${port} 的应用`);
    return true;
  }
  
  console.log(`通过PM2停止应用失败或无PM2管理的应用占用该端口，尝试常规方法释放端口...`);
  
  // 如果端口被占用，尝试多次释放
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    console.log(`尝试释放端口 ${port} (第 ${attempt + 1}/${maxRetries} 次)`);
    
    // 尝试杀死占用端口的进程
    const freed = await killProcessOnPort(port);
    
    // 检查端口是否已释放
    portInUse = await isPortInUse(port);
    if (!portInUse) {
      console.log(`成功释放端口 ${port} (第 ${attempt + 1} 次尝试)`);
      return true;
    }
    
    // 如果成功杀死了进程但端口仍被占用，等待更长时间
    if (freed && portInUse) {
      console.log(`已杀死进程但端口 ${port} 仍被占用，等待5秒...`);
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // 再次检查端口
      portInUse = await isPortInUse(port);
      if (!portInUse) {
        console.log(`等待后端口 ${port} 已释放 (第 ${attempt + 1} 次尝试)`);
        return true;
      }
    }
    
    // 如果尝试失败且不是最后一次，等待一段时间再试
    if (attempt < maxRetries - 1) {
      const waitTime = Math.min(2000 + attempt * 1000, 10000); // 逐渐增加等待时间，最多10秒
      console.log(`端口 ${port} 释放失败，等待 ${waitTime/1000} 秒后重试...`);
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  console.log(`在 ${maxRetries} 次尝试后仍无法释放端口 ${port}`);
  return false;
}

module.exports = {
  getPortFromConstants,
  isPortInUse,
  killProcessOnPort,
  ensurePortAvailable,
  stopPM2ProcessOnPort
}; 