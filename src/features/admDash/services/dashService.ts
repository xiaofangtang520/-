/**
 * 仪表盘服务层
 * 封装仪表盘相关的业务逻辑
 */
import * as admDashApi from '../api/admDashApi'
import type { DashItem, DashCreateParams, DashUpdateParams } from '../types/admDashTypes'

export class DashService {
  /**
   * 获取仪表盘列表
   */
  static async getDashList(): Promise<DashItem[]> {
    return [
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
    ];
  }

  /**
   * 获取仪表盘详情
   */
  static async getDashDetail(dashId: string): Promise<DashItem | null> {
    return {
      dash_id: dashId,
      dash_name: '示例仪表盘' + dashId,
      dash_desc: '这是 mock 的仪表盘详情',
      dash_icon: '',
      dash_url: '/admDash/demo' + dashId,
      dash_category: '默认',
      auth_level: 1,
      is_recommend: true,
      is_active: true,
      created_at: '2024-01-01 10:00:00',
      updated_at: '2024-01-01 10:00:00'
    };
  }

  /**
   * 创建仪表盘
   */
  static async createNewDash(dashData: DashCreateParams): Promise<DashItem> {
    if (!dashData.dash_name || !dashData.dash_url) {
      throw new Error('仪表盘名称和访问地址不能为空')
    }
    return {
      dash_id: String(Date.now()),
      dash_name: dashData.dash_name,
      dash_desc: dashData.dash_desc || '',
      dash_icon: dashData.dash_icon || '',
      dash_url: dashData.dash_url,
      dash_category: dashData.dash_category || '默认',
      auth_level: dashData.auth_level ?? 1,
      is_recommend: dashData.is_recommend ?? false,
      is_active: dashData.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 更新仪表盘
   */
  static async updateDashInfo(dashId: string, dashData: DashUpdateParams): Promise<DashItem> {
    if (!dashId) {
      throw new Error('仪表盘ID不能为空')
    }
    return {
      dash_id: dashId,
      dash_name: dashData.dash_name || '更新后的仪表盘',
      dash_desc: dashData.dash_desc || '',
      dash_icon: dashData.dash_icon || '',
      dash_url: dashData.dash_url || '/admDash/demo' + dashId,
      dash_category: dashData.dash_category || '默认',
      auth_level: dashData.auth_level ?? 1,
      is_recommend: dashData.is_recommend ?? false,
      is_active: dashData.is_active ?? true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 删除仪表盘
   */
  static async removeDash(dashId: string): Promise<boolean> {
    if (!dashId) {
      throw new Error('仪表盘ID不能为空')
    }
    return true;
  }

  /**
   * 切换仪表盘状态
   */
  static async toggleDashStatus(dashId: string, isActive: boolean): Promise<DashItem> {
    return {
      dash_id: dashId,
      dash_name: '示例仪表盘' + dashId,
      dash_desc: '这是 mock 的仪表盘详情',
      dash_icon: '',
      dash_url: '/admDash/demo' + dashId,
      dash_category: '默认',
      auth_level: 1,
      is_recommend: true,
      is_active: isActive,
      created_at: '2024-01-01 10:00:00',
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 切换仪表盘推荐状态
   */
  static async toggleDashRecommend(dashId: string, isRecommend: boolean): Promise<DashItem> {
    return {
      dash_id: dashId,
      dash_name: '示例仪表盘' + dashId,
      dash_desc: '这是 mock 的仪表盘详情',
      dash_icon: '',
      dash_url: '/admDash/demo' + dashId,
      dash_category: '默认',
      auth_level: 1,
      is_recommend: isRecommend,
      is_active: true,
      created_at: '2024-01-01 10:00:00',
      updated_at: new Date().toISOString()
    };
  }

  /**
   * 获取推荐仪表盘列表
   */
  static async getRecommendedDashes(): Promise<DashItem[]> {
    return [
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
      }
    ];
  }
} 