/**
 * 应用市场模块常量配置
 */

// 模块名称
export const APPMKT_MODULE_NAME = 'appMkt'

// 基础路径
export const APPMKT_BASE_URL = `/appMkt/`

// 服务端口
export const APPMKT_SERVER_PORT = 5180

// 路由配置
export const APPMKT_ROUTES = {
  HOME: '/',
  MAIN: '/main'
}

// API基础路径
export const APPMKT_API_BASE_URL = '/api/appMkt'

// 日志级别
export enum APPMKT_LOG_LEVEL {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error'
}

// 默认配置
export const APPMKT_DEFAULT_CONFIG = {
  appName: '应用市场',
  apiTimeout: 30000,
  theme: 'light'
}

// 构建完整URL路径
export function getAppMktUrl() {
  return `/${APPMKT_MODULE_NAME}/`
} 