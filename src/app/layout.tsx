import './globals.css'
import type { Metadata } from 'next'

// Settings'i doğrudan REST API ile çek (cache bypass)
async function getSettings() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return null
    const res = await fetch(`${url}/rest/v1/site_settings?select=*&limit=1`, {
      headers: { 'apikey': key, 'Authorization': `Bearer ${key}` },
      cache: 'no-store',
    })
    const data = await res.json()
    return data?.[0] || null
  } catch { return null }
}

async function getHomeSeo() {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return null
    const res = await fetch(`${url}/rest/v1/page_seo?page_key=eq.home&select=*&limit=1`, {
      headers: { 'apikey': key, 'Authorization': `Bearer ${key}` },
      cache: 'no-store',
    })
    const data = await res.json()
    return data?.[0] || null
  } catch { return null }
}

export async function generateMetadata(): Promise<Metadata> {
  const [settings, seo] = await Promise.all([getSettings(), getHomeSeo()])

  return {
    title: {
      default: seo?.meta_title || settings?.site_name || 'Firma Rehberi',
      template: '%s',
    },
    description: seo?.meta_description || settings?.site_description || '',
    icons: settings?.favicon_url ? { icon: settings.favicon_url } : undefined,
    openGraph: {
      title: seo?.meta_title || settings?.site_name || 'Firma Rehberi',
      description: seo?.meta_description || settings?.site_description || '',
      images: settings?.og_image ? [settings.og_image] : [],
    },
    verification: {
      google: settings?.google_verification || undefined,
      yandex: settings?.yandex_verification || undefined,
    },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  )
}
