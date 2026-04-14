import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import CategoryIcon from '@/components/public/CategoryIcon'
import { getPageSeo } from '@/lib/settings'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('categories')
  return { title: seo?.meta_title || 'Kategoriler | Firma Rehberi', description: seo?.meta_description }
}

export default async function KategorilerPage() {
  const supabase = createAdminClient()
  const { data: categories } = await supabase.from('categories').select('*').eq('is_active', true).order('sort_order')
  const { data: counts } = await supabase.from('businesses').select('category_id').eq('is_approved', true).eq('is_active', true)
  const countMap: Record<number, number> = {}
  counts?.forEach((c: any) => { countMap[c.category_id] = (countMap[c.category_id] || 0) + 1 })

  return (
    <div>
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-bold">Tüm Kategoriler</h1>
          <p className="text-blue-200 mt-2">İhtiyacınız olan hizmeti bulun</p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories?.map(cat => (
            <Link key={cat.id} href={`/kategori/${cat.slug}`} className="bg-white border rounded-xl p-5 hover:shadow-md transition-shadow group">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 bg-blue-50 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition">
                  {cat.image_url ? <img src={cat.image_url} alt="" className="w-8 h-8 object-contain" /> : <CategoryIcon name={cat.icon} size={26} className="text-blue-600" />}
                </div>
                <div>
                  <h2 className="font-semibold text-gray-900 group-hover:text-blue-600">{cat.name}</h2>
                  <p className="text-sm text-gray-400">{countMap[cat.id] || 0} firma</p>
                </div>
              </div>
              {cat.description && <p className="text-sm text-gray-500 mt-3 line-clamp-2">{cat.description}</p>}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
