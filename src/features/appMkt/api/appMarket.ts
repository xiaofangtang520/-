import axios from 'axios'

export interface AppMarketItem {
  id: number
  app_name: string
  app_icon: string
  app_desc: string
  app_category: string
  app_tags: string
  app_status: number
  created_at: string
  updated_at: string
}

export async function fetchAppMarketList(): Promise<AppMarketItem[]> {
  const res = await axios.get('/api/appMarket/list')
  if (res.data && res.data.code === 0) {
    return res.data.data
  }
  return []
} 