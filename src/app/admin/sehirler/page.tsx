'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { MapPin, Plus, Edit, Trash2, Save, X, ChevronDown, ChevronRight } from 'lucide-react'
import { slugify } from '@/lib/constants'

export default function SehirlerPage() {
  const [cities, setCities] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [expandedCity, setExpandedCity] = useState<number | null>(null)
  const [editingCity, setEditingCity] = useState<any>(null)
  const [editingDistrict, setEditingDistrict] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const [{ data: c }, { data: d }] = await Promise.all([
      supabase.from('cities').select('*').order('sort_order'),
      supabase.from('districts').select('*').order('sort_order'),
    ])
    setCities(c || [])
    setDistricts(d || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const saveCity = async () => {
    if (!editingCity.name) return
    const slug = editingCity.slug || slugify(editingCity.name)
    const payload = { ...editingCity, slug }
    delete payload.id; delete payload.created_at
    if (editingCity.id) {
      await supabase.from('cities').update(payload).eq('id', editingCity.id)
    } else {
      await supabase.from('cities').insert(payload)
    }
    setEditingCity(null); fetchData()
  }

  const deleteCity = async (id: number) => {
    if (!confirm('Bu şehri ve tüm ilçelerini silmek istediğinize emin misiniz?')) return
    await supabase.from('cities').delete().eq('id', id); fetchData()
  }

  const saveDistrict = async () => {
    if (!editingDistrict.name) return
    const slug = editingDistrict.slug || slugify(editingDistrict.name)
    const payload = { ...editingDistrict, slug }
    delete payload.id; delete payload.created_at
    if (editingDistrict.id) {
      await supabase.from('districts').update(payload).eq('id', editingDistrict.id)
    } else {
      await supabase.from('districts').insert(payload)
    }
    setEditingDistrict(null); fetchData()
  }

  const deleteDistrict = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('districts').delete().eq('id', id); fetchData()
  }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><MapPin className="text-blue-500" /> Şehirler & İlçeler</h1>
        <button onClick={() => setEditingCity({ name: '', slug: '', meta_title: '', meta_description: '', sort_order: 0, is_active: true })} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-blue-700">
          <Plus size={16} /> Yeni Şehir
        </button>
      </div>

      {/* City Edit Modal */}
      {editingCity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">{editingCity.id ? 'Şehir Düzenle' : 'Yeni Şehir'}</h2><button onClick={() => setEditingCity(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <input value={editingCity.name} onChange={e => setEditingCity({...editingCity, name: e.target.value, slug: slugify(e.target.value)})} placeholder="Şehir adı" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editingCity.slug} onChange={e => setEditingCity({...editingCity, slug: e.target.value})} placeholder="Slug" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editingCity.meta_title || ''} onChange={e => setEditingCity({...editingCity, meta_title: e.target.value})} placeholder="Meta Başlık (SEO)" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <textarea value={editingCity.meta_description || ''} onChange={e => setEditingCity({...editingCity, meta_description: e.target.value})} placeholder="Meta Açıklama (SEO)" className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              <input type="number" value={editingCity.sort_order} onChange={e => setEditingCity({...editingCity, sort_order: parseInt(e.target.value)})} placeholder="Sıra" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <button onClick={saveCity} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* District Edit Modal */}
      {editingDistrict && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">{editingDistrict.id ? 'İlçe Düzenle' : 'Yeni İlçe'}</h2><button onClick={() => setEditingDistrict(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <input value={editingDistrict.name} onChange={e => setEditingDistrict({...editingDistrict, name: e.target.value, slug: slugify(e.target.value)})} placeholder="İlçe adı" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editingDistrict.slug} onChange={e => setEditingDistrict({...editingDistrict, slug: e.target.value})} placeholder="Slug" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input value={editingDistrict.meta_title || ''} onChange={e => setEditingDistrict({...editingDistrict, meta_title: e.target.value})} placeholder="Meta Başlık (SEO)" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <textarea value={editingDistrict.meta_description || ''} onChange={e => setEditingDistrict({...editingDistrict, meta_description: e.target.value})} placeholder="Meta Açıklama (SEO)" className="w-full border rounded-lg px-3 py-2 text-sm" rows={2} />
              <input type="number" value={editingDistrict.sort_order} onChange={e => setEditingDistrict({...editingDistrict, sort_order: parseInt(e.target.value)})} placeholder="Sıra" className="w-full border rounded-lg px-3 py-2 text-sm" />
              <button onClick={saveDistrict} className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center justify-center gap-2"><Save size={16} /> Kaydet</button>
            </div>
          </div>
        </div>
      )}

      {/* Cities List */}
      <div className="space-y-2">
        {cities.map(city => (
          <div key={city.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-gray-50" onClick={() => setExpandedCity(expandedCity === city.id ? null : city.id)}>
              <div className="flex items-center gap-2">
                {expandedCity === city.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                <MapPin size={16} className="text-blue-500" />
                <span className="font-medium">{city.name}</span>
                <span className="text-xs text-gray-400">({districts.filter(d => d.city_id === city.id).length} ilçe)</span>
              </div>
              <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                <button onClick={() => setEditingCity({...city})} className="text-blue-600 p-1"><Edit size={14} /></button>
                <button onClick={() => deleteCity(city.id)} className="text-red-600 p-1"><Trash2 size={14} /></button>
              </div>
            </div>
            {expandedCity === city.id && (
              <div className="border-t px-4 py-3 bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-600">İlçeler</span>
                  <button onClick={() => setEditingDistrict({ city_id: city.id, name: '', slug: '', meta_title: '', meta_description: '', sort_order: 0, is_active: true })} className="text-blue-600 text-xs flex items-center gap-1 hover:underline"><Plus size={12} /> İlçe Ekle</button>
                </div>
                {districts.filter(d => d.city_id === city.id).map(dist => (
                  <div key={dist.id} className="flex items-center justify-between py-1.5 text-sm">
                    <span>{dist.name}</span>
                    <div className="flex gap-1">
                      <button onClick={() => setEditingDistrict({...dist})} className="text-blue-600 p-1"><Edit size={12} /></button>
                      <button onClick={() => deleteDistrict(dist.id)} className="text-red-600 p-1"><Trash2 size={12} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
