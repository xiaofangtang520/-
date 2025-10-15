/**
 * 仪表盘模块HTTP基础配置
 */

import axios from 'axios'

// 创建HTTP实例
export const admDashHttpBase = axios.create({
  baseURL: '/',  // 使用相对路径，依赖环境配置
  timeout: 15000,  // 超时设置
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
admDashHttpBase.interceptors.request.use(
  config => {
    // 获取本地存储的token
    const token = localStorage.getItem('token')
    
    // 如果有token，则添加到请求头
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    
    // 记录请求
    console.log(`[API请求] ${config.method?.toUpperCase()} ${config.url}`, config.data || config.params)
    
    return config
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
admDashHttpBase.interceptors.response.use(
  response => {
    // 记录响应
    console.log(`[API响应] ${response.config.url}`, {
      状态: response.status,
      数据: response.data
    })
    
    // 如果响应表示失败，统一处理
    if (response.data && response.data.success === false) {
      const errorMessage = response.data.message || '操作失败'
      console.error(`[API错误] ${errorMessage}`)
      return Promise.reject(new Error(errorMessage))
    }
    
    return response
  },
  error => {
    console.error('响应错误:', error.response || error.message)
    
    // 处理401未授权
    if (error.response && error.response.status === 401) {
      console.warn('未授权，需要重新登录')
      // 可以重定向到登录页面
      window.location.href = '/login'
    }
    
    return Promise.reject(error)
  }
)

export default admDashHttpBase 