import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import { Star, MapPin, Crown, Search, Building2 } from 'lucide-react'

export default async function SearchPage({ searchParams }: { searchParams: { q?: string; kategori?: string; il?: string } }) {
  const supabase = createAdminClient()
  const q = searchParams.q || ''
  const kategori = searchParams.kategori || ''
  const il = searchParams.il || ''

  let query = supabase
    .from('businesses')
    .select('*, category:categories(name, slug), city:cities(name, slug), district:districts(name)')
    .eq('is_approved', true).eq('is_active', true)
    .order('is_premium', { ascending: false })
    .order('premium_order', { ascending: true })
    .order('avg_rating', { ascending: false })

  if (q) query = query.or(`name.ilike.%${q}%,short_description.ilike.%${q}%,description.ilike.%${q}%`)
  if (kategori) query = query.eq('category_id', parseInt(kategori))
  if (il) query = query.eq('city_id', parseInt(il))

  const { data: businesses } = await query.limit(50)
  const { data: categories } = await supabase.from('categories').select('id, name').eq('is_active', true).order('name')
  const { data: cities } = await supabase.from('cities').select('id, name').order('name')

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Firma Ara</h1>

      {/* Filters */}
      <form className="bg-white rounded-xl border p-4 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <input name="q" defaultValue={q} placeholder="Firma veya hizmet ara..." className="w-full border rounded-lg px-4 py-2.5 text-sm" />
          </div>
          <select name="kategori" defaultValue={kategori} className="border rounded-lg px-3 py-2.5 text-sm">
            <option value="">Tüm Kategoriler</option>
            {categories?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select name="il" defaultValue={il} className="border rounded-lg px-3 py-2.5 text-sm">
            <option value="">Tüm İller</option>
            {cities?.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <button type="submit" className="mt-3 bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-700">
          <Search size={16} /> Ara
        </button>
      </form>

      {/* Results */}
      {q && <p className="text-gray-500 mb-4">&quot;{q}&quot; için {businesses?.length || 0} sonuç bulundu</p>}

      <div className="space-y-4">
        {businesses?.map((biz: any) => (
          <Link key={biz.id} href={`/firma/${biz.slug}`} className={`block bg-white rounded-xl border hover:shadow-md transition-shadow p-5 ${biz.is_premium ? 'border-yellow-200 bg-yellow-50/30' : ''}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">{biz.name}</h2>
                  {biz.is_premium && <Crown size={16} className="text-yellow-500" />}
                </div>
                <p className="text-sm text-gray-500">{(biz.category as any)?.name}</p>
                {biz.short_description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{biz.short_description}</p>}
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                  {(biz.city as any)?.name && <span className="flex items-center gap-1"><MapPin size={14} /> {(biz.city as any).name}</span>}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1">
                  <Star size={18} className="text-yellow-500 fill-yellow-500" />
                  <span className="text-lg font-bold">{biz.avg_rating}</span>
                </div>
                <p className="text-xs text-gray-400">{biz.review_count} yorum</p>
              </div>
            </div>
          </Link>
        ))}
        {(!businesses || businesses.length === 0) && (
          <div className="text-center py-12 text-gray-400">
            <Building2 size={48} className="mx-auto mb-3 opacity-50" />
            <p>Sonuç bulunamadı.</p>
          </div>
        )}
      </div>
    </div>
  )
}
