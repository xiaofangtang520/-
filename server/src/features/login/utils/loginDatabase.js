/**
 * 登录模块数据库工具类
 * 
 * 提供数据库连接和操作功能的工具类
 * 整合了配置和服务，避免循环依赖问题
 */

// 使用轻量级本地日志，避免循环引用问题
const localLog = {
  info: (msg) => console.info(`[DATABASE] ${msg}`),
  error: (msg, err) => console.error(`[DATABASE] ${msg}`, err)
};

// 导入数据库配置
const dbConfig = require('../config/loginDatabase');

// 数据库操作函数
const database = {
  // 配置信息
  config: dbConfig,
  
  // 数据库连接状态
  _connected: false,
  
  // 执行数据库查询 - 代理到实际的数据库服务
  async query(sql, params = []) {
    try {
      // 延迟加载服务，避免启动时的循环引用
      if (!this._dbService) {
        this._dbService = require('../services/loginDatabase');
        this._connected = await this._dbService.checkConnection();
        
        if (!this._connected) {
          await this._dbService.connect();
          this._connected = true;
        }
      }
      
      return await this._dbService.query(sql, params);
    } catch (err) {
      localLog.error(`查询失败: ${sql}`, err);
      throw err;
    }
  },
  
  // 获取数据库连接状态
  isConnected() {
    return this._connected;
  },
  
  // 关闭数据库连接
  async closeConnection() {
    try {
      if (this._dbService) {
        await this._dbService.disconnect();
        this._connected = false;
      }
    } catch (err) {
      localLog.error('关闭数据库连接失败', err);
      throw err;
    }
  }
};

localLog.info('初始化数据库工具');

// 导出数据库操作接口
module.exports = database; 