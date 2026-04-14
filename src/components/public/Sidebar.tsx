import Link from 'next/link'
import { createAdminClient } from '@/lib/supabase/admin'
import CategoryIcon from '@/components/public/CategoryIcon'
import { Star, MapPin, Crown } from 'lucide-react'

export default async function Sidebar() {
  const supabase = createAdminClient()
  const [{ data: categories }, { data: topFirms }] = await Promise.all([
    supabase.from('categories').select('id, name, slug, icon, image_url').eq('is_active', true).order('sort_order'),
    supabase.from('businesses').select('id, name, slug, avg_rating, review_count, logo_url, city:cities(name)')
      .eq('is_approved', true).eq('is_active', true)
      .order('avg_rating', { ascending: false }).limit(5),
  ])

  return (
    <aside className="space-y-6">
      {/* Kategori Menü */}
      <div className="bg-white rounded-xl border p-5">
        <h3 className="font-bold text-gray-900 mb-3">Kategoriler</h3>
        <nav className="space-y-1">
          {categories?.map(cat => (
            <Link key={cat.id} href={`/kategori/${cat.slug}`} className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition">
              {cat.image_url ? <img src={cat.image_url} alt="" className="w-5 h-5 object-contain" /> : <CategoryIcon name={cat.icon} size={16} />}
              {cat.name}
            </Link>
          ))}
        </nav>
      </div>

      {/* Önerilen Firmalar */}
      {topFirms && topFirms.length > 0 && (
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-1"><Crown size={16} className="text-yellow-500" /> En İyi Firmalar</h3>
          <div className="space-y-3">
            {topFirms.map((f: any) => (
              <Link key={f.id} href={`/firma/${f.slug}`} className="flex items-center gap-3 group">
                {f.logo_url ? <img src={f.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 bg-gray-100 rounded-lg" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate group-hover:text-blue-600">{f.name}</p>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Star size={10} className="text-yellow-500 fill-yellow-500" /> {f.avg_rating} ({f.review_count})
                    {(f.city as any)?.name && <span className="ml-1"><MapPin size={10} className="inline" /> {(f.city as any).name}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </aside>
  )
}
