import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import { Search, Star, MapPin, ArrowRight, Crown, Building2, Phone, MessageSquare, HelpCircle, ChevronDown } from 'lucide-react'
import CategoryIcon from '@/components/public/CategoryIcon'
import Sidebar from '@/components/public/Sidebar'
import { getPageSeo } from '@/lib/settings'
import type { Metadata } from 'next'
import { formatDate } from '@/lib/constants'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('home')
  return { title: seo?.meta_title || 'Firma Rehberi', description: seo?.meta_description }
}

export default async function HomePage() {
  const supabase = createAdminClient()

  const [
    { data: categories },
    { data: premiumBusinesses },
    { data: settings },
    { data: cities },
    { data: sliders },
    { data: blogPosts },
    { data: latestBusinesses },
    { data: banners },
    { data: topReviewed },
    { data: recentReviews },
    { data: faqs },
  ] = await Promise.all([
    supabase.from('categories').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('businesses').select('*, category:categories(name, slug), city:cities(name)')
      .eq('is_approved', true).eq('is_active', true).eq('is_premium', true)
      .order('premium_order', { ascending: true }).limit(6),
    supabase.from('site_settings').select('*').single(),
    supabase.from('cities').select('*').order('sort_order').limit(6),
    supabase.from('sliders').select('*').eq('is_active', true).order('sort_order').limit(5),
    supabase.from('blog_posts').select('*').eq('is_published', true).order('created_at', { ascending: false }).limit(3),
    supabase.from('businesses').select('*, category:categories(name, slug), city:cities(name)')
      .eq('is_approved', true).eq('is_active', true).eq('is_premium', false)
      .order('created_at', { ascending: false }).limit(6),
    supabase.from('banners').select('*').eq('is_active', true).order('sort_order').limit(3),
    supabase.from('businesses').select('*, category:categories(name), city:cities(name)')
      .eq('is_approved', true).eq('is_active', true)
      .order('review_count', { ascending: false }).limit(5),
    supabase.from('reviews').select('*, profile:profiles!reviews_user_id_fkey(full_name), business:businesses(name, slug)')
      .eq('is_approved', true).order('created_at', { ascending: false }).limit(6),
    supabase.from('faqs').select('*').order('sort_order').limit(6),
  ])

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white">
        {sliders && sliders.length > 0 && sliders[0].image_url && (
          <div className="absolute inset-0"><img src={sliders[0].image_url} alt="" className="w-full h-full object-cover opacity-20" /></div>
        )}
        <div className="relative max-w-5xl mx-auto px-4 py-16 md:py-24 text-center">
          {settings?.logo_url && <img src={settings.logo_url} alt="" className="h-16 mx-auto mb-6" />}
          <h1 className="text-3xl md:text-5xl font-bold mb-4">{settings?.site_name || 'Firma Rehberi'}</h1>
          <p className="text-blue-100 text-lg md:text-xl mb-8 max-w-2xl mx-auto">{settings?.site_description}</p>
          <form action="/ara" method="GET" className="max-w-2xl mx-auto">
            <div className="flex bg-white rounded-xl overflow-hidden shadow-2xl">
              <input name="q" placeholder="Firma, hizmet veya kategori ara..." className="flex-1 px-6 py-4 text-gray-800 text-lg outline-none" />
              <button type="submit" className="bg-yellow-500 hover:bg-yellow-600 px-6 md:px-8 flex items-center gap-2 text-gray-900 font-semibold"><Search size={20} /> <span className="hidden sm:inline">Ara</span></button>
            </div>
          </form>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            {cities?.map(city => (
              <Link key={city.id} href={`/il/${city.slug}`} className="bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-full text-sm backdrop-blur-sm transition">{city.name}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bannerlar */}
      {banners && banners.length > 0 && (
        <section className="py-6 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {banners.map((b: any) => (
                <div key={b.id} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow border group">
                  {b.image_url ? <img src={b.image_url} alt={b.title || ''} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-40 bg-gradient-to-br from-blue-100 to-blue-50" />}
                  <div className="p-4">
                    {b.title && <h3 className="font-bold text-gray-900">{b.title}</h3>}
                    {b.description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{b.description}</p>}
                    {b.link && <a href={b.link} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 bg-blue-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-blue-700">{b.button_text || 'Detay'}</a>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Ana İçerik + Sidebar */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sol - Ana içerik */}
          <div className="flex-1 space-y-12">

            {/* Kategoriler */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Kategoriler</h2>
                <Link href="/kategoriler" className="text-blue-600 text-sm flex items-center gap-1 hover:underline">Tümü <ArrowRight size={14} /></Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {categories?.map(cat => (
                  <Link key={cat.id} href={`/kategori/${cat.slug}`} className="bg-white hover:bg-blue-50 border hover:border-blue-200 rounded-xl p-4 text-center transition-all group">
                    <div className="w-12 h-12 bg-blue-100 group-hover:bg-blue-200 rounded-full flex items-center justify-center mx-auto mb-2">
                      {cat.image_url ? <img src={cat.image_url} alt="" className="w-6 h-6 object-contain" /> : <CategoryIcon name={cat.icon} size={22} className="text-blue-600" />}
                    </div>
                    <p className="text-sm font-medium text-gray-800 group-hover:text-blue-600">{cat.name}</p>
                  </Link>
                ))}
              </div>
            </section>

            {/* Premium Firmalar */}
            {premiumBusinesses && premiumBusinesses.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <Crown className="text-yellow-500" size={24} />
                  <h2 className="text-2xl font-bold text-gray-900">{settings?.homepage_premium_title || 'Öne Çıkan Firmalar'}</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {premiumBusinesses.map((biz: any) => (
                    <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all overflow-hidden border border-yellow-100 group">
                      {biz.cover_url ? <img src={biz.cover_url} alt={biz.name} className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300" /> : (
                        <div className="w-full h-44 bg-gradient-to-br from-yellow-50 to-orange-50 flex items-center justify-center">{biz.logo_url ? <img src={biz.logo_url} alt="" className="h-16 object-contain" /> : <Building2 size={40} className="text-yellow-300" />}</div>
                      )}
                      <div className="p-4">
                        <div className="flex items-center gap-2"><h3 className="font-bold text-gray-900">{biz.name}</h3><Crown size={14} className="text-yellow-500" /></div>
                        <p className="text-sm text-blue-600">{(biz.category as any)?.name}</p>
                        {biz.short_description && <p className="text-sm text-gray-600 mt-1 line-clamp-2">{biz.short_description}</p>}
                        <div className="flex items-center justify-between mt-3 pt-2 border-t text-sm">
                          <div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-bold">{biz.avg_rating}</span><span className="text-gray-400 text-xs">({biz.review_count})</span></div>
                          {(biz.city as any)?.name && <span className="text-xs text-gray-400"><MapPin size={12} className="inline" /> {(biz.city as any).name}</span>}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Yeni Firmalar */}
            {latestBusinesses && latestBusinesses.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Yeni Eklenen Firmalar</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {latestBusinesses.map((biz: any) => (
                    <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl border hover:shadow-md transition-shadow p-4 group">
                      <div className="flex items-center gap-3 mb-2">
                        {biz.logo_url ? <img src={biz.logo_url} alt="" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center"><Building2 size={18} className="text-gray-400" /></div>}
                        <div className="flex-1 min-w-0"><h3 className="font-semibold text-gray-900 group-hover:text-blue-600 truncate">{biz.name}</h3><p className="text-xs text-gray-500">{(biz.category as any)?.name}</p></div>
                      </div>
                      <div className="flex items-center justify-between text-sm"><div className="flex items-center gap-1"><Star size={12} className="text-yellow-500 fill-yellow-500" /><span className="font-medium text-xs">{biz.avg_rating}</span></div>{(biz.city as any)?.name && <span className="text-gray-400 text-xs"><MapPin size={10} className="inline" /> {(biz.city as any).name}</span>}</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* En Çok Yorum Alan Firmalar */}
            {topReviewed && topReviewed.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><MessageSquare size={22} className="text-blue-500" /> En Çok Yorum Alan Firmalar</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topReviewed.map((biz: any, i: number) => (
                    <Link key={biz.id} href={`/firma/${biz.slug}`} className="bg-white rounded-xl border hover:shadow-md transition p-4 flex items-center gap-4 group">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold flex-shrink-0">{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 truncate">{biz.name}</h3>
                        <p className="text-xs text-gray-500">{(biz.category as any)?.name} • {(biz.city as any)?.name}</p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center gap-1"><Star size={14} className="text-yellow-500 fill-yellow-500" /><span className="font-bold text-sm">{biz.avg_rating}</span></div>
                        <p className="text-xs text-gray-400">{biz.review_count} yorum</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Müşteri Görüşleri */}
            {recentReviews && recentReviews.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><Star size={22} className="text-yellow-500" /> Müşteri Görüşleri</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentReviews.map((r: any) => (
                    <div key={r.id} className="bg-white rounded-xl border p-5">
                      <div className="flex items-center gap-1 mb-2">
                        {Array.from({ length: 5 }, (_, i) => <Star key={i} size={14} className={i < r.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-200'} />)}
                      </div>
                      {r.comment && <p className="text-sm text-gray-700 line-clamp-3 mb-3">{r.comment}</p>}
                      <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t">
                        <span className="font-medium text-gray-600">{r.profile?.full_name || 'Anonim'}</span>
                        <Link href={`/firma/${r.business?.slug}`} className="text-blue-600 hover:underline">{r.business?.name}</Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* SSS */}
            {faqs && faqs.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2"><HelpCircle size={22} className="text-green-500" /> Sıkça Sorulan Sorular</h2>
                <div className="space-y-3">
                  {faqs.map((faq: any) => (
                    <details key={faq.id} className="bg-white rounded-xl border group">
                      <summary className="flex items-center justify-between px-5 py-4 cursor-pointer font-medium text-gray-900 hover:text-blue-600">
                        {faq.question}
                        <ChevronDown size={18} className="text-gray-400 group-open:rotate-180 transition-transform" />
                      </summary>
                      <div className="px-5 pb-4 text-sm text-gray-600" dangerouslySetInnerHTML={{ __html: faq.answer || '' }} />
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Blog */}
            {blogPosts && blogPosts.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Blog</h2>
                  <Link href="/blog" className="text-blue-600 text-sm flex items-center gap-1 hover:underline">Tümü <ArrowRight size={14} /></Link>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {blogPosts.map((post: any) => (
                    <Link key={post.id} href={`/blog/${post.slug}`} className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition border group">
                      {post.image_url ? <img src={post.image_url} alt={post.title} className="w-full h-40 object-cover" /> : <div className="w-full h-40 bg-gradient-to-br from-purple-100 to-indigo-50 flex items-center justify-center"><span className="text-3xl">📝</span></div>}
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 line-clamp-2">{post.title}</h3>
                        {post.excerpt && <p className="text-sm text-gray-500 mt-1 line-clamp-2">{post.excerpt}</p>}
                        <p className="text-xs text-gray-400 mt-2">{formatDate(post.created_at)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sağ Sidebar */}
          <div className="lg:w-72 flex-shrink-0">

            <Sidebar />
          </div>
        </div>
      </div>

      {/* CTA */}
      <section className="py-12 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-4">Firmanızı Hemen Ekleyin!</h2>
          <p className="text-blue-100 mb-6">Binlerce potansiyel müşteriye ulaşın.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/firma-kayit" className="bg-yellow-500 text-gray-900 px-8 py-3 rounded-xl font-bold hover:bg-yellow-400 inline-flex items-center justify-center gap-2"><Building2 size={20} /> Firma Kayıt</Link>
            {settings?.phone && <a href={`tel:${settings.phone}`} className="bg-white/10 px-8 py-3 rounded-xl font-medium hover:bg-white/20 inline-flex items-center justify-center gap-2"><Phone size={20} /> {settings.phone}</a>}
          </div>
        </div>
      </section>
    </div>
  )
}
