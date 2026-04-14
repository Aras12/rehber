'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Users, Building2, User, Shield, CheckCircle, XCircle, Edit, X, Save, KeyRound } from 'lucide-react'
import { formatDateTime } from '@/lib/constants'

export default function KullanicilarPage() {
  const [profiles, setProfiles] = useState<any[]>([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<any>(null)
  const [msg, setMsg] = useState('')
  const supabase = createClient()

  const fetchData = async () => {
    let query = supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (filter !== 'all') query = query.eq('role', filter)
    const { data } = await query
    setProfiles(data || []); setLoading(false)
  }

  useEffect(() => { fetchData() }, [filter])

  const toggleApproval = async (id: string, current: boolean) => {
    const { error } = await supabase.from('profiles').update({ is_approved: !current }).eq('id', id)
    if (error) { alert('Onay hatası: ' + error.message); return }
    fetchData()
  }

  const toggleActive = async (id: string, current: boolean) => {
    await supabase.from('profiles').update({ is_active: !current }).eq('id', id)
    fetchData()
  }

  const handleSave = async () => {
    if (!editing) return
    await supabase.from('profiles').update({
      full_name: editing.full_name,
      phone: editing.phone,
      role: editing.role,
      is_approved: editing.is_approved,
      is_active: editing.is_active,
    }).eq('id', editing.id)
    setEditing(null); fetchData()
    setMsg('Kaydedildi!'); setTimeout(() => setMsg(''), 2000)
  }

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/giris` })
    if (error) alert('Hata: ' + error.message)
    else alert('Şifre sıfırlama emaili gönderildi: ' + email)
  }

  const pendingCount = profiles.filter(p => !p.is_approved).length

  const roleIcon = (role: string) => {
    if (role === 'admin') return <Shield size={14} className="text-red-500" />
    if (role === 'business') return <Building2 size={14} className="text-blue-500" />
    return <User size={14} className="text-gray-500" />
  }
  const roleLabel = (role: string) => role === 'admin' ? 'Yönetici' : role === 'business' ? 'Firma' : 'Müşteri'

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Users className="text-indigo-500" /> Kullanıcılar</h1>
        {pendingCount > 0 && <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">{pendingCount} onay bekliyor</span>}
      </div>

      {msg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">{msg}</div>}

      <div className="flex gap-2 flex-wrap">
        {[{ key: 'all', label: 'Tümü' }, { key: 'customer', label: 'Müşteri' }, { key: 'business', label: 'Firma' }, { key: 'admin', label: 'Admin' }].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-2 rounded-lg text-sm font-medium ${filter === f.key ? 'bg-blue-600 text-white' : 'bg-white border text-gray-600'}`}>{f.label}</button>
        ))}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            <div className="flex justify-between mb-4"><h2 className="font-semibold">Kullanıcı Düzenle</h2><button onClick={() => setEditing(null)}><X size={20} /></button></div>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Email</label><input value={editing.email} disabled className="w-full border rounded-lg px-3 py-2 text-sm bg-gray-50" /></div>
              <div><label className="block text-sm font-medium mb-1">Ad Soyad</label><input value={editing.full_name || ''} onChange={e => setEditing({...editing, full_name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Telefon</label><input value={editing.phone || ''} onChange={e => setEditing({...editing, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div><label className="block text-sm font-medium mb-1">Rol</label>
                <select value={editing.role} onChange={e => setEditing({...editing, role: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm">
                  <option value="customer">Müşteri</option>
                  <option value="business">Firma</option>
                  <option value="admin">Yönetici</option>
                </select>
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_approved} onChange={e => setEditing({...editing, is_approved: e.target.checked})} /> Onaylı</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={editing.is_active} onChange={e => setEditing({...editing, is_active: e.target.checked})} /> Aktif</label>
              </div>
              <div className="flex gap-2">
                <button onClick={handleSave} className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-1"><Save size={14} /> Kaydet</button>
                <button onClick={() => resetPassword(editing.email)} className="flex-1 bg-orange-500 text-white py-2 rounded-lg text-sm flex items-center justify-center gap-1"><KeyRound size={14} /> Şifre Sıfırla</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tablo */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Kullanıcı</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Rol</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Onay</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Durum</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Kayıt</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
          </tr></thead>
          <tbody>
            {profiles.map(p => (
              <tr key={p.id} className={`border-b last:border-0 hover:bg-gray-50 ${!p.is_approved ? 'bg-orange-50' : ''}`}>
                <td className="px-4 py-3"><p className="font-medium text-gray-900">{p.full_name || '-'}</p><p className="text-xs text-gray-400">{p.email}</p></td>
                <td className="px-4 py-3"><span className="flex items-center gap-1.5">{roleIcon(p.role)} {roleLabel(p.role)}</span></td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => toggleApproval(p.id, p.is_approved)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${p.is_approved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {p.is_approved ? <><CheckCircle size={12} /> Onaylı</> : <><XCircle size={12} /> Bekliyor</>}
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => toggleActive(p.id, p.is_active)} className={`text-xs px-2 py-1 rounded-full ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {p.is_active ? 'Aktif' : 'Pasif'}
                  </button>
                </td>
                <td className="px-4 py-3 text-xs text-gray-400">{formatDateTime(p.created_at)}</td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => setEditing({...p})} className="text-blue-600 p-1 hover:bg-blue-50 rounded"><Edit size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
