import { NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('site_settings').select('site_name, favicon_url, logo_url, og_image').single()
  const { data: seo } = await supabase.from('page_seo').select('*').eq('page_key', 'home').single()
  const { data: cats } = await supabase.from('categories').select('name, meta_title, meta_description, icon, image_url').limit(3)
  return NextResponse.json({ settings, seo, cats })
}
