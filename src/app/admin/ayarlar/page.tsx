'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Settings, Save, Check } from 'lucide-react'
import ImageUpload from '@/components/admin/ImageUpload'

export default function AyarlarPage() {
  const [s, setS] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    supabase.from('site_settings').select('*').single().then(({ data }) => { setS(data); setLoading(false) })
  }, [])

  const save = async () => {
    setSaving(true)
    const { id, updated_at, ...payload } = s
    const { error } = await supabase.from('site_settings').update(payload).eq('id', id)
    setSaving(false)
    if (error) { setMsg('HATA: ' + error.message); return }
    setMsg('Kaydedildi!'); setTimeout(() => setMsg(''), 3000)
  }

  const set = (field: string, value: any) => setS((prev: any) => ({ ...prev, [field]: value }))

  const Input = ({ label, field }: { label: string; field: string }) => (
    <div><label className="block text-sm font-medium text-gray-700 mb-1">{label}</label><input value={s[field] || ''} onChange={e => set(field, e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
  )
  const Area = ({ label, field, rows = 2 }: { label: string; field: string; rows?: number }) => (
    <div><label className="block text-sm font-medium text-gray-700 mb-1">{label}</label><textarea value={s[field] || ''} onChange={e => set(field, e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" rows={rows} /></div>
  )

  if (loading || !s) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Settings className="text-gray-500" /> Site Ayarları</h1>
        <button onClick={save} disabled={saving} className="bg-blue-600 text-white px-5 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-blue-700 disabled:opacity-50"><Save size={16} /> {saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
      </div>
      {msg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2"><Check size={16} /> {msg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Genel Bilgiler</h2>
          <Input label="Site Adı" field="site_name" />
          <Area label="Site Açıklaması" field="site_description" />
          <Input label="Telefon" field="phone" />
          <Input label="Telefon 2" field="phone2" />
          <Input label="Email" field="email" />
          <Area label="Adres" field="address" />
          <Input label="WhatsApp" field="whatsapp" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Logo & Görseller</h2>
          <ImageUpload label="Site Logosu" value={s.logo_url} onChange={url => set('logo_url', url)} folder="site" />
          <ImageUpload label="Favicon" value={s.favicon_url} onChange={url => set('favicon_url', url)} folder="site" />
          <ImageUpload label="Paylaşım Görseli (OG Image)" value={s.og_image} onChange={url => set('og_image', url)} folder="site" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Sosyal Medya</h2>
          <Input label="Facebook" field="facebook" />
          <Input label="Instagram" field="instagram" />
          <Input label="Twitter / X" field="twitter" />
          <Input label="YouTube" field="youtube" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">SEO & Doğrulama</h2>
          <Input label="Google Doğrulama" field="google_verification" />
          <Input label="Yandex Doğrulama" field="yandex_verification" />
          <Input label="Bing Doğrulama" field="bing_verification" />
          <Input label="Google Analytics ID" field="google_analytics" />
        </div>

        {/* Banner 1 */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Banner 1 (Slider Altı)</h2>
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.banner_active || false} onChange={e => set('banner_active', e.target.checked)} /> Aktif</label>
          <ImageUpload label="Banner Görseli" value={s.banner_url} onChange={url => set('banner_url', url)} folder="banners" />
          <Input label="Tıklandığında Gidecek Link" field="banner_link" />
        </div>

        {/* Banner 2 */}
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Banner 2 (Kategoriler Altı)</h2>
          <label className="flex items-center gap-2"><input type="checkbox" checked={s.banner2_active || false} onChange={e => set('banner2_active', e.target.checked)} /> Aktif</label>
          <ImageUpload label="Banner Görseli" value={s.banner2_url} onChange={url => set('banner2_url', url)} folder="banners" />
          <Input label="Tıklandığında Gidecek Link" field="banner2_link" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4 lg:col-span-2">
          <h2 className="font-semibold text-gray-900 border-b pb-2">Anasayfa & Görünüm</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Premium Bölüm Başlığı" field="homepage_premium_title" />
            <div><label className="block text-sm font-medium text-gray-700 mb-1">Anasayfada Premium Sayısı</label><input type="number" value={s.homepage_premium_count || 8} onChange={e => set('homepage_premium_count', parseInt(e.target.value))} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
            <Input label="Üst Bar Yazısı" field="topbar_text" />
            <Area label="Footer Yazısı" field="footer_text" />
          </div>
        </div>
      </div>
    </div>
  )
}
