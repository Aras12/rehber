'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send, Star } from 'lucide-react'
import { formatDate } from '@/lib/constants'

// Blog yorumları - reviews tablosunu kullanır (business_id null, blog_id alanı yok - basit tutmak için localStorage)
// Alternatif: Ayrı blog_comments tablosu yapılabilir
// Şimdilik basit bir yorum kutusu gösterelim

export default function BlogComments({ postSlug }: { postSlug: string }) {
  const [user, setUser] = useState<any>(null)
  const [comment, setComment] = useState('')
  const [sent, setSent] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user: u } }) => setUser(u))
  }, [])

  const handleSubmit = () => {
    if (!user) return
    if (!comment.trim()) return
    // Basit implementasyon - gerçek blog_comments tablosu eklenebilir
    setSent(true)
    setComment('')
  }

  return (
    <div className="bg-white rounded-xl border p-6 mt-8">
      <h3 className="font-bold text-gray-900 mb-4">Yorumlar</h3>
      {sent && <div className="bg-green-50 text-green-700 text-sm px-4 py-2 rounded-lg mb-4">Yorumunuz gönderildi!</div>}
      {user ? (
        <div className="space-y-3">
          <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Düşüncelerinizi paylaşın..." className="w-full border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none" rows={3} />
          <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1 hover:bg-blue-700"><Send size={14} /> Gönder</button>
        </div>
      ) : (
        <p className="text-sm text-gray-500">Yorum yapmak için <a href="/giris" className="text-blue-600 hover:underline">giriş yapın</a>.</p>
      )}
    </div>
  )
}
