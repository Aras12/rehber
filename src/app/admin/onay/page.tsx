'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, XCircle, Eye, Clock, Building2 } from 'lucide-react'
import { formatDateTime } from '@/lib/constants'

export default function FirmaOnayPage() {
  const [businesses, setBusinesses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchPending = async () => {
    const { data } = await supabase
      .from('businesses')
      .select('*, category:categories(name), city:cities(name), district:districts(name), profile:profiles!businesses_user_id_fkey(email, full_name)')
      .eq('is_approved', false)
      .order('created_at', { ascending: false })
    setBusinesses(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchPending() }, [])

  const handleApprove = async (id: number) => {
    await supabase.from('businesses').update({ is_approved: true }).eq('id', id)
    // Also approve the user profile
    const biz = businesses.find(b => b.id === id)
    if (biz) {
      await supabase.from('profiles').update({ is_approved: true }).eq('id', biz.user_id)
    }
    fetchPending()
  }

  const handleReject = async (id: number) => {
    if (!confirm('Bu firmayı silmek istediğinize emin misiniz?')) return
    await supabase.from('businesses').delete().eq('id', id)
    fetchPending()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p className="text-gray-500">Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Clock className="text-orange-500" /> Firma Onayları
        </h1>
        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
          {businesses.length} Bekleyen
        </span>
      </div>

      {businesses.length === 0 ? (
        <div className="bg-white rounded-xl p-12 text-center shadow-sm">
          <CheckCircle className="mx-auto text-green-400 mb-3" size={48} />
          <p className="text-gray-500">Onay bekleyen firma yok.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {businesses.map((biz) => (
            <div key={biz.id} className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Building2 className="text-blue-500" size={20} />
                    <h3 className="text-lg font-semibold text-gray-900">{biz.name}</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                    <p><span className="font-medium">Kategori:</span> {biz.category?.name || '-'}</p>
                    <p><span className="font-medium">Şehir:</span> {biz.city?.name || '-'} {biz.district?.name ? `/ ${biz.district.name}` : ''}</p>
                    <p><span className="font-medium">Email:</span> {biz.email || biz.profile?.email}</p>
                    <p><span className="font-medium">Telefon:</span> {biz.phone || '-'}</p>
                    <p><span className="font-medium">Başvuru:</span> {formatDateTime(biz.created_at)}</p>
                    <p><span className="font-medium">Başvuran:</span> {biz.profile?.full_name || biz.profile?.email}</p>
                  </div>
                  {biz.short_description && (
                    <p className="text-sm text-gray-500 mt-2">{biz.short_description}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApprove(biz.id)}
                    className="flex items-center gap-1.5 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm font-medium"
                  >
                    <CheckCircle size={16} /> Onayla
                  </button>
                  <button
                    onClick={() => handleReject(biz.id)}
                    className="flex items-center gap-1.5 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm font-medium"
                  >
                    <XCircle size={16} /> Reddet
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
