import { createAdminClient } from '@/lib/supabase/admin'
import { Building2, Users, Star, MessageSquare, Clock, CheckCircle, Crown, Eye } from 'lucide-react'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const supabase = createAdminClient()

  const [
    { count: totalBusinesses },
    { count: pendingApproval },
    { count: approvedBusinesses },
    { count: premiumBusinesses },
    { count: totalUsers },
    { count: businessUsers },
    { count: pendingUsers },
    { count: totalReviews },
    { count: pendingReviews },
    { count: totalMessages },
    { count: unreadMessages },
    { count: totalCategories },
    { count: totalCities },
  ] = await Promise.all([
    supabase.from('businesses').select('*', { count: 'exact', head: true }),
    supabase.from('businesses').select('*', { count: 'exact', head: true }).eq('is_approved', false),
    supabase.from('businesses').select('*', { count: 'exact', head: true }).eq('is_approved', true),
    supabase.from('businesses').select('*', { count: 'exact', head: true }).eq('is_premium', true),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'business'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_approved', false),
    supabase.from('reviews').select('*', { count: 'exact', head: true }),
    supabase.from('reviews').select('*', { count: 'exact', head: true }).eq('is_approved', false),
    supabase.from('messages').select('*', { count: 'exact', head: true }),
    supabase.from('messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('cities').select('*', { count: 'exact', head: true }),
  ])

  const stats = [
    { label: 'Toplam Firma', value: totalBusinesses || 0, icon: Building2, color: 'bg-blue-500', href: '/admin/firmalar' },
    { label: 'Onay Bekleyen', value: pendingApproval || 0, icon: Clock, color: 'bg-orange-500', href: '/admin/onay' },
    { label: 'Onaylı Firma', value: approvedBusinesses || 0, icon: CheckCircle, color: 'bg-green-500', href: '/admin/firmalar' },
    { label: 'Premium Firma', value: premiumBusinesses || 0, icon: Crown, color: 'bg-yellow-500', href: '/admin/firmalar' },
    { label: 'Müşteri', value: totalUsers || 0, icon: Users, color: 'bg-indigo-500', href: '/admin/kullanicilar' },
    { label: 'Firma Üye', value: businessUsers || 0, icon: Building2, color: 'bg-purple-500', href: '/admin/kullanicilar' },
    { label: 'Onay Bekleyen Üye', value: pendingUsers || 0, icon: Clock, color: 'bg-amber-500', href: '/admin/kullanicilar' },
    { label: 'Toplam Yorum', value: totalReviews || 0, icon: Star, color: 'bg-pink-500', href: '/admin/yorumlar' },
    { label: 'Onay Bekleyen Yorum', value: pendingReviews || 0, icon: Star, color: 'bg-red-500', href: '/admin/yorumlar' },
    { label: 'Toplam Mesaj', value: totalMessages || 0, icon: MessageSquare, color: 'bg-teal-500', href: '#' },
    { label: 'Okunmamış Mesaj', value: unreadMessages || 0, icon: MessageSquare, color: 'bg-cyan-500', href: '#' },
    { label: 'Kategori', value: totalCategories || 0, icon: Eye, color: 'bg-gray-500', href: '/admin/kategoriler' },
    { label: 'Şehir', value: totalCities || 0, icon: Eye, color: 'bg-gray-500', href: '/admin/sehirler' },
  ]

  // Son eklenen firmalar
  const { data: recentBusinesses } = await supabase
    .from('businesses')
    .select('id, name, slug, is_approved, is_premium, created_at, category:categories(name), city:cities(name)')
    .order('created_at', { ascending: false })
    .limit(5)

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
              <div className={`${stat.color} p-2 rounded-lg text-white`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500">{stat.label}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Son Firmalar */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Son Eklenen Firmalar</h2>
          <Link href="/admin/firmalar" className="text-blue-600 text-sm hover:underline">Tümünü Gör</Link>
        </div>
        {recentBusinesses && recentBusinesses.length > 0 ? (
          <div className="space-y-3">
            {recentBusinesses.map((biz: any) => (
              <div key={biz.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="font-medium text-gray-900">{biz.name}</p>
                  <p className="text-sm text-gray-500">
                    {(biz.category as any)?.name || '-'} • {(biz.city as any)?.name || '-'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {biz.is_premium && <span className="bg-yellow-100 text-yellow-700 text-xs px-2 py-1 rounded-full">Premium</span>}
                  <span className={`text-xs px-2 py-1 rounded-full ${biz.is_approved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {biz.is_approved ? 'Onaylı' : 'Beklemede'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">Henüz firma eklenmemiş.</p>
        )}
      </div>
    </div>
  )
}
