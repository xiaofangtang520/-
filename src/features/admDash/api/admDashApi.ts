/**
 * 仪表盘模块API实现
 */

import axios from 'axios'
import { DashItem, DashCreateParams, DashUpdateParams } from '../types/admDashTypes'

// API基础路径
const API_BASE = '/api/admDash'

/**
 * 获取仪表盘列表
 */
export const getDashList = async (): Promise<DashItem[]> => {
  const response = await axios.get(`${API_BASE}/list`)
  return response.data.data || []
}

/**
 * 获取仪表盘详情
 * @param dashId 仪表盘ID
 */
export const getDashDetail = async (dashId: string): Promise<DashItem> => {
  const response = await axios.get(`${API_BASE}/detail/${dashId}`)
  return response.data.data
}

/**
 * 创建新仪表盘
 * @param dashData 仪表盘数据
 */
export const createDash = async (dashData: DashCreateParams): Promise<DashItem> => {
  const response = await axios.post(`${API_BASE}/create`, dashData)
  return response.data.data
}

/**
 * 更新仪表盘
 * @param dashId 仪表盘ID
 * @param dashData 更新的数据
 */
export const updateDash = async (dashId: string, dashData: DashUpdateParams): Promise<DashItem> => {
  const response = await axios.put(`${API_BASE}/update/${dashId}`, dashData)
  return response.data.data
}

/**
 * 删除仪表盘
 * @param dashId 仪表盘ID
 */
export const deleteDash = async (dashId: string): Promise<boolean> => {
  const response = await axios.delete(`${API_BASE}/delete/${dashId}`)
  return response.data.success || false
}

/**
 * 获取推荐仪表盘列表
 */
export const getRecommendedDashes = async (): Promise<DashItem[]> => {
  const response = await axios.get(`${API_BASE}/recommended`)
  return response.data.data || []
}

/**
 * 按分类获取仪表盘
 * @param category 分类名称
 */
export const getDashesByCategory = async (category: string): Promise<DashItem[]> => {
  const response = await axios.get(`${API_BASE}/category/${category}`)
  return response.data.data || []
} 