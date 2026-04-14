'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Edit, Trash2, FolderTree, Save, X } from 'lucide-react'
import { slugify } from '@/lib/constants'

import ImageUpload from '@/components/admin/ImageUpload'

export default function KategorilerPage() {
  const [categories, setCategories] = useState<any[]>([])
  const [editing, setEditing] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data } = await supabase.from('categories').select('*').order('sort_order')
    setCategories(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const emptyForm = { name: '', slug: '', icon: 'Folder', description: '', meta_title: '', meta_description: '', sort_order: 0, is_active: true }

  const handleSave = async () => {
    if (!editing.name) return alert('Kategori adı zorunlu!')
    const slug = editing.slug || slugify(editing.name)
    const payload: any = {
      name: editing.name,
      slug,
      icon: editing.icon || 'Folder',
      image_url: editing.image_url || null,
      description: editing.description || null,
      meta_title: editing.meta_title || null,
      meta_description: editing.meta_description || null,
      long_description: editing.long_description || null,
      sort_order: editing.sort_order || 0,
      is_active: editing.is_active !== false,
    }

    if (editing.id) {
      const { error } = await supabase.from('categories').update(payload).eq('id', editing.id)
      if (error) { alert('Kayıt hatası: ' + error.message); return }
    } else {
      const { error } = await supabase.from('categories').insert(payload)
      if (error) { alert('Ekleme hatası: ' + error.message); return }
    }
    setEditing(null)
    fetchData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return
    await supabase.from('categories').delete().eq('id', id)
    fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p className="text-gray-500">Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <FolderTree className="text-blue-500" /> Kategoriler
        </h1>
        <button onClick={() => setEditing({ ...emptyForm })} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-blue-700">
          <Plus size={16} /> Yeni Kategori
        </button>
      </div>

      {/* Form Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">{editing.id ? 'Düzenle' : 'Yeni Kategori'}</h2>
              <button onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Adı *</label>
                <input value={editing.name} onChange={e => setEditing({...editing, name: e.target.value, slug: slugify(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
                <input value={editing.slug} onChange={e => setEditing({...editing, slug: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">İkon (Lucide)</label>
                <input value={editing.icon} onChange={e => setEditing({...editing, icon: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" placeholder="Truck, Heart, Home..." />
                <p className="text-xs text-gray-400 mt-1">Truck, Sparkles, Hammer, Car, Heart, GraduationCap, Scale, Monitor, Scissors, Home, Wrench, Camera</p>
              </div>
              <ImageUpload label="Kategori Görseli (opsiyonel)" value={editing.image_url || null} onChange={url => setEditing({...editing, image_url: url})} folder="categories" />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                <textarea value={editing.description || ''} onChange={e => setEditing({...editing, description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meta Başlık (SEO)</label>
                <input value={editing.meta_title || ''} onChange={e => setEditing({...editing, meta_title: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meta Açıklama (SEO)</label>
                <textarea value={editing.meta_description || ''} onChange={e => setEditing({...editing, meta_description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Uzun Açıklama (sayfa altı SEO içerik - HTML)</label>
                <textarea value={editing.long_description || ''} onChange={e => setEditing({...editing, long_description: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm font-mono" rows={4} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                  <input type="number" value={editing.sort_order} onChange={e => setEditing({...editing, sort_order: parseInt(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={editing.is_active} onChange={e => setEditing({...editing, is_active: e.target.checked})} className="w-4 h-4" />
                    <span className="text-sm">Aktif</span>
                  </label>
                </div>
              </div>
              <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700">
                <Save size={16} /> Kaydet
              </button>
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Sıra</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Ad</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Slug</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Durum</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat) => (
              <tr key={cat.id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{cat.sort_order}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                <td className="px-4 py-3 text-gray-500">{cat.slug}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${cat.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {cat.is_active ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEditing({...cat})} className="text-blue-600 hover:text-blue-800 p-1"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(cat.id)} className="text-red-600 hover:text-red-800 p-1 ml-1"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
