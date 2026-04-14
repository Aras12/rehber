'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Image as ImageIcon, Plus, Edit, Trash2, Save, X, Eye, EyeOff } from 'lucide-react'
import ImageUpload from '@/components/admin/ImageUpload'

export default function BannerlarPage() {
  const [banners, setBanners] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data } = await supabase.from('banners').select('*').order('sort_order')
    setBanners(data || []); setLoading(false)
  }
  useEffect(() => { fetchData() }, [])

  const handleSave = async () => {
    const payload = { title: editing.title || null, description: editing.description || null, image_url: editing.image_url || null, link: editing.link || null, button_text: editing.button_text || 'Detay', sort_order: editing.sort_order || 0, is_active: editing.is_active }
    if (editing.id) { await supabase.from('banners').update(payload).eq('id', editing.id) }
    else { await supabase.from('banners').insert(payload) }
    setEditing(null); fetchData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('banners').delete().eq('id', id); fetchData()
  }

  const toggleActive = async (id: number, cur: boolean) => {
    await supabase.from('banners').update({ is_active: !cur }).eq('id', id); fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><ImageIcon className="text-orange-500" /> Bannerlar</h1>
        <button onClick={() => setEditing({ title: '', description: '', image_url: null, link: '', button_text: 'Detay', sort_order: 0, is_active: true })} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm"><Plus size={16} /> Yeni Banner</button>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">{editing.id ? 'Düzenle' : 'Yeni Banner'}</h2><button onClick={() => setEditing(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Başlık</label><input value={editing.title || ''} onChange={e => setEditing({...editing, title: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Açıklama</label><textarea value={editing.description || ''} onChange={e => setEditing({...editing, description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} /></div>
              <ImageUpload label="Banner Görseli" value={editing.image_url} onChange={url => setEditing({...editing, image_url: url})} folder="banners" />
              <div><label className="block text-sm font-medium mb-1">Link (tıklandığında)</label><input value={editing.link || ''} onChange={e => setEditing({...editing, link: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium mb-1">Buton Yazısı</label><input value={editing.button_text || ''} onChange={e => setEditing({...editing, button_text: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
                <div><label className="block text-sm font-medium mb-1">Sıra</label><input type="number" value={editing.sort_order || 0} onChange={e => setEditing({...editing, sort_order: parseInt(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              </div>
              <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_active} onChange={e => setEditing({...editing, is_active: e.target.checked})} /> Aktif</label>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {banners.map(b => (
          <div key={b.id} className={`bg-white rounded-xl shadow-sm overflow-hidden border ${!b.is_active ? 'opacity-50' : ''}`}>
            {b.image_url ? <img src={b.image_url} alt="" className="w-full h-36 object-cover" /> : <div className="w-full h-36 bg-gray-100 flex items-center justify-center text-gray-300"><ImageIcon size={40} /></div>}
            <div className="p-4">
              <h3 className="font-medium">{b.title || 'Başlıksız'}</h3>
              {b.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{b.description}</p>}
              <div className="flex items-center justify-between mt-3">
                <span className="text-xs text-gray-400">Sıra: {b.sort_order}</span>
                <div className="flex gap-1">
                  <button onClick={() => toggleActive(b.id, b.is_active)} className="p-1 text-gray-500">{b.is_active ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                  <button onClick={() => setEditing({...b})} className="p-1 text-blue-600"><Edit size={14} /></button>
                  <button onClick={() => handleDelete(b.id)} className="p-1 text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
