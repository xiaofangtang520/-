/**
 * 仪表盘模块常量配置
 */

// 基本配置
export const DASH_MODULE_NAME = 'dashboard'
export const DASH_MODULE_VERSION = '1.0.0'

// 路由配置
export const DASH_ROUTE_PATH = '/dashboard/'
export const DASH_DEFAULT_ROUTE = '/'

// 服务器配置
export const DASH_SERVER_PORT = 5177
export const DASH_SERVER_HOST = '0.0.0.0'

// 构建完整URL路径
export function getDashUrl() {
  return `/${DASH_MODULE_NAME}/`
} 