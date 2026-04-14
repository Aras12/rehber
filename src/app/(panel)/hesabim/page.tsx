'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, Save, Check } from 'lucide-react'

export default function ProfilPage() {
  const [profile, setProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (user) {
        const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
        setProfile(data)
      }
      setLoading(false)
    })
  }, [])

  const handleSave = async () => {
    if (!profile) return
    setSaving(true)
    await supabase.from('profiles').update({ full_name: profile.full_name, phone: profile.phone }).eq('id', profile.id)
    setSaving(false); setMsg('Kaydedildi!'); setTimeout(() => setMsg(''), 3000)
  }

  if (loading) return <p className="text-gray-500">Yükleniyor...</p>
  if (!profile) return <p className="text-red-500">Profil bulunamadı.</p>

  return (
    <div className="bg-white rounded-xl border p-6">
      <h1 className="text-xl font-bold flex items-center gap-2 mb-6"><User className="text-blue-500" /> Profilim</h1>
      {msg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2 mb-4"><Check size={16} /> {msg}</div>}
      <div className="space-y-4 max-w-md">
        <div><label className="block text-sm font-medium mb-1">Email</label><input value={profile.email} disabled className="w-full border rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-500" /></div>
        <div><label className="block text-sm font-medium mb-1">Ad Soyad</label><input value={profile.full_name || ''} onChange={e => setProfile({...profile, full_name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        <div><label className="block text-sm font-medium mb-1">Telefon</label><input value={profile.phone || ''} onChange={e => setProfile({...profile, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" /></div>
        <div className="text-sm text-gray-400">Rol: {profile.role === 'customer' ? 'Müşteri' : profile.role === 'business' ? 'Firma' : 'Yönetici'}</div>
        <button onClick={handleSave} disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"><Save size={16} /> {saving ? 'Kaydediliyor...' : 'Kaydet'}</button>
      </div>
    </div>
  )
}
