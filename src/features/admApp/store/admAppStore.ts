/**
 * 应用管理状态存储
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { AppService } from '../services'
import type { AppItem, AppCreateParams, AppUpdateParams } from '../api'

export const useAdmAppStore = defineStore('admAppStore', {
  state: () => ({
    // 应用列表
    appList: [] as AppItem[],
    // 当前选中的应用
    currentApp: null as AppItem | null,
    // 加载状态
    loading: false,
    // 错误信息
    error: null as string | null
  }),
  
  getters: {
    // 获取应用列表
    getApps: (state) => state.appList,
    
    // 获取当前应用
    getCurrentApp: (state) => state.currentApp,
    
    // 检查是否正在加载
    isLoading: (state) => state.loading,
    
    // 获取错误信息
    getError: (state) => state.error,
    
    // 应用列表是否为空
    isEmpty: (state) => state.appList.length === 0
  },
  
  actions: {
    // 加载应用列表
    async loadAppList() {
      this.loading = true
      this.error = null
      console.log('[admAppStore] loadAppList 执行')
      try {
        this.appList = await AppService.getAppList()
        console.log('[admAppStore] 应用列表获取成功', this.appList)
      } catch (error) {
        this.error = error instanceof Error ? error.message : '加载应用列表失败'
        console.error('[admAppStore] 加载应用列表失败', this.error)
      } finally {
        this.loading = false
      }
    },
    
    // 加载应用详情
    async loadAppDetail(appId: string) {
      this.loading = true
      this.error = null
      
      try {
        this.currentApp = await AppService.getAppById(appId)
      } catch (error) {
        this.error = error instanceof Error ? error.message : '加载应用详情失败'
        console.error(this.error)
      } finally {
        this.loading = false
      }
    },
    
    // 创建新应用
    async addApp(appData: AppCreateParams) {
      this.loading = true
      this.error = null
      
      try {
        const newApp = await AppService.createNewApp(appData)
        // 添加到列表
        this.appList.push(newApp)
        return newApp
      } catch (error) {
        this.error = error instanceof Error ? error.message : '创建应用失败'
        console.error(this.error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    // 更新应用
    async updateAppById(appId: string, appData: AppUpdateParams) {
      this.loading = true
      this.error = null
      
      try {
        const updatedApp = await AppService.updateAppInfo(appId, appData)
        
        // 更新列表中的应用
        const index = this.appList.findIndex(app => app.app_id === appId)
        if (index !== -1) {
          this.appList[index] = updatedApp
        }
        
        // 如果当前选中的是这个应用，也要更新
        if (this.currentApp?.app_id === appId) {
          this.currentApp = updatedApp
        }
        
        return updatedApp
      } catch (error) {
        this.error = error instanceof Error ? error.message : '更新应用失败'
        console.error(this.error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    // 删除应用
    async removeApp(appId: string) {
      this.loading = true
      this.error = null
      
      try {
        await AppService.removeApp(appId)
        
        // 从列表中移除
        this.appList = this.appList.filter(app => app.app_id !== appId)
        
        // 如果当前选中的是这个应用，清除选中
        if (this.currentApp?.app_id === appId) {
          this.currentApp = null
        }
        
        return true
      } catch (error) {
        this.error = error instanceof Error ? error.message : '删除应用失败'
        console.error(this.error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    // 清除错误
    clearError() {
      this.error = null
    },
    
    // 重置状态
    resetState() {
      this.appList = []
      this.currentApp = null
      this.loading = false
      this.error = null
    }
  }
}) 