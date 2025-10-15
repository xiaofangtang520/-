/**
 * 应用管理服务层
 * 封装应用相关的业务逻辑
 */
import * as admAppApi from '../api/admAppApi'
import type { AppItem, AppCreateParams, AppUpdateParams } from '../types/admAppTypes'

export class AppService {
  /**
   * 获取应用列表
   */
  static async getAppList(): Promise<AppItem[]> {
    try {
      return await admAppApi.getAppList()
    } catch (error) {
      console.error('获取应用列表失败:', error)
      return []
    }
  }

  /**
   * 获取应用详情
   */
  static async getAppDetail(appId: string): Promise<AppItem | null> {
    try {
      return await admAppApi.getAppDetail(appId)
    } catch (error) {
      console.error(`获取应用详情失败[${appId}]:`, error)
      return null
    }
  }

  /**
   * 创建应用
   */
  static async createNewApp(appData: AppCreateParams): Promise<AppItem> {
    if (!appData.app_name || !appData.app_url) {
      throw new Error('应用名称和访问地址不能为空')
    }
    return await admAppApi.createApp(appData)
  }

  /**
   * 更新应用
   */
  static async updateAppInfo(appId: string, appData: AppUpdateParams): Promise<AppItem> {
    if (!appId) {
      throw new Error('应用ID不能为空')
    }
    return await admAppApi.updateApp(appId, appData)
  }

  /**
   * 删除应用
   */
  static async deleteApp(appId: string): Promise<boolean> {
    if (!appId) {
      throw new Error('应用ID不能为空')
    }
    try {
      return await admAppApi.deleteApp(appId)
    } catch (error) {
      console.error(`删除应用失败[${appId}]:`, error)
      return false
    }
  }

  /**
   * 切换应用状态
   */
  static async toggleAppStatus(appId: string, isActive: boolean): Promise<AppItem> {
    return await this.updateAppInfo(appId, { is_active: isActive })
  }

  /**
   * 切换应用推荐状态
   */
  static async toggleAppRecommend(appId: string, isRecommend: boolean): Promise<AppItem> {
    return await this.updateAppInfo(appId, { is_recommend: isRecommend })
  }

  /**
   * 获取推荐应用列表
   */
  static async getRecommendedApps(): Promise<AppItem[]> {
    try {
      return await admAppApi.getRecommendedApps()
    } catch (error) {
      console.error('获取推荐应用列表失败:', error)
      return []
    }
  }
} 