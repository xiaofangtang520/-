/**
 * 应用相关类型定义
 */

// 应用项类型
export interface AppItem {
  app_id: string;
  app_name: string;
  app_desc?: string;
  app_icon?: string;
  app_url: string;
  app_category?: string;
  auth_level: number;
  is_recommend: boolean;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

// 应用创建参数
export interface AppCreateParams {
  app_name: string;
  app_desc?: string;
  app_icon?: string;
  app_url: string;
  app_category?: string;
  auth_level: number;
  is_recommend?: boolean;
  is_active?: boolean;
}

// 应用更新参数
export interface AppUpdateParams {
  app_name?: string;
  app_desc?: string;
  app_icon?: string;
  app_url?: string;
  app_category?: string;
  auth_level?: number;
  is_recommend?: boolean;
  is_active?: boolean;
}

// 应用查询过滤条件
export interface AppQueryFilter {
  keyword?: string;
  category?: string;
  authLevel?: number;
  isActive?: boolean;
  isRecommend?: boolean;
}

// 应用列表响应
export interface AppListResponse {
  total: number;
  items: AppItem[];
} 