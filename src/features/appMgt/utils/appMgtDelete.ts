import { ref } from 'vue'

export function appMgtDelete(apps) {
  function removeApp(appId) {
    apps.value = apps.value.filter(a => a.id !== appId)
  }
  return {
    removeApp
  }
} 