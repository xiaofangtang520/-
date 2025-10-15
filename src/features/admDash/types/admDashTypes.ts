/**
 * 仪表盘相关类型定义
 */

// 仪表盘项类型
export interface DashItem {
  dash_id: string;
  dash_name: string;
  dash_desc?: string;
  dash_icon?: string;
  dash_url: string;
  dash_category?: string;
  auth_level: number;
  is_recommend: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// 仪表盘创建参数
export interface DashCreateParams {
  dash_name: string;
  dash_desc?: string;
  dash_icon?: string;
  dash_url: string;
  dash_category?: string;
  auth_level: number;
  is_recommend?: boolean;
  is_active?: boolean;
}

// 仪表盘更新参数
export interface DashUpdateParams {
  dash_name?: string;
  dash_desc?: string;
  dash_icon?: string;
  dash_url?: string;
  dash_category?: string;
  auth_level?: number;
  is_recommend?: boolean;
  is_active?: boolean;
}

// 仪表盘查询过滤条件
export interface DashQueryFilter {
  keyword?: string;
  category?: string;
  authLevel?: number;
  isActive?: boolean;
  isRecommend?: boolean;
}

// 仪表盘列表响应
export interface DashListResponse {
  total: number;
  items: DashItem[];
} 