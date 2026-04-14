import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Star, MapPin, Crown, Building2, Phone } from 'lucide-react'
import Sidebar from '@/components/public/Sidebar'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const supabase = createAdminClient()
  const { data: cat } = await supabase.from('categories').select('name, meta_title, meta_description').eq('slug', params.slug).single()
  if (!cat) return { title: 'Bulunamadi' }
  return { title: cat.meta_title || `${cat.name} Firmaları | Firma Rehberi`, description: cat.meta_description || `${cat.name} kategorisindeki firmalar.` }
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()
  const { data: category } = await supabase.from('categories').select('*').eq('slug', params.slug).single()
  if (!category) notFound()

  const { data: businesses } = await supabase.from('businesses')
    .select('*, city:cities(id, name, slug), district:districts(name)')
    .eq('category_id', category.id).eq('is_approved', true).eq('is_active', true)
    .order('is_premium', { ascending: false }).order('premium_order', { ascending: true }).order('avg_rating', { ascending: false })

  const cityMap = new Map<number, { name: string; slug: string; count: number }>()
  businesses?.forEach((biz: any) => {
    if (biz.city) {
      const existing = cityMap.get(biz.city.id)
      if (existing) existing.count++
      else cityMap.set(biz.city.id, { name: biz.city.name, slug: biz.city.slug, count: 1 })
    }
  })
  const availableCities = Array.from(cityMap.values()).sort((a, b) => b.count - a.count)
  const premium = businesses?.filter((b: any) => b.is_premium) || []
  const regular = businesses?.filter((b: any) => !b.is_premium) || []

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-blue-200 mb-2"><Link href="/" className="hover:text-white">Ana Sayfa</Link> / <span className="text-white">{category.name}</span></nav>
          <h1 className="text-3xl md:text-4xl font-bold">{category.name}</h1>
          {category.description && <p className="text-blue-100 mt-2 max-w-2xl">{category.description}</p>}
          <p className="text-blue-200 text-sm mt-3">{businesses?.length || 0} firma</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {availableCities.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {availableCities.map(city => (
                  <Link key={city.slug} href={`/kategori/${params.slug}/${city.slug}`} className="bg-white border hover:border-blue-300 hover:bg-blue-50 px-4 py-2 rounded-full text-sm text-gray-700 hover:text-blue-700 transition">{city.name} <span className="text-gray-400 text-xs">({city.count})</span></Link>
                ))}
              </div>
            )}
            {premium.length > 0 && (
              <div className="mb-10">
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4"><Crown className="text-yellow-500" size={20} /> Öne Çıkan</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {premium.map((biz: any) => (
                    <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition overflow-hidden border-2 border-yellow-100 group">
                      {biz.cover_url ? <img src={biz.cover_url} alt={biz.name} className="w-full h-40 object-cover" /> : <div className="w-full h-40 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">{biz.logo_url ? <img src={biz.logo_url} alt="" className="h-14 object-contain" /> : <Building2 size={36} className="text-yellow-300" />}</div>}
                      <div className="p-4"><div className="flex items-center gap-2"><h3 className="font-bold text-gray-900">{biz.name}</h3><Crown size={14} className="text-yellow-500" /></div>{biz.short_description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{biz.short_description}</p>}<div className="flex items-center justify-between mt-2 pt-2 border-t text-sm"><div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-bold">{biz.avg_rating}</span></div>{(biz.city as any)?.name && <span className="text-xs text-gray-400"><MapPin size={12} className="inline" /> {(biz.city as any).name}</span>}</div></div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {regular.length > 0 && (
              <div>
                <h2 className="text-lg font-bold text-gray-900 mb-4">Tüm {category.name} Firmaları</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {regular.map((biz: any) => (
                    <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl border hover:shadow-md transition p-4 group">
                      <div className="flex items-center gap-3 mb-2">{biz.logo_url ? <img src={biz.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"><Building2 size={18} className="text-gray-400" /></div>}<div className="flex-1 min-w-0"><h3 className="font-semibold text-gray-900 group-hover:text-blue-600 truncate">{biz.name}</h3><p className="text-xs text-gray-500"><MapPin size={10} className="inline" /> {(biz.city as any)?.name || '-'}{(biz.district as any)?.name ? ` / ${(biz.district as any).name}` : ''}</p></div></div>
                      {biz.short_description && <p className="text-sm text-gray-600 line-clamp-2">{biz.short_description}</p>}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t text-sm"><div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-medium">{biz.avg_rating}</span><span className="text-gray-400 text-xs">({biz.review_count})</span></div>{biz.phone && <span className="text-xs text-gray-400"><Phone size={12} className="inline" /> {biz.phone}</span>}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {(!businesses || businesses.length === 0) && <div className="text-center py-16 text-gray-400"><Building2 size={48} className="mx-auto mb-3 opacity-50" /><p>Bu kategoride firma bulunmuyor.</p></div>}
            {category.long_description && <div className="mt-12 prose max-w-none" dangerouslySetInnerHTML={{ __html: category.long_description }} />}
          </div>
          <div className="lg:w-72 flex-shrink-0">

            <Sidebar />
          </div>
        </div>
      </div>
    </div>
  )
}
