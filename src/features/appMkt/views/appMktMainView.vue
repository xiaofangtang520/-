<script setup lang="ts">
import '../styles/appMktMainView.scss'
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { fetchAppMarketList, AppMarketItem } from '../api/appMarket'

interface AppMktItem {
  id: string
  name: string
  icon: string // 图片链接
  desc?: string
  subTitle?: string
}

const apps = ref<AppMarketItem[]>([])
console.log('[appMkt] apps 初始化:', apps.value)

const search = ref('')
console.log('[appMkt] search 初始化:', search.value)

const filteredApps = computed(() => {
  const result = !search.value
    ? apps.value
    : apps.value.filter(a => a.app_name.includes(search.value) || (a.app_desc && a.app_desc.includes(search.value)))
  console.log('[appMkt] filteredApps 计算:', search.value, result)
  return result
})

watch(search, (val) => {
  console.log('[appMkt] search 变化:', val)
  nextTick(() => {
    console.log('[appMkt] filteredApps 变化:', filteredApps.value)
  })
})

onMounted(async () => {
  console.log('[appMkt] appMktMainView.vue 已挂载')
  // 请求后端接口获取应用市场数据
  const data = await fetchAppMarketList()
  apps.value = data.map(item => ({
    id: String(item.id),
    name: item.app_name,
    icon: item.app_icon,
    desc: item.app_desc,
    subTitle: ''
  }))
  nextTick(() => {
    console.log('[appMkt] 首次渲染 filteredApps:', filteredApps.value)
  })
})

function onBackClick() {
  console.log('[appMkt] 返回按钮点击')
}
function onInputSearch(e: Event) {
  console.log('[appMkt] 输入搜索:', search.value, e)
}
function onAppCardClick(app: AppMktItem) {
  console.log('[appMkt] 点击应用卡片:', app)
}

function onAdd(app: AppMktItem) {
  console.log('[appMkt] 点击添加按钮:', app)
}
</script>

<template>
  <div class="app-mkt-view">
    <div class="app-mkt-header compact-header">
      <span class="app-mkt-back-icon" @click="onBackClick">&#8592;</span>
      <span>应用市场</span>
    </div>
    <div class="app-mkt-search-bar">
      <div class="app-mkt-search-wrapper">
        <span class="app-mkt-search-icon">
          <svg viewBox="0 0 24 24" width="18" height="18"><circle cx="11" cy="11" r="7" stroke="#bbb" stroke-width="2" fill="none"/><line x1="17" y1="17" x2="21" y2="21" stroke="#bbb" stroke-width="2" /></svg>
        </span>
        <input v-model="search" class="app-mkt-search" placeholder="搜索应用..." @input="onInputSearch" />
        <span v-if="search" class="app-mkt-search-clear" @click="search = ''">
          <svg viewBox="0 0 24 24" width="18" height="18"><line x1="6" y1="6" x2="18" y2="18" stroke="#bbb" stroke-width="2"/><line x1="18" y1="6" x2="6" y2="18" stroke="#bbb" stroke-width="2"/></svg>
        </span>
      </div>
    </div>
    <div class="app-mkt-list-scroll-area">
      <div v-for="app in filteredApps" :key="app.id" class="app-mkt-list-row">
        <img class="app-mkt-list-icon" :src="app.icon" alt="icon" />
        <div class="app-mkt-list-info">
          <div class="app-mkt-list-title">{{ app.name }}</div>
          <div class="app-mkt-list-desc">{{ app.desc }}</div>
        </div>
        <button class="app-mkt-list-add-btn" @click="onAdd(app)">添加</button>
      </div>
    </div>
  </div>
</template> 