'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Building2, Plus, Edit, Trash2, Crown, Search } from 'lucide-react'
import FirmaForm from '@/components/admin/FirmaForm'

export default function FirmalarPage() {
  const [businesses, setBusinesses] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState<any>(null)
  const [editPremium, setEditPremium] = useState<any>(null)
  const supabase = createClient()

  const fetchData = async () => {
    let query = supabase.from('businesses').select('*, category:categories(name), city:cities(name)')
      .order('is_premium', { ascending: false }).order('premium_order', { ascending: true }).order('created_at', { ascending: false })
    if (filter === 'approved') query = query.eq('is_approved', true)
    if (filter === 'pending') query = query.eq('is_approved', false)
    if (filter === 'premium') query = query.eq('is_premium', true)
    const { data } = await query
    setBusinesses(data || []); setLoading(false)
  }

  useEffect(() => { fetchData() }, [filter])

  const toggleApproval = async (id: number, cur: boolean) => {
    await supabase.from('businesses').update({ is_approved: !cur }).eq('id', id); fetchData()
  }
  const handleDelete = async (id: number) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return
    await supabase.from('businesses').delete().eq('id', id); fetchData()
  }
  const savePremium = async () => {
    if (!editPremium) return
    await supabase.from('businesses').update({ is_premium: true, premium_order: editPremium.premium_order || 0 }).eq('id', editPremium.id)
    setEditPremium(null); fetchData()
  }
  const removePremium = async (id: number) => {
    await supabase.from('businesses').update({ is_premium: false, premium_order: 0 }).eq('id', id); fetchData()
  }

  const filtered = businesses.filter(b => b.name.toLowerCase().includes(search.toLowerCase()))

  const emptyBiz = { name:'', slug:'', short_description:'', description:'', phone:'', phone2:'', email:'', website:'', address:'', whatsapp:'', logo_url:null, cover_url:null, category_id:'', city_id:'', district_id:'', map_embed:'', facebook:'', instagram:'', twitter:'', youtube:'', meta_title:'', meta_description:'' }

  if (loading) return <div className="pt-8 lg:pt-0"><p>Yükleniyor...</p></div>

  return (
    <div className="space-y-6 pt-8 lg:pt-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Building2 className="text-blue-500" /> Firmalar</h1>
        <button onClick={() => setShowForm({...emptyBiz})} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm hover:bg-blue-700"><Plus size={16} /> Firma Ekle</button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Firma ara..." className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm" /></div>
        <div className="flex gap-2 flex-wrap">
          {[{key:'all',label:'Tümü'},{key:'approved',label:'Onaylı'},{key:'pending',label:'Bekleyen'},{key:'premium',label:'Premium'}].map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`px-3 py-2 rounded-lg text-sm font-medium ${filter === f.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'}`}>{f.label}</button>
          ))}
        </div>
      </div>

      {/* Firma Form Modal */}
      {showForm && (
        <FirmaForm
          initial={showForm}
          onClose={() => setShowForm(null)}
          onSaved={() => { setShowForm(null); fetchData() }}
        />
      )}

      {/* Premium Modal */}
      {editPremium && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl w-full max-w-sm p-6">
            <h2 className="font-semibold mb-4">Premium Yap: {editPremium.name}</h2>
            <div className="space-y-3">
              <div><label className="block text-sm font-medium mb-1">Sıra (küçük = üstte)</label>
              <input type="number" value={editPremium.premium_order || 0} onChange={e => setEditPremium({...editPremium, premium_order: parseInt(e.target.value)})} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
              <div className="flex gap-2">
                <button onClick={savePremium} className="flex-1 bg-yellow-500 text-white py-2 rounded-lg text-sm font-medium">Premium Yap</button>
                <button onClick={() => setEditPremium(null)} className="flex-1 bg-gray-200 py-2 rounded-lg text-sm">İptal</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b"><tr>
            <th className="text-left px-4 py-3 font-medium text-gray-600">Firma</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Kategori</th>
            <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Şehir</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Puan</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Premium</th>
            <th className="text-center px-4 py-3 font-medium text-gray-600">Onay</th>
            <th className="text-right px-4 py-3 font-medium text-gray-600">İşlem</th>
          </tr></thead>
          <tbody>
            {filtered.map(biz => (
              <tr key={biz.id} className={`border-b hover:bg-gray-50 ${biz.is_premium ? 'bg-yellow-50' : ''}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {biz.logo_url && <img src={biz.logo_url} alt="" className="w-8 h-8 rounded object-cover" />}
                    <div><p className="font-medium">{biz.name}</p><p className="text-xs text-gray-400 md:hidden">{biz.category?.name} • {biz.city?.name}</p></div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{biz.category?.name || '-'}</td>
                <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{biz.city?.name || '-'}</td>
                <td className="px-4 py-3 text-center"><span className="text-yellow-500">★</span> {biz.avg_rating}</td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => biz.is_premium ? removePremium(biz.id) : setEditPremium(biz)}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${biz.is_premium ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500 hover:bg-yellow-50'}`}
                  >
                    <Crown size={12} />{biz.is_premium ? `#${biz.premium_order}` : 'Yap'}
                  </button>
                </td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => toggleApproval(biz.id, biz.is_approved)} className={`text-xs px-2 py-1 rounded-full ${biz.is_approved ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {biz.is_approved ? 'Onaylı' : 'Bekl.'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button onClick={() => setShowForm({...biz, category_id: biz.category_id?.toString() || '', city_id: biz.city_id?.toString() || '', district_id: biz.district_id?.toString() || ''})} className="text-blue-600 p-1"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(biz.id)} className="text-red-600 p-1"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center text-gray-400 py-8">Firma bulunamadı.</p>}
      </div>
    </div>
  )
}
