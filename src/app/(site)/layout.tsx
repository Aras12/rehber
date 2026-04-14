import Header from '@/components/public/Header'
import Footer from '@/components/public/Footer'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('site_settings').select('logo_url, site_name, phone, whatsapp').single()

  return (
    <>
      <Header logoUrl={settings?.logo_url} siteName={settings?.site_name} />
      <main className="min-h-screen bg-gray-50">{children}</main>

      <Footer />
    </>
  )
}
