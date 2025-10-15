import { createApp } from 'vue'
// @ts-ignore
import { createRouter, createWebHistory } from 'vue-router'
// @ts-ignore
import ElementPlus from 'element-plus'
// @ts-ignore
import 'element-plus/dist/index.css'

import AppMktMainView from './views/appMktMainView.vue'

export function createAppMktRouter() {
  const router = createRouter({
    history: createWebHistory('/appMkt/'),
    routes: [
      {
        path: '/',
        name: 'appMktMainView',
        component: AppMktMainView
      }
    ]
  })
  return router
}

export function createAppMktApp(rootComponent = AppMktMainView) {
  const app = createApp(rootComponent)
  app.use(ElementPlus)
  app.config.errorHandler = (err, instance, info) => {
    console.error(`【应用市场】运行时错误: ${info}`, err)
  }
  return app
}

export function startAppMkt(selector: string) {
  const router = createAppMktRouter()
  const app = createAppMktApp()
  app.use(router)
  app.mount(selector)
  return { app, router }
} 