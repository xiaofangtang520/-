/**
 * 仪表盘模块 - 端口管理工具
 */
const path = require('path');
const fs = require('fs');
const net = require('net');
const { exec, execSync } = require('child_process');
const os = require('os');

/**
 * 从admDashConstants.ts文件读取端口配置
 * @returns {number} 配置的端口号
 */
function getPortFromConstants() {
  try {
    const constantsPath = path.join(path.dirname(__dirname), 'admDashConstants.ts');
    if (fs.existsSync(constantsPath)) {
      const content = fs.readFileSync(constantsPath, 'utf-8');
      const portMatch = content.match(/ADMDASH_SERVER_PORT\s*=\s*(\d+)/);
      if (portMatch && portMatch[1]) {
        return parseInt(portMatch[1], 10);
      }
    }
    // 如果无法从常量文件读取端口，则使用默认端口
    console.warn('无法从常量文件读取端口配置，使用默认端口5182');
    return 5182;
  } catch (err) {
    console.error(`读取端口配置失败: ${err.message}`);
    return 5182; // 出错时使用默认端口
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

module.exports = {
  getPortFromConstants,
  isPortInUse,
  killProcessOnPort
}; 