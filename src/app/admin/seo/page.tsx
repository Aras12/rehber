'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, Save, Edit, X } from 'lucide-react'

export default function SeoPage() {
  const [pages, setPages] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data } = await supabase.from('page_seo').select('*').order('id')
    setPages(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleSave = async () => {
    const { id, created_at, updated_at, ...payload } = editing
    const { error } = await supabase.from('page_seo').update(payload).eq('id', id)
    if (error) { alert('SEO kayıt hatası: ' + error.message); return }
    setEditing(null)
    fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Search className="text-green-500" /> Sayfa SEO</h1>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">SEO Düzenle: {editing.page_key}</h2><button onClick={() => setEditing(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Sayfa Başlığı</label><input value={editing.page_title || ''} onChange={e => setEditing({...editing, page_title: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Meta Title</label><input value={editing.meta_title || ''} onChange={e => setEditing({...editing, meta_title: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Meta Description</label><textarea value={editing.meta_description || ''} onChange={e => setEditing({...editing, meta_description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} /></div>
              <div><label className="block text-sm font-medium mb-1">Canonical URL</label><input value={editing.canonical_url || ''} onChange={e => setEditing({...editing, canonical_url: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Sayfa</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Meta Title</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Meta Desc</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {pages.map(p => (
              <tr key={p.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{p.page_key}</td>
                <td className="px-4 py-3 text-gray-600 truncate max-w-[200px]">{p.meta_title || '-'}</td>
                <td className="px-4 py-3 text-gray-400 truncate max-w-[200px]">{p.meta_description || '-'}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => setEditing({...p})} className="text-blue-600 p-1"><Edit size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
