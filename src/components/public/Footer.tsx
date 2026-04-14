import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'

export default async function Footer() {
  const supabase = createAdminClient()
  const { data: settings } = await supabase.from('site_settings').select('*').single()
  const { data: categories } = await supabase.from('categories').select('name, slug').eq('is_active', true).order('sort_order').limit(8)

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white text-lg font-bold mb-3">Firma<span className="text-yellow-400">Rehberi</span></h3>
            <p className="text-sm">{settings?.site_description || 'Türkiye\'nin en kapsamlı firma rehberi'}</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Kategoriler</h4>
            <ul className="space-y-2 text-sm">
              {categories?.map(c => (
                <li key={c.slug}><Link href={`/kategori/${c.slug}`} className="hover:text-white">{c.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Bağlantılar</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/kategoriler" className="hover:text-white">Tüm Kategoriler</Link></li>
              <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
              <li><Link href="/firma-kayit" className="hover:text-white">Firma Ekle</Link></li>
              <li><Link href="/giris" className="hover:text-white">Giriş Yap</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">İletişim</h4>
            <ul className="space-y-2 text-sm">
              {settings?.phone && <li>{settings.phone}</li>}
              {settings?.email && <li>{settings.email}</li>}
              {settings?.address && <li>{settings.address}</li>}
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-500">
          {settings?.footer_text || `© ${new Date().getFullYear()} Firma Rehberi. Tüm hakları saklıdır.`}
        </div>
      </div>
    </footer>
  )
}
