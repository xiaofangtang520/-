import { startAppMkt } from './appMktApp'

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    let appElement = document.getElementById('app')
    if (!appElement) {
      appElement = document.createElement('div')
      appElement.id = 'app'
      document.body.appendChild(appElement)
    }
    startAppMkt('#app')
  })
  // 全局错误处理
  window.addEventListener('error', (event) => {
    console.error('【应用市场】全局错误', event)
  })
  window.addEventListener('unhandledrejection', (event) => {
    console.error('【应用市场】未处理的Promise拒绝', event.reason)
  })
} 