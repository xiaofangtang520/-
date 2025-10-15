/**
 * 仪表盘状态存储
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { DashService } from '../services/dashService'
import type { DashItem, DashCreateParams, DashUpdateParams } from '../api'

export const useAdmDashStore = defineStore('admDash', {
  state: () => ({
    dashList: [
      {
        dash_id: '1',
        dash_name: '示例仪表盘A',
        dash_desc: '这是一个 mock 的仪表盘',
        dash_icon: '',
        dash_url: '/admDash/demoA',
        dash_category: '默认',
        auth_level: 1,
        is_recommend: true,
        is_active: true,
        created_at: '2024-01-01 10:00:00',
        updated_at: '2024-01-01 10:00:00'
      },
      {
        dash_id: '2',
        dash_name: '示例仪表盘B',
        dash_desc: '这是另一个 mock 的仪表盘',
        dash_icon: '',
        dash_url: '/admDash/demoB',
        dash_category: '业务',
        auth_level: 2,
        is_recommend: false,
        is_active: false,
        created_at: '2024-01-02 10:00:00',
        updated_at: '2024-01-02 10:00:00'
      }
    ],
    currentDash: null as DashItem | null,
    loading: false,
    error: null as string | null,
    isLoading: false,
    isEmpty: false
  }),
  
  getters: {
    // 获取仪表盘列表
    getDashes: (state) => state.dashList,
    
    // 获取当前仪表盘
    getCurrentDash: (state) => state.currentDash,
    
    // 获取错误信息
    getError: (state) => state.error,
  },
  
  actions: {
    // 加载仪表盘列表
    async loadDashList() {
      this.loading = true
      this.error = null
      console.log('[admDashStore] loadDashList 执行')
      try {
        this.dashList = await DashService.getDashList()
        console.log('[admDashStore] 仪表盘列表获取成功', this.dashList)
        this.isEmpty = this.dashList.length === 0
      } catch (error) {
        this.error = error instanceof Error ? error.message : '加载仪表盘列表失败'
        console.error('[admDashStore] 加载仪表盘列表失败', this.error)
      } finally {
        this.loading = false
      }
    },
    
    // 加载仪表盘详情
    async loadDashDetail(dashId: string) {
      this.loading = true
      this.error = null
      
      try {
        this.currentDash = await DashService.getDashDetail(dashId)
      } catch (error) {
        this.error = error instanceof Error ? error.message : '加载仪表盘详情失败'
        console.error(this.error)
      } finally {
        this.loading = false
      }
    },
    
    // 创建新仪表盘
    async addDash(dashData: DashCreateParams) {
      this.loading = true
      this.error = null
      
      try {
        const newDash = await DashService.createNewDash(dashData)
        // 添加到列表
        this.dashList.push(newDash)
        return newDash
      } catch (error) {
        this.error = error instanceof Error ? error.message : '创建仪表盘失败'
        console.error(this.error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    // 更新仪表盘
    async updateDashById(dashId: string, dashData: DashUpdateParams) {
      this.loading = true
      this.error = null
      
      try {
        const updatedDash = await DashService.updateDashInfo(dashId, dashData)
        
        // 更新列表中的仪表盘
        const index = this.dashList.findIndex(dash => dash.dash_id === dashId)
        if (index !== -1) {
          this.dashList[index] = updatedDash
        }
        
        // 如果当前选中的是这个仪表盘，也要更新
        if (this.currentDash?.dash_id === dashId) {
          this.currentDash = updatedDash
        }
        
        return updatedDash
      } catch (error) {
        this.error = error instanceof Error ? error.message : '更新仪表盘失败'
        console.error(this.error)
        throw error
      } finally {
        this.loading = false
      }
    },
    
    // 删除仪表盘
    async removeDash(dashId: string) {
      this.loading = true
      this.error = null
      
      try {
        this.dashList = this.dashList.filter(dash => dash.dash_id !== dashId)
        
        // 如果当前选中的是这个仪表盘，清除选中
        if (this.currentDash?.dash_id === dashId) {
          this.currentDash = null
        }
        
        return true
      } catch (error) {
        this.error = error instanceof Error ? error.message : '删除仪表盘失败'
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
      this.dashList = []
      this.currentDash = null
      this.loading = false
      this.error = null
    }
  }
}) 