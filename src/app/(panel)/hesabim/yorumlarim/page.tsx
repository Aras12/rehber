'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Star, Clock, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/lib/constants'

export default function YorumlarimPage() {
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return
      const { data } = await supabase.from('reviews').select('*, business:businesses(name, slug), replies:review_replies(reply, created_at)').eq('user_id', user.id).order('created_at', { ascending: false })
      setReviews(data || []); setLoading(false)
    })
  }, [])

  const renderStars = (r: number) => '★'.repeat(r) + '☆'.repeat(5 - r)

  if (loading) return <p className="text-gray-500">Yükleniyor...</p>

  return (
    <div>
      <h1 className="text-xl font-bold flex items-center gap-2 mb-6"><Star className="text-yellow-500" /> Yorumlarım</h1>
      {reviews.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-400"><Star size={40} className="mx-auto mb-2 opacity-50" /><p>Henüz yorum yapmamışsınız.</p></div>
      ) : (
        <div className="space-y-3">
          {reviews.map(r => (
            <div key={r.id} className="bg-white rounded-xl border p-4">
              <div className="flex items-center justify-between mb-2">
                <Link href={`/firma/${r.business?.slug}`} className="font-semibold text-blue-600 hover:underline">{r.business?.name}</Link>
                <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${r.is_approved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {r.is_approved ? <><CheckCircle size={12} /> Onaylı</> : <><Clock size={12} /> Onay Bekliyor</>}
                </span>
              </div>
              <p className="text-yellow-500 text-sm">{renderStars(r.rating)}</p>
              {r.comment && <p className="text-sm text-gray-700 mt-2">{r.comment}</p>}
              <p className="text-xs text-gray-400 mt-2">{formatDate(r.created_at)}</p>
              {r.replies && r.replies.length > 0 && (
                <div className="ml-4 mt-3 bg-blue-50 rounded-lg p-3">
                  <p className="text-xs font-medium text-blue-700 mb-1">Firma Cevabı:</p>
                  <p className="text-sm text-gray-700">{r.replies[0].reply}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
