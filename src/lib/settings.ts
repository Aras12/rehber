import { createAdminClient } from '@/lib/supabase/admin'
import { SiteSettings } from '@/lib/types'

// Admin client kullan - cookie'ye bağımlı değil, her zaman çalışır
export async function getSiteSettings(): Promise<SiteSettings | null> {
  const supabase = createAdminClient()
  const { data } = await supabase.from('site_settings').select('*').single()
  return data
}

export async function getPageSeo(pageKey: string) {
  const supabase = createAdminClient()
  const { data } = await supabase.from('page_seo').select('*').eq('page_key', pageKey).single()
  return data
}

export async function getCategorySeo(slug: string) {
  const supabase = createAdminClient()
  const { data } = await supabase.from('categories').select('meta_title, meta_description, name').eq('slug', slug).single()
  return data
}

export async function getDynamicSeo(categoryId?: number, cityId?: number, districtId?: number) {
  const supabase = createAdminClient()
  let query = supabase.from('dynamic_page_seo').select('*')
  if (categoryId) query = query.eq('category_id', categoryId)
  else query = query.is('category_id', null)
  if (cityId) query = query.eq('city_id', cityId)
  else query = query.is('city_id', null)
  if (districtId) query = query.eq('district_id', districtId)
  else query = query.is('district_id', null)
  const { data } = await query.single()
  return data
}
