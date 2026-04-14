'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Heart, Trash2, Star, MapPin, Building2 } from 'lucide-react'
import Link from 'next/link'

export default function FavorilerPage() {
  const [favorites, setFavorites] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    const { data } = await supabase.from('favorites').select('*, business:businesses(id, name, slug, short_description, logo_url, avg_rating, review_count, phone, category:categories(name), city:cities(name))').eq('user_id', user.id).order('created_at', { ascending: false })
    setFavorites(data || [])
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const remove = async (id: number) => {
    await supabase.from('favorites').delete().eq('id', id)
    fetchData()
  }

  if (loading) return <p className="text-gray-500">Yükleniyor...</p>

  return (
    <div>
      <h1 className="text-xl font-bold flex items-center gap-2 mb-6"><Heart className="text-red-500" /> Favorilerim</h1>
      {favorites.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-400"><Heart size={40} className="mx-auto mb-2 opacity-50" /><p>Henüz favori firma eklememişsiniz.</p><Link href="/kategoriler" className="text-blue-600 text-sm mt-2 inline-block">Firmaları Keşfet</Link></div>
      ) : (
        <div className="space-y-3">
          {favorites.map(fav => (
            <div key={fav.id} className="bg-white rounded-xl border p-4 flex items-center gap-4">
              <Link href={`/firma/${fav.business?.slug}`} className="flex items-center gap-3 flex-1 min-w-0">
                {fav.business?.logo_url ? <img src={fav.business.logo_url} alt="" className="w-12 h-12 rounded-lg object-cover" /> : <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center"><Building2 size={20} className="text-gray-400" /></div>}
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{fav.business?.name}</h3>
                  <p className="text-xs text-gray-500">{fav.business?.category?.name} • {fav.business?.city?.name}</p>
                  <div className="flex items-center gap-1 mt-1"><Star size={12} className="text-yellow-500 fill-yellow-500" /><span className="text-xs font-medium">{fav.business?.avg_rating}</span></div>
                </div>
              </Link>
              <button onClick={() => remove(fav.id)} className="text-red-400 hover:text-red-600 p-2"><Trash2 size={18} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
