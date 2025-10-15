/**
 * 应用管理模块API实现
 */

import axios from 'axios'
import { AppItem, AppCreateParams, AppUpdateParams } from '../types/admAppTypes'

// API基础路径
const API_BASE = '/api/admApp'

/**
 * 获取应用列表
 */
export const getAppList = async (): Promise<AppItem[]> => {
  const response = await axios.get(`${API_BASE}/list`)
  return response.data.data || []
}

/**
 * 获取应用详情
 * @param appId 应用ID
 */
export const getAppDetail = async (appId: string): Promise<AppItem> => {
  const response = await axios.get(`${API_BASE}/detail/${appId}`)
  return response.data.data
}

/**
 * 创建新应用
 * @param appData 应用数据
 */
export const createApp = async (appData: AppCreateParams): Promise<AppItem> => {
  const response = await axios.post(`${API_BASE}/create`, appData)
  return response.data.data
}

/**
 * 更新应用
 * @param appId 应用ID
 * @param appData 更新的应用数据
 */
export const updateApp = async (appId: string, appData: AppUpdateParams): Promise<AppItem> => {
  const response = await axios.put(`${API_BASE}/update/${appId}`, appData)
  return response.data.data
}

/**
 * 删除应用
 * @param appId 应用ID
 */
export const deleteApp = async (appId: string): Promise<boolean> => {
  const response = await axios.delete(`${API_BASE}/delete/${appId}`)
  return response.data.success || false
}

/**
 * 获取推荐应用列表
 */
export const getRecommendedApps = async (): Promise<AppItem[]> => {
  const response = await axios.get(`${API_BASE}/recommended`)
  return response.data.data || []
}

/**
 * 按分类获取应用
 * @param category 分类名称
 */
export const getAppsByCategory = async (category: string): Promise<AppItem[]> => {
  const response = await axios.get(`${API_BASE}/category/${category}`)
  return response.data.data || []
} 