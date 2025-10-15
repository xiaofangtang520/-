import type { RouteLocationNormalizedLoaded } from 'vue-router';

/**
 * 从URL中提取邀请码
 * 支持多种格式：
 * - 查询参数格式：?invite=CODE 或 ?code=CODE
 * - 路径参数格式：/invite/CODE 或 /register/CODE
 * @param route Vue路由对象
 * @returns 提取的邀请码，如果不存在则返回null
 */
export function extractInvitationCode(route: RouteLocationNormalizedLoaded): string | null {
  // 优先从路由参数中获取
  if (route.params && route.params.code) {
    return route.params.code as string;
  }
  
  // 尝试从查询参数中获取
  if (route.query) {
    if (route.query.invite) {
      return route.query.invite as string;
    }
    if (route.query.code) {
      return route.query.code as string;
    }
  }
  
  return null;
}

/**
 * 验证邀请码格式是否有效
 * 邀请码规则：8-16位字母数字组合
 * @param code 邀请码
 * @returns 是否有效
 */
export function validateInvitationCodeFormat(code: string): boolean {
  if (!code) return false;
  
  // 邀请码格式：8-16位字母数字
  const codeRegex = /^[a-zA-Z0-9]{8,16}$/;
  return codeRegex.test(code);
}

/**
 * 生成包含邀请码的URL
 * @param code 邀请码
 * @param baseUrl 基础URL，默认为当前站点的注册页
 * @returns 生成的完整URL
 */
export function generateInvitationUrl(code: string, baseUrl: string | null = null): string {
  if (!code) return '';
  
  const base = baseUrl || `${window.location.origin}/register`;
  return `${base}/${code}`;
} 