'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Image, Plus, Edit, Trash2, Save, X } from 'lucide-react'

export default function SliderPage() {
  const [sliders, setSliders] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data } = await supabase.from('sliders').select('*').order('sort_order')
    setSliders(data || [])
    setLoading(false)
  }
  useEffect(() => { fetchData() }, [])

  const handleSave = async () => {
    if (!editing.image_url) return alert('Görsel URL zorunlu!')
    const payload = { ...editing }
    delete payload.id; delete payload.created_at
    if (editing.id) {
      await supabase.from('sliders').update(payload).eq('id', editing.id)
    } else {
      await supabase.from('sliders').insert(payload)
    }
    setEditing(null); fetchData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('sliders').delete().eq('id', id); fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Image className="text-pink-500" /> Slider</h1>
        <button onClick={() => setEditing({ title: '', description: '', image_url: '', link: '', button_text: '', sort_order: 0, is_active: true })} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"><Plus size={16} /> Yeni Slider</button>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">{editing.id ? 'Düzenle' : 'Yeni Slider'}</h2><button onClick={() => setEditing(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <input value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} placeholder="Başlık" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <textarea value={editing.description || ''} onChange={e => setEditing({...editing, description: e.target.value})} placeholder="Açıklama" className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              <input value={editing.image_url} onChange={e => setEditing({...editing, image_url: e.target.value})} placeholder="Görsel URL *" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editing.link || ''} onChange={e => setEditing({...editing, link: e.target.value})} placeholder="Link" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editing.button_text || ''} onChange={e => setEditing({...editing, button_text: e.target.value})} placeholder="Buton Yazısı" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input type="number" value={editing.sort_order} onChange={e => setEditing({...editing, sort_order: parseInt(e.target.value)})} placeholder="Sıra" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_active} onChange={e => setEditing({...editing, is_active: e.target.checked})} /> Aktif</label>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {sliders.map(s => (
          <div key={s.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            {s.image_url && <img src={s.image_url} alt={s.title || ''} className="w-full h-40 object-cover" />}
            <div className="p-4">
              <h3 className="font-medium">{s.title || 'Başlıksız'}</h3>
              <p className="text-xs text-gray-400 mt-1">Sıra: {s.sort_order} • {s.is_active ? 'Aktif' : 'Pasif'}</p>
              <div className="flex gap-2 mt-3">
                <button onClick={() => setEditing({...s})} className="text-blue-600 text-sm flex items-center gap-1"><Edit size={14} /> Düzenle</button>
                <button onClick={() => handleDelete(s.id)} className="text-red-600 text-sm flex items-center gap-1"><Trash2 size={14} /> Sil</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      {sliders.length === 0 && <div className="bg-white rounded-xl p-8 text-center text-gray-400">Henüz slider yok.</div>}
    </div>
  )
}
