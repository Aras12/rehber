'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Star, Send } from 'lucide-react'
import { formatDate } from '@/lib/constants'

export default function ReviewSection({ businessId, reviews }: { businessId: number; reviews: any[] }) {
  const [user, setUser] = useState<any>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  const handleSubmit = async () => {
    if (!user) { setMsg('Yorum yapmak için giriş yapın.'); return }
    if (!comment.trim()) { setMsg('Yorum yazın.'); return }
    setSending(true)
    const { error } = await supabase.from('reviews').insert({
      business_id: businessId,
      user_id: user.id,
      rating,
      comment: comment.trim(),
    })
    if (error) { setMsg('Hata: ' + error.message); setSending(false); return }
    setMsg('Yorumunuz gönderildi! Yönetici onayından sonra yayınlanacak.')
    setComment(''); setRating(5); setSending(false)
  }

  const renderStars = (r: number) => Array.from({ length: 5 }, (_, i) => (
    <Star key={i} size={14} className={i < r ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} />
  ))

  return (
    <div>
      {/* Add review */}
      <div className="border rounded-lg p-4 mb-6 bg-gray-50">
        <h4 className="font-medium text-sm mb-3">Yorum Yap</h4>
        {msg && <div className="bg-blue-50 text-blue-700 text-sm px-3 py-2 rounded mb-3">{msg}</div>}
        <div className="flex items-center gap-1 mb-3">
          <span className="text-sm text-gray-600 mr-2">Puanınız:</span>
          {[1, 2, 3, 4, 5].map(s => (
            <button key={s} onClick={() => setRating(s)} type="button">
              <Star size={20} className={s <= rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'} />
            </button>
          ))}
        </div>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder={user ? 'Deneyiminizi paylaşın...' : 'Yorum yapmak için giriş yapın'}
          className="w-full border rounded-lg px-3 py-2 text-sm mb-2"
          rows={3}
          disabled={!user}
        />
        <button
          onClick={handleSubmit}
          disabled={sending || !user}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1 hover:bg-blue-700 disabled:opacity-50"
        >
          <Send size={14} /> {sending ? 'Gönderiliyor...' : 'Gönder'}
        </button>
      </div>

      {/* Review list */}
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {reviews.map((r: any) => (
            <div key={r.id} className="border-b pb-4 last:border-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm text-gray-900">{r.profile?.full_name || 'Anonim'}</p>
                  <div className="flex items-center gap-1 mt-0.5">{renderStars(r.rating)}</div>
                </div>
                <span className="text-xs text-gray-400">{formatDate(r.created_at)}</span>
              </div>
              {r.comment && <p className="text-sm text-gray-700 mt-2">{r.comment}</p>}
              {/* Replies */}
              {r.replies && r.replies.length > 0 && (
                <div className="ml-6 mt-3 space-y-2">
                  {r.replies.map((rep: any) => (
                    <div key={rep.id} className="bg-blue-50 rounded-lg p-3">
                      <p className="text-xs font-medium text-blue-700">Firma Cevabı</p>
                      <p className="text-sm text-gray-700 mt-1">{rep.reply}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-400">Henüz yorum yapılmamış. İlk yorumu siz yapın!</p>
      )}
    </div>
  )
}
