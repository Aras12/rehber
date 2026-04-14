import { createAdminClient } from '@/lib/supabase/admin'
import { notFound } from 'next/navigation'
import { Star, MapPin, Phone, Mail, Globe, Clock, Crown, ExternalLink, Eye } from 'lucide-react'
import type { Metadata } from 'next'
import { DAYS_TR, formatDate } from '@/lib/constants'
import ReviewSection from '@/components/public/ReviewSection'
import MessageForm from '@/components/public/MessageForm'
import FavoriteButton from '@/components/public/FavoriteButton'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const supabase = createAdminClient()
  const { data: biz } = await supabase.from('businesses').select('name, meta_title, meta_description, short_description').eq('slug', params.slug).single()
  if (!biz) return { title: 'Bulunamadi' }
  return { title: biz.meta_title || `${biz.name} | Firma Rehberi`, description: biz.meta_description || biz.short_description || '' }
}

export default async function BusinessDetailPage({ params }: { params: { slug: string } }) {
  const supabase = createAdminClient()
  const { data: business } = await supabase.from('businesses')
    .select('*, category:categories(name, slug), city:cities(name), district:districts(name), subcategory:subcategories(name)')
    .eq('slug', params.slug).single()
  if (!business) notFound()

  await supabase.rpc('increment_view_count', { biz_id: business.id })

  const [{ data: gallery }, { data: hours }, { data: reviews }] = await Promise.all([
    supabase.from('business_gallery').select('*').eq('business_id', business.id).order('sort_order'),
    supabase.from('business_hours').select('*').eq('business_id', business.id).order('day_of_week'),
    supabase.from('reviews')
      .select('*, profile:profiles!reviews_user_id_fkey(full_name), replies:review_replies(*, profile:profiles!review_replies_user_id_fkey(full_name))')
      .eq('business_id', business.id).eq('is_approved', true).order('created_at', { ascending: false }),
  ])

  const cat = business.category as any
  const cty = business.city as any
  const dist = business.district as any

  const renderStars = (rating: number) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={18} className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'} />
  ))

  return (
    <div>
      {/* Hero Banner */}
      <div className="relative">
        {business.cover_url ? (
          <div className="h-56 md:h-72 w-full relative">
            <img src={business.cover_url} alt={business.name} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          </div>
        ) : (
          <div className="h-56 md:h-72 w-full bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800" />
        )}

        {/* Firma bilgi overlay */}
        <div className="absolute bottom-0 left-0 right-0">
          <div className="max-w-7xl mx-auto px-4 pb-6">
            <nav className="text-sm text-white/70 mb-3">
              <Link href="/" className="hover:text-white">Ana Sayfa</Link>
              {cat && <> / <Link href={`/kategori/${cat.slug}`} className="hover:text-white">{cat.name}</Link></>}
              <span className="text-white"> / {business.name}</span>
            </nav>
            <div className="flex items-end gap-4">
              {business.logo_url && (
                <div className="w-20 h-20 md:w-24 md:h-24 bg-white rounded-xl shadow-lg p-1 flex-shrink-0">
                  <img src={business.logo_url} alt="" className="w-full h-full object-contain rounded-lg" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-lg">{business.name}</h1>
                  {business.is_premium && <Crown size={22} className="text-yellow-400 drop-shadow" />}
                </div>
                <p className="text-white/80 text-sm mt-1">
                  {cat?.name}
                  {cty?.name && ` • ${cty.name}`}
                  {dist?.name && ` / ${dist.name}`}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex">{renderStars(Math.round(business.avg_rating))}</div>
                  <span className="text-white font-bold">{business.avg_rating}</span>
                  <span className="text-white/60">({business.review_count} yorum)</span>
                  <span className="text-white/40 text-xs ml-2 flex items-center gap-1"><Eye size={12} /> {business.view_count}</span>
                </div>
              </div>
              <FavoriteButton businessId={business.id} />
            </div>
          </div>
        </div>
      </div>

      {/* İçerik */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sol - Ana içerik */}
          <div className="lg:col-span-2 space-y-6">
            {/* Kısa açıklama */}
            {business.short_description && (
              <div className="bg-white rounded-xl border p-6">
                <p className="text-gray-700 text-lg leading-relaxed">{business.short_description}</p>
              </div>
            )}

            {/* Hakkında */}
            {business.description && (
              <div className="bg-white rounded-xl border p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3">Hakkında</h2>
                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: business.description }} />
              </div>
            )}

            {/* Galeri */}
            {gallery && gallery.length > 0 && (
              <div className="bg-white rounded-xl border p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3">Galeri</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {gallery.map((img: any) => (
                    <img key={img.id} src={img.image_url} alt={img.caption || ''} className="rounded-lg w-full h-40 object-cover hover:opacity-90 transition cursor-pointer" />
                  ))}
                </div>
              </div>
            )}

            {/* Yorumlar */}
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Yorumlar ({reviews?.length || 0})</h2>
              <ReviewSection businessId={business.id} reviews={reviews || []} />
            </div>
          </div>

          {/* Sağ - Sidebar */}
          <div className="space-y-4">
            {/* İletişim */}
            <div className="bg-white rounded-xl border p-5">
              <h3 className="font-bold text-gray-900 mb-4">İletişim</h3>
              <div className="space-y-3">
                {business.phone && (
                  <a href={`tel:${business.phone}`} className="flex items-center gap-3 text-sm text-gray-700 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition">
                    <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0"><Phone size={16} className="text-blue-600" /></div>
                    <span className="font-medium">{business.phone}</span>
                  </a>
                )}
                {business.phone2 && (
                  <a href={`tel:${business.phone2}`} className="flex items-center gap-3 text-sm text-gray-700 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition">
                    <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0"><Phone size={16} className="text-blue-600" /></div>
                    <span>{business.phone2}</span>
                  </a>
                )}
                {business.email && (
                  <a href={`mailto:${business.email}`} className="flex items-center gap-3 text-sm text-gray-700 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition">
                    <div className="w-9 h-9 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0"><Mail size={16} className="text-green-600" /></div>
                    <span>{business.email}</span>
                  </a>
                )}
                {business.website && (
                  <a href={business.website} target="_blank" rel="noopener" className="flex items-center gap-3 text-sm text-gray-700 hover:text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition">
                    <div className="w-9 h-9 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0"><Globe size={16} className="text-purple-600" /></div>
                    <span className="flex items-center gap-1">Web Sitesi <ExternalLink size={12} /></span>
                  </a>
                )}
                {business.address && (
                  <div className="flex items-start gap-3 text-sm text-gray-700 p-2">
                    <div className="w-9 h-9 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"><MapPin size={16} className="text-red-600" /></div>
                    <span>{business.address}</span>
                  </div>
                )}
              </div>
              {business.whatsapp && (
                <a href={`https://wa.me/${business.whatsapp.replace(/\D/g, '')}`} target="_blank" className="block w-full text-center bg-green-500 text-white py-3 rounded-xl text-sm font-bold hover:bg-green-600 mt-4 transition shadow-sm">
                  WhatsApp ile İletişim
                </a>
              )}
            </div>

            {/* Çalışma Saatleri */}
            {hours && hours.length > 0 && (
              <div className="bg-white rounded-xl border p-5">
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Clock size={16} className="text-blue-500" /> Çalışma Saatleri</h3>
                <div className="space-y-2 text-sm">
                  {hours.map((h: any) => (
                    <div key={h.id} className="flex justify-between py-1 border-b border-gray-50 last:border-0">
                      <span className="text-gray-600">{DAYS_TR[h.day_of_week]}</span>
                      <span className={h.is_closed ? 'text-red-500 font-medium' : 'text-gray-900 font-medium'}>
                        {h.is_closed ? 'Kapalı' : `${h.open_time?.slice(0, 5)} - ${h.close_time?.slice(0, 5)}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Harita */}
            {business.map_embed && (
              <div className="bg-white rounded-xl border p-5">
                <h3 className="font-bold text-gray-900 mb-3">Konum</h3>
                <div className="rounded-lg overflow-hidden aspect-[4/3]" dangerouslySetInnerHTML={{ __html: business.map_embed.replace(/width="[^"]*"/, 'width="100%"').replace(/height="[^"]*"/, 'height="100%"') }} />
              </div>
            )}

            {/* Mesaj Gönder */}
            <div className="bg-white rounded-xl border p-5">
              <h3 className="font-bold text-gray-900 mb-3">Mesaj Gönder</h3>
              <MessageForm businessId={business.id} />
            </div>

            {/* Firma Bilgileri */}
            <div className="bg-white rounded-xl border p-5 text-sm text-gray-500 space-y-2">
              <h3 className="font-bold text-gray-900 mb-2">Firma Bilgileri</h3>
              {business.founded_year && <p>Kuruluş Yılı: <span className="text-gray-700">{business.founded_year}</span></p>}
              {business.employee_count && <p>Çalışan Sayısı: <span className="text-gray-700">{business.employee_count}</span></p>}
              <p>Görüntülenme: <span className="text-gray-700">{business.view_count}</span></p>
              <p>Kayıt: <span className="text-gray-700">{formatDate(business.created_at)}</span></p>

              {/* Sosyal medya */}
              <div className="flex gap-2 pt-2">
                {business.facebook && <a href={business.facebook} target="_blank" className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 hover:bg-blue-200 text-xs font-bold">f</a>}
                {business.instagram && <a href={business.instagram} target="_blank" className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 hover:bg-pink-200 text-xs font-bold">ig</a>}
                {business.twitter && <a href={business.twitter} target="_blank" className="w-8 h-8 bg-sky-100 rounded-full flex items-center justify-center text-sky-600 hover:bg-sky-200 text-xs font-bold">X</a>}
                {business.youtube && <a href={business.youtube} target="_blank" className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center text-red-600 hover:bg-red-200 text-xs font-bold">yt</a>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
