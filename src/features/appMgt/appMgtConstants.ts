/**
 * 应用管理模块常量配置
 */

// 模块名称
export const APPMGT_MODULE_NAME = 'appMgt'

// 基础路径
export const APPMGT_BASE_URL = `/appMgt/`

// 服务端口
export const APPMGT_SERVER_PORT = 6178

// 路由配置
export const APPMGT_ROUTES = {
  HOME: '/',
  MAIN: '/main'
}

// API基础路径
export const APPMGT_API_BASE_URL = '/api/appMgt'

// 日志级别
export enum APPMGT_LOG_LEVEL {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}

// 默认配置
export const APPMGT_DEFAULT_CONFIG = {
  appName: '应用管理',
  apiTimeout: 30000,
  theme: 'light'
}

// 构建完整URL路径
export function getAppMgtUrl() {
  return `/${APPMGT_MODULE_NAME}/`
} 