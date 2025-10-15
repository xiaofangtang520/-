/**
 * 登录日志工具
 * 提供统一的日志记录功能，支持控制台和文件输出
 */

const fs = require('fs');
const path = require('path');

// 日志目录常量
const LOG_DIR = path.resolve(__dirname, '../logs');
const DEFAULT_LOG_FILE = path.join(LOG_DIR, 'login.log');
const ERROR_LOG_FILE = path.join(LOG_DIR, 'error.log');
const DEBUG_LOG_FILE = path.join(LOG_DIR, 'debug.log');
const ACCESS_LOG_FILE = path.join(LOG_DIR, 'access.log');

// 日志级别
const LOG_LEVEL = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3
};

// 当前日志级别
let currentLogLevel = LOG_LEVEL.DEBUG;

// 确保日志目录存在
function ensureLogDirExists() {
  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
      console.info('创建日志目录成功: ' + LOG_DIR);
    }
  } catch (error) {
    console.error('确保日志目录存在时发生错误: ' + error.message);
  }
}

// 初始化日志目录
ensureLogDirExists();

// 写入日志到文件
function writeToLogFile(logFile, message) {
  try {
    const timestamp = new Date().toISOString();
    const logEntry = `[${timestamp}] ${message}\n`;
    fs.appendFileSync(logFile, logEntry);
  } catch (error) {
    console.error(`写入日志到 ${logFile} 失败:`, error.message);
  }
}

// 记录调试日志的辅助函数
function logDebug(message, module = 'DEBUG') {
  try {
    if (currentLogLevel <= LOG_LEVEL.DEBUG) {
      const debugMessage = `[DEBUG] [${module}] ${typeof message === 'object' ? JSON.stringify(message) : message}`;
      writeToLogFile(DEBUG_LOG_FILE, debugMessage);
      console.debug(debugMessage);
    }
  } catch (err) {
    console.error('记录调试日志失败:', err);
  }
}

// 记录普通日志的辅助函数
function logInfo(message, module = 'INFO') {
  try {
    if (currentLogLevel <= LOG_LEVEL.INFO) {
      const infoMessage = `[INFO] [${module}] ${typeof message === 'object' ? JSON.stringify(message) : message}`;
      writeToLogFile(DEFAULT_LOG_FILE, infoMessage);
      console.info(infoMessage);
    }
  } catch (err) {
    console.error('记录信息日志失败:', err);
  }
}

// 记录警告日志的辅助函数
function logWarn(message, module = 'WARN') {
  try {
    if (currentLogLevel <= LOG_LEVEL.WARN) {
      const warnMessage = `[WARN] [${module}] ${typeof message === 'object' ? JSON.stringify(message) : message}`;
      writeToLogFile(DEFAULT_LOG_FILE, warnMessage);
      console.warn(warnMessage);
    }
  } catch (err) {
    console.error('记录警告日志失败:', err);
  }
}

// 记录错误日志的辅助函数
function logError(error, module = 'ERROR') {
  try {
    if (currentLogLevel <= LOG_LEVEL.ERROR) {
      let errorMessage;
      
      if (error instanceof Error) {
        errorMessage = `[ERROR] [${module}] ${error.message}\n堆栈: ${error.stack}`;
      } else {
        errorMessage = `[ERROR] [${module}] ${typeof error === 'object' ? JSON.stringify(error) : error}`;
      }
      
      writeToLogFile(ERROR_LOG_FILE, errorMessage);
      console.error(errorMessage);
    }
  } catch (err) {
    console.error('记录错误日志失败:', err);
  }
}

// 获取客户端IP
function getClientIp(req) {
  try {
    return req.headers['x-forwarded-for'] || 
           req.connection?.remoteAddress || 
           req.socket?.remoteAddress || 
           req.connection?.socket?.remoteAddress || 
           '未知IP';
  } catch (error) {
    return '获取IP失败';
  }
}

// 清理请求体中的敏感信息
function sanitizeBody(body) {
  try {
    if (!body) return {};
    const sanitized = {...body};
    if (sanitized.password) sanitized.password = '******';
    if (sanitized.token) sanitized.token = sanitized.token.substring(0, 10) + '...';
    if (sanitized.accessToken) sanitized.accessToken = sanitized.accessToken.substring(0, 10) + '...';
    if (sanitized.refreshToken) sanitized.refreshToken = sanitized.refreshToken.substring(0, 10) + '...';
    return sanitized;
  } catch (error) {
    return { error: '无法解析请求体' };
  }
}

// 清理请求头中的敏感信息
function sanitizeHeaders(headers) {
  try {
    if (!headers) return {};
    return {
      'user-agent': headers['user-agent'],
      'content-type': headers['content-type'],
      'authorization': headers['authorization'] ? '******' : undefined,
      'host': headers['host']
    };
  } catch (error) {
    return { error: '无法解析请求头' };
  }
}

// 获取请求信息
function getRequestInfo(req) {
  try {
    if (!req) return { error: '请求对象为空' };
    return {
      method: req.method,
      url: req.originalUrl,
      path: req.path,
      query: req.query,
      body: req.method === 'POST' ? sanitizeBody(req.body) : {},
      headers: sanitizeHeaders(req.headers),
      ip: getClientIp(req)
    };
  } catch (error) {
    return { error: '构建请求信息失败', message: error.message };
  }
}

// 记录请求信息
function logRequest(req, module = 'API') {
  try {
    const requestInfo = getRequestInfo(req);
    const logMessage = `[REQUEST] ${JSON.stringify(requestInfo)}`;
    writeToLogFile(ACCESS_LOG_FILE, logMessage);
    logInfo(`收到请求: ${req.method} ${req.path}`, module);
    logDebug(`请求详情: ${JSON.stringify(requestInfo)}`, module);
  } catch (error) {
    logError(`记录请求信息失败: ${error.message}`, module);
  }
}

// 记录响应信息
function logResponse(statusCode, responseBody, module = 'API') {
  try {
    // 脱敏处理响应体
    const sanitizedResponse = responseBody ? sanitizeBody(responseBody) : {};
    
    const logMessage = `[RESPONSE] [${statusCode}] ${JSON.stringify(sanitizedResponse)}`;
    writeToLogFile(ACCESS_LOG_FILE, logMessage);
    logInfo(`响应状态: ${statusCode}`, module);
    logDebug(`响应体: ${JSON.stringify(sanitizedResponse)}`, module);
  } catch (error) {
    logError(`记录响应信息失败: ${error.message}`, module);
  }
}

// 创建日志中间件
function createLoggerMiddleware(options = {}) {
  return (req, res, next) => {
    try {
      // 记录请求
      const moduleName = options.moduleName || 'API';
      logRequest(req, moduleName);
      
      // 捕获响应
      const originalSend = res.send;
      res.send = function(body) {
        logResponse(res.statusCode, body, moduleName);
        return originalSend.call(this, body);
      };
      
      next();
    } catch (error) {
      logError('日志中间件错误: ' + error.message);
      next();
    }
  };
}

// 为特定模块创建日志器
function forModule(moduleName) {
  return {
    debug: (message) => logDebug(message, moduleName),
    info: (message) => logInfo(message, moduleName),
    warn: (message) => logWarn(message, moduleName),
    error: (message) => logError(message, moduleName),
    logError: (error) => logError(error, moduleName),
    logRequest: (req) => logRequest(req, moduleName),
    logResponse: (statusCode, body) => logResponse(statusCode, body, moduleName)
  };
}

// 导出日志功能
module.exports = {
  LOG_LEVEL,
  setLogLevel: (level) => { currentLogLevel = level; },
  debug: logDebug,
  info: logInfo,
  warn: logWarn,
  error: logError,
  logError,
  logRequest,
  logResponse,
  createLoggerMiddleware,
  forModule
}; 