'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Save, X } from 'lucide-react'
import ImageUpload from '@/components/admin/ImageUpload'
import { slugify } from '@/lib/constants'

interface Props {
  initial: any
  onClose: () => void
  onSaved: () => void
}

export default function FirmaForm({ initial, onClose, onSaved }: Props) {
  const [form, setForm] = useState(initial)
  const [categories, setCategories] = useState<any[]>([])
  const [cities, setCities] = useState<any[]>([])
  const [districts, setDistricts] = useState<any[]>([])
  const [saving, setSaving] = useState(false)
  const supabase = createClient()

  useEffect(() => {
    supabase.from('categories').select('id, name').eq('is_active', true).order('name').then(({ data }) => setCategories(data || []))
    supabase.from('cities').select('id, name').order('name').then(({ data }) => setCities(data || []))
    supabase.from('districts').select('id, name, city_id').order('name').then(({ data }) => setDistricts(data || []))
  }, [])

  const set = (field: string, value: any) => {
    setForm((prev: any) => {
      const updated = { ...prev, [field]: value }
      if (field === 'name' && !prev.id) updated.slug = slugify(value)
      if (field === 'city_id') updated.district_id = ''
      return updated
    })
  }

  const handleSave = async () => {
    if (!form.name) return alert('Firma adı zorunlu!')
    setSaving(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setSaving(false); return }

    const payload: any = {
      name: form.name, slug: form.slug || slugify(form.name),
      short_description: form.short_description || null,
      description: form.description || null,
      phone: form.phone || null, phone2: form.phone2 || null,
      email: form.email || null, website: form.website || null,
      address: form.address || null, whatsapp: form.whatsapp || null,
      logo_url: form.logo_url || null, cover_url: form.cover_url || null,
      category_id: form.category_id ? parseInt(form.category_id) : null,
      city_id: form.city_id ? parseInt(form.city_id) : null,
      district_id: form.district_id ? parseInt(form.district_id) : null,
      map_embed: form.map_embed || null,
      facebook: form.facebook || null, instagram: form.instagram || null,
      twitter: form.twitter || null, youtube: form.youtube || null,
      meta_title: form.meta_title || null, meta_description: form.meta_description || null,
      is_approved: true, is_active: true,
    }

    if (form.id) {
      await supabase.from('businesses').update(payload).eq('id', form.id)
    } else {
      payload.user_id = user.id
      await supabase.from('businesses').insert(payload)
    }
    setSaving(false)
    onSaved()
  }

  const cityDistricts = form.city_id ? districts.filter((d: any) => d.city_id === parseInt(form.city_id)) : []

  const Input = ({ label, field, type = 'text' }: { label: string; field: string; type?: string }) => (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input type={type} value={form[field] || ''} onChange={e => set(field, e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
    </div>
  )

  const Textarea = ({ label, field, rows = 2, mono = false }: { label: string; field: string; rows?: number; mono?: boolean }) => (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <textarea value={form[field] || ''} onChange={e => set(field, e.target.value)} className={`w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none ${mono ? 'font-mono' : ''}`} rows={rows} />
    </div>
  )

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl w-full max-w-3xl my-8 p-6">
        <div className="flex justify-between mb-6">
          <h2 className="text-lg font-semibold">{form.id ? 'Firma Düzenle' : 'Yeni Firma Ekle'}</h2>
          <button onClick={onClose}><X size={20} /></button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><Input label="Firma Adı *" field="name" /></div>
          <Input label="Slug" field="slug" />
          <div>
            <label className="block text-sm font-medium mb-1">Kategori</label>
            <select value={form.category_id || ''} onChange={e => set('category_id', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Seçin</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">İl</label>
            <select value={form.city_id || ''} onChange={e => set('city_id', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Seçin</option>
              {cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">İlçe</label>
            <select value={form.district_id || ''} onChange={e => set('district_id', e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">Seçin</option>
              {cityDistricts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <Input label="Telefon" field="phone" />
          <Input label="Telefon 2" field="phone2" />
          <Input label="Email" field="email" type="email" />
          <Input label="WhatsApp" field="whatsapp" />
          <div className="md:col-span-2"><Textarea label="Adres" field="address" /></div>
          <div className="md:col-span-2"><Textarea label="Kısa Açıklama" field="short_description" /></div>
          <div className="md:col-span-2"><Textarea label="Detaylı Açıklama (HTML)" field="description" rows={5} mono /></div>
          <ImageUpload label="Logo" value={form.logo_url} onChange={url => set('logo_url', url)} folder="logos" />
          <ImageUpload label="Kapak Görseli" value={form.cover_url} onChange={url => set('cover_url', url)} folder="covers" />
          <Input label="Website" field="website" />
          <Input label="Instagram" field="instagram" />
          <Input label="Facebook" field="facebook" />
          <Input label="YouTube" field="youtube" />
          <div className="md:col-span-2"><Input label="Meta Başlık (SEO)" field="meta_title" /></div>
          <div className="md:col-span-2"><Textarea label="Meta Açıklama (SEO)" field="meta_description" /></div>
          <div className="md:col-span-2"><Textarea label="Harita Embed" field="map_embed" rows={3} mono /></div>
        </div>

        <div className="flex gap-2 mt-6">
          <button onClick={handleSave} disabled={saving} className="flex-1 bg-blue-600 text-white py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 disabled:opacity-50">
            <Save size={16} /> {saving ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
          <button onClick={onClose} className="px-6 bg-gray-200 py-2.5 rounded-lg hover:bg-gray-300">İptal</button>
        </div>
      </div>
    </div>
  )
}
