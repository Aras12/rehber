import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Star, MapPin, Crown, Building2, Phone } from 'lucide-react'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string; city: string } }): Promise<Metadata> {
  const supabase = createAdminClient()
  const { data: cat } = await supabase.from('categories').select('id, name').eq('slug', params.slug).single()
  const { data: city } = await supabase.from('cities').select('id, name').eq('slug', params.city).single()
  if (!cat || !city) return { title: 'Bulunamadi' }
  return { title: `${city.name} ${cat.name} Firmalari | Firma Rehberi`, description: `${city.name} ilindeki ${cat.name} firmalari.` }
}

export default async function CategoryCityPage({ params }: { params: { slug: string; city: string } }) {
  const supabase = createAdminClient()
  const { data: category } = await supabase.from('categories').select('*').eq('slug', params.slug).single()
  const { data: city } = await supabase.from('cities').select('*').eq('slug', params.city).single()
  if (!category || !city) notFound()

  const { data: businesses } = await supabase.from('businesses')
    .select('*, district:districts(name)')
    .eq('category_id', category.id).eq('city_id', city.id)
    .eq('is_approved', true).eq('is_active', true)
    .order('is_premium', { ascending: false }).order('premium_order', { ascending: true }).order('avg_rating', { ascending: false })

  const premium = businesses?.filter((b: any) => b.is_premium) || []
  const regular = businesses?.filter((b: any) => !b.is_premium) || []

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="text-sm text-blue-200 mb-2"><Link href="/" className="hover:text-white">Ana Sayfa</Link> / <Link href={`/kategori/${category.slug}`} className="hover:text-white">{category.name}</Link> / <span className="text-white">{city.name}</span></nav>
          <h1 className="text-3xl md:text-4xl font-bold">{city.name} {category.name} Firmaları</h1>
          <p className="text-blue-200 text-sm mt-2">{businesses?.length || 0} firma listelendi</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {premium.length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4"><Crown className="text-yellow-500" size={20} /> Öne Çıkan</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {premium.map((biz: any) => (
                <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden border-2 border-yellow-100 group">
                  {biz.cover_url ? <img src={biz.cover_url} alt={biz.name} className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-44 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">{biz.logo_url ? <img src={biz.logo_url} alt="" className="h-16 object-contain" /> : <Building2 size={40} className="text-yellow-300" />}</div>}
                  <div className="p-4"><div className="flex items-center gap-2"><h3 className="font-bold text-gray-900">{biz.name}</h3><Crown size={14} className="text-yellow-500" /></div>{biz.short_description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{biz.short_description}</p>}<div className="flex items-center justify-between mt-3 pt-2 border-t text-sm"><div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-bold">{biz.avg_rating}</span></div>{(biz.district as any)?.name && <span className="text-xs text-gray-400"><MapPin size={12} className="inline" /> {(biz.district as any).name}</span>}</div></div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {regular.length > 0 && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Tüm Firmalar</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {regular.map((biz: any) => (
                <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl border hover:shadow-md transition-shadow p-5 group">
                  <div className="flex items-center gap-3 mb-3">{biz.logo_url ? <img src={biz.logo_url} alt="" className="w-12 h-12 rounded-lg object-cover" /> : <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"><Building2 size={20} className="text-gray-400" /></div>}<div className="flex-1 min-w-0"><h3 className="font-semibold text-gray-900 group-hover:text-blue-600 truncate">{biz.name}</h3><p className="text-xs text-gray-500"><MapPin size={10} className="inline" /> {(biz.district as any)?.name || city.name}</p></div></div>
                  {biz.short_description && <p className="text-sm text-gray-600 line-clamp-2">{biz.short_description}</p>}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t text-sm"><div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-medium">{biz.avg_rating}</span></div>{biz.phone && <span className="text-xs text-gray-400"><Phone size={12} className="inline" /> {biz.phone}</span>}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
        {(!businesses || businesses.length === 0) && (
          <div className="text-center py-16 text-gray-400"><Building2 size={48} className="mx-auto mb-3 opacity-50" /><p className="text-lg">{city.name} ilinde {category.name} firması bulunmuyor.</p><Link href="/firma-kayit" className="text-blue-600 text-sm mt-2 inline-block hover:underline">Firmanızı ekleyin</Link></div>
        )}
      </div>
    </div>
  )
}
