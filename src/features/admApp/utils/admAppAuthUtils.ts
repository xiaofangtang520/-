/**
 * 权限相关工具函数
 */
import { AuthLevel } from '../types'

/**
 * 获取权限等级对应的文本
 * @param level 权限等级
 * @returns 权限等级文本
 */
export function getAuthLevelText(level: number): string {
  switch (level) {
    case AuthLevel.PUBLIC:
      return '公开'
    case AuthLevel.NORMAL:
      return '普通用户'
    case AuthLevel.ADVANCED:
      return '高级用户'
    case AuthLevel.ADMIN:
      return '管理员'
    default:
      return `级别${level}`
  }
}

/**
 * 获取权限等级对应的类型（用于标签样式）
 * @param level 权限等级
 * @returns 标签类型
 */
export function getAuthLevelType(level: number): string {
  switch (level) {
    case AuthLevel.PUBLIC:
      return ''
    case AuthLevel.NORMAL:
      return 'info'
    case AuthLevel.ADVANCED:
      return 'warning'
    case AuthLevel.ADMIN:
      return 'danger'
    default:
      return 'info'
  }
} 