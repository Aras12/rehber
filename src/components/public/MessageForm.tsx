'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Send } from 'lucide-react'

export default function MessageForm({ businessId }: { businessId: number }) {
  const [user, setUser] = useState<any>(null)
  const [subject, setSubject] = useState('')
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
  }, [])

  const handleSend = async () => {
    if (!user) { setMsg('Mesaj göndermek için giriş yapın.'); return }
    if (!content.trim()) { setMsg('Mesaj yazın.'); return }
    setSending(true)
    const { error } = await supabase.from('messages').insert({
      business_id: businessId,
      sender_id: user.id,
      subject: subject.trim() || null,
      content: content.trim(),
    })
    if (error) { setMsg('Hata: ' + error.message); setSending(false); return }
    setMsg('Mesajınız gönderildi!')
    setSubject(''); setContent(''); setSending(false)
  }

  return (
    <div className="space-y-3">
      {msg && <div className="bg-blue-50 text-blue-700 text-sm px-3 py-2 rounded">{msg}</div>}
      <input
        value={subject}
        onChange={e => setSubject(e.target.value)}
        placeholder="Konu (opsiyonel)"
        className="w-full border rounded-lg px-3 py-2 text-sm"
        disabled={!user}
      />
      <textarea
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder={user ? 'Mesajınızı yazın...' : 'Mesaj için giriş yapın'}
        className="w-full border rounded-lg px-3 py-2 text-sm"
        rows={3}
        disabled={!user}
      />
      <button
        onClick={handleSend}
        disabled={sending || !user}
        className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-1 hover:bg-blue-700 disabled:opacity-50"
      >
        <Send size={14} /> {sending ? 'Gönderiliyor...' : 'Gönder'}
      </button>
    </div>
  )
}
