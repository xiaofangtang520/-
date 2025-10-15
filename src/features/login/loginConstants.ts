/**
 * 登录模块常量配置
 */

// 基本配置
export const LOGIN_MODULE_NAME = 'login'
export const LOGIN_MODULE_VERSION = '1.0.0'

// 路由配置
export const LOGIN_ROUTE_PATH = '/login'
export const LOGIN_DEFAULT_ROUTE = '/'

// 服务器配置
export const LOGIN_SERVER_PORT = 5179
export const LOGIN_SERVER_HOST = '0.0.0.0'

// 构建完整URL路径
export function getLoginUrl() {
  return `/${LOGIN_MODULE_NAME}`
} 