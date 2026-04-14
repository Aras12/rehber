'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Star, CheckCircle, Trash2, Clock } from 'lucide-react'
import { formatDateTime } from '@/lib/constants'

export default function YorumlarPage() {
  const [reviews, setReviews] = useState<any[]>([])
  const [filter, setFilter] = useState('pending')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    let query = supabase
      .from('reviews')
      .select('*, profile:profiles!reviews_user_id_fkey(full_name, email), business:businesses(name)')
      .order('created_at', { ascending: false })

    if (filter === 'pending') query = query.eq('is_approved', false)
    if (filter === 'approved') query = query.eq('is_approved', true)

    const { data } = await query
    setReviews(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [filter])

  const approve = async (id: number) => {
    await supabase.from('reviews').update({ is_approved: true }).eq('id', id)
    fetchData()
  }

  const remove = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('reviews').delete().eq('id', id)
    fetchData()
  }

  const renderStars = (rating: number) => '★'.repeat(rating) + '☆'.repeat(5 - rating)

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Star className="text-yellow-500" /> Yorumlar</h1>
      <div className="flex gap-2">
        {[{ key: 'pending', label: 'Bekleyen' }, { key: 'approved', label: 'Onaylı' }, { key: 'all', label: 'Tümü' }].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-2 rounded-lg text-sm font-medium ${filter === f.key ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>{f.label}</button>
        ))}
      </div>
      <div className="space-y-3">
        {reviews.map(r => (
          <div key={r.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-medium text-gray-900">{r.business?.name}</p>
                <p className="text-sm text-gray-500">{r.profile?.full_name || r.profile?.email} • {formatDateTime(r.created_at)}</p>
                <p className="text-yellow-500 text-sm mt-1">{renderStars(r.rating)}</p>
                {r.comment && <p className="text-sm text-gray-700 mt-2">{r.comment}</p>}
              </div>
              <div className="flex gap-2">
                {!r.is_approved && (
                  <button onClick={() => approve(r.id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"><CheckCircle size={14} /> Onayla</button>
                )}
                <button onClick={() => remove(r.id)} className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"><Trash2 size={14} /> Sil</button>
              </div>
            </div>
          </div>
        ))}
        {reviews.length === 0 && <div className="bg-white rounded-xl p-8 text-center text-gray-400">Yorum bulunamadı.</div>}
      </div>
    </div>
  )
}
