import Header from '@/components/public/Header'
import CustomerSidebar from '@/components/public/CustomerSidebar'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('site_settings').select('logo_url, site_name').single()

  return (
    <>
      <Header logoUrl={settings?.logo_url} siteName={settings?.site_name} />
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <CustomerSidebar />
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </>
  )
}
