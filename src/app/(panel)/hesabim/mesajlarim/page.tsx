'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MessageSquare, Send, ChevronDown, ChevronUp } from 'lucide-react'
import Link from 'next/link'
import { formatDateTime } from '@/lib/constants'

export default function MesajlarimPage() {
  const [messages, setMessages] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('messages')
      .select('*, business:businesses(name, slug), replies:message_replies(content, sender_id, created_at, sender:profiles!message_replies_sender_id_fkey(full_name, role))')
      .eq('sender_id', user.id)
      .order('created_at', { ascending: false })
    setMessages(data || []); setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const sendReply = async (messageId: number) => {
    if (!replyText.trim()) return
    setSending(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    await supabase.from('message_replies').insert({ message_id: messageId, sender_id: user.id, content: replyText.trim() })
    setReplyText(''); setSending(false); fetchData()
  }

  if (loading) return <p className="text-gray-500">Yükleniyor...</p>

  return (
    <div>
      <h1 className="text-xl font-bold flex items-center gap-2 mb-6"><MessageSquare className="text-teal-500" /> Mesajlarım</h1>
      {messages.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-400"><MessageSquare size={40} className="mx-auto mb-2 opacity-50" /><p>Henüz mesaj göndermemişsiniz.</p></div>
      ) : (
        <div className="space-y-3">
          {messages.map(m => (
            <div key={m.id} className="bg-white rounded-xl border overflow-hidden">
              <div className="p-4 cursor-pointer hover:bg-gray-50" onClick={() => setExpanded(expanded === m.id ? null : m.id)}>
                <div className="flex items-center justify-between">
                  <div>
                    <Link href={`/firma/${m.business?.slug}`} className="font-semibold text-blue-600 hover:underline text-sm">{m.business?.name}</Link>
                    {m.subject && <p className="font-medium text-gray-900 mt-0.5">{m.subject}</p>}
                    <p className="text-sm text-gray-600 line-clamp-1 mt-0.5">{m.content}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{formatDateTime(m.created_at)}</span>
                    {expanded === m.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </div>
              {expanded === m.id && (
                <div className="border-t px-4 py-3 bg-gray-50">
                  <p className="text-sm text-gray-700 mb-3">{m.content}</p>
                  {m.replies && m.replies.length > 0 && (
                    <div className="space-y-2 mb-3">
                      {m.replies.map((r: any, i: number) => (
                        <div key={i} className={`rounded-lg p-3 text-sm ${r.sender?.role === 'business' ? 'bg-blue-50 text-gray-800' : 'bg-gray-100'}`}>
                          <p className="text-xs font-medium mb-1">{r.sender?.role === 'business' ? 'Firma Cevabı' : 'Siz'} • {formatDateTime(r.created_at)}</p>
                          <p>{r.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Cevap yazın..." className="flex-1 border rounded-lg px-3 py-2 text-sm" />
                    <button onClick={() => sendReply(m.id)} disabled={sending} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1 disabled:opacity-50"><Send size={14} /> Gönder</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
