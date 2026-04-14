import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Star, MapPin, Crown, Building2 } from 'lucide-react'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const supabase = createAdminClient()
  const { data: city } = await supabase.from('cities').select('*').eq('slug', params.slug).single()
  if (!city) return { title: 'Bulunamadı' }
  return {
    title: city.meta_title || `${city.name} Firma Rehberi`,
    description: city.meta_description || `${city.name} ilindeki tüm firmalar.`,
  }
}

export default async function CityPage({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()
  const { data: city } = await supabase.from('cities').select('*').eq('slug', params.slug).single()
  if (!city) notFound()

  const { data: businesses } = await supabase
    .from('businesses')
    .select('*, category:categories(name, slug), district:districts(name)')
    .eq('city_id', city.id).eq('is_approved', true).eq('is_active', true)
    .order('is_premium', { ascending: false })
    .order('premium_order', { ascending: true })
    .order('avg_rating', { ascending: false })

  const { data: categories } = await supabase.from('categories').select('name, slug').eq('is_active', true).order('sort_order')

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">{city.name} Firma Rehberi</h1>
      <p className="text-gray-600 mb-6">{city.name} ilinde {businesses?.length || 0} firma bulundu.</p>

      <div className="flex flex-wrap gap-2 mb-8">
        {categories?.map(cat => (
          <Link key={cat.slug} href={`/kategori/${cat.slug}/${params.slug}`} className="bg-gray-100 hover:bg-blue-100 px-3 py-1.5 rounded-full text-sm text-gray-700 hover:text-blue-700">
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="space-y-4">
        {businesses?.map((biz: any) => (
          <Link key={biz.id} href={`/firma/${biz.slug}`} className={`block bg-white rounded-xl border hover:shadow-md transition-shadow p-5 ${biz.is_premium ? 'border-yellow-200 bg-yellow-50/30' : ''}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-gray-900">{biz.name}</h2>
                  {biz.is_premium && <Crown size={16} className="text-yellow-500" />}
                </div>
                <p className="text-sm text-gray-500">{(biz.category as any)?.name} {(biz.district as any)?.name ? `• ${(biz.district as any).name}` : ''}</p>
                {biz.short_description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{biz.short_description}</p>}
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1"><Star size={18} className="text-yellow-500 fill-yellow-500" /><span className="text-lg font-bold">{biz.avg_rating}</span></div>
                <p className="text-xs text-gray-400">{biz.review_count} yorum</p>
              </div>
            </div>
          </Link>
        ))}
        {(!businesses || businesses.length === 0) && (
          <div className="text-center py-12 text-gray-400"><Building2 size={48} className="mx-auto mb-3 opacity-50" /><p>Henüz firma bulunmuyor.</p></div>
        )}
      </div>

      {city.description && <div className="mt-12 prose max-w-none" dangerouslySetInnerHTML={{ __html: city.description }} />}
    </div>
  )
}
