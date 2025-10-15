/**
 * 应用管理模块环境变量类型声明
 */

interface ImportMetaEnv {
  readonly VITE_BASE_URL: string
  readonly VITE_API_URL: string
  readonly VITE_DEBUG: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

/**
 * 应用管理模块环境声明
 */

// 声明.vue文件类型
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 声明.scss文件类型
declare module '*.scss' {
  const content: { [className: string]: string }
  export default content
} 