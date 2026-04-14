'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Globe, Edit, Save, X, Search } from 'lucide-react'

export default function DinamikSeoPage() {
  const [records, setRecords] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [filterCat, setFilterCat] = useState('')
  const [filterCity, setFilterCity] = useState('')
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const [{ data: r }, { data: c }, { data: ci }] = await Promise.all([
      supabase.from('dynamic_page_seo').select('*, category:categories(name), city:cities(name)').order('id'),
      supabase.from('categories').select('id, name').order('name'),
      supabase.from('cities').select('id, name').order('name'),
    ])
    setRecords(r || []); setCategories(c || []); setCities(ci || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleSave = async () => {
    const { id, category, city, district, created_at, updated_at, ...payload } = editing
    await supabase.from('dynamic_page_seo').update(payload).eq('id', id)
    setEditing(null); fetchData()
  }

  const filtered = records.filter(r => {
    if (filterCat && r.category_id !== parseInt(filterCat)) return false
    if (filterCity && r.city_id !== parseInt(filterCity)) return false
    return true
  })

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Globe className="text-emerald-500" /> Dinamik Sayfa SEO</h1>
      <p className="text-sm text-gray-500">Kategori + Şehir kombinasyonları için SEO ayarları. Yeni kategori/şehir eklendiğinde otomatik oluşturulur.</p>

      <div className="flex gap-3">
        <select value={filterCat} onChange={e => setFilterCat(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">Tüm Kategoriler</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterCity} onChange={e => setFilterCity(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">Tüm Şehirler</option>
          {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg p-6">
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold">SEO Düzenle: {editing.category?.name} / {editing.city?.name}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Meta Title</label><input value={editing.meta_title || ''} onChange={e => setEditing({...editing, meta_title: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Meta Description</label><textarea value={editing.meta_description || ''} onChange={e => setEditing({...editing, meta_description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={3} /></div>
              <div><label className="block text-sm font-medium mb-1">Sayfa İçeriği (HTML)</label><textarea value={editing.page_content || ''} onChange={e => setEditing({...editing, page_content: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" rows={6} /></div>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Kategori</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Şehir</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Meta Title</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
          </tr></thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{r.category?.name || '-'}</td>
                <td className="px-4 py-3">{r.city?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-500 truncate max-w-[300px]">{r.meta_title || '-'}</td>
                <td className="px-4 py-3 text-right"><button onClick={() => setEditing({...r})} className="text-blue-600 p-1"><Edit size={16} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-xs text-gray-400 p-3">{filtered.length} kayıt</p>
      </div>
    </div>
  )
}
